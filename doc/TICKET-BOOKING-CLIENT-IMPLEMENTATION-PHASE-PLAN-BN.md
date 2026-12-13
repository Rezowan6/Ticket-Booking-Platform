# Ticket Booking Platform — Client Implementation Phase Plan (বাংলা)

**Repository:** [Rezowan6/Ticket-Booking-Platform](https://github.com/Rezowan6/Ticket-Booking-Platform)  
**Target branch:** `main`  
**Client directory:** `client/` (এই branch-এ এখনো তৈরি হয়নি)  
**Backend:** Node.js + Express 5 + TypeScript + PostgreSQL  
**Scope:** বর্তমান server routes/README-তে থাকা ১০টি API endpoint-এর জন্য modular React client  
**Architecture reference:** [Mess — client/AGENTS.md](https://github.com/Rezowan6/Mess/blob/module/monthly-settlement-payments/client/AGENTS.md) এবং [Database & Infrastructure Monitoring client phase-plan](https://github.com/Rezowan6/Mess/blob/module/monthly-settlement-payments/client/doc/DATABASE-INFRASTRUCTURE-MONITORING-RECOVERY-CLIENT-IMPLEMENTATION-PHASE-PLAN-BN.md)

---

## 1. Implementation লক্ষ্য ও সীমা

Ticket-Booking-Platform repository-তে বর্তমানে backend আছে, client application নেই। তাই implementation শূন্য থেকে শুরু হবে। Architecture হবে Mess client-এর মতো **modular, shared-first, feature-based এবং future extension-friendly**; তবে Ticket Booking-এর বর্তমান scope-এর বাইরে থাকা technology বা infrastructure আনা হবে না।

Client-এ থাকবে:

1. Public event discovery, search ও event details।
2. Signup/login এবং authenticated session handling।
3. Organizer-এর event create, update ও delete।
4. Logged-in user-এর ticket booking, নিজের booking list এবং cancellation।
5. Global API handling, validation, loading/error/empty states, toast ও confirmation।
6. Role-aware navigation এবং protected routes।

**Server-এর API contract, validation, authorization এবং business rule-ই source of truth।** Client শুধু UI, form validation, navigation এবং API integration করবে। কোনো endpoint বা business capability অনুমান করে তৈরি করা যাবে না।

### বর্তমান API-তে নেই — তাই এই implementation-এ থাকবে না

- Refresh-token endpoint, `/auth/me`, server logout endpoint।
- Event pagination, category filter endpoint বা organizer-specific event-list endpoint।
- Booking details endpoint, booking update endpoint বা payment/checkout endpoint।
- Payment gateway, refund, QR ticket, email notification, seat-map, coupon।
- WebSocket/Socket.IO realtime event বা notification।
- Admin dashboard, multi-tenant context, complex permission matrix।
- File/image upload API।

নতুন server endpoint প্রয়োজন হলে সেটি আলাদা server scope; এই plan-এ কোনো endpoint invent করা যাবে না।

## 2. Verified Backend API Contract — ১০টি endpoint

Base URL-এর শেষে `/api/v1` থাকবে। Endpoint constants-এ শুধু relative path রাখা হবে।

| #   | Method | Endpoint               | Access                      | Client usage                 |
| --- | ------ | ---------------------- | --------------------------- | ---------------------------- |
| 1   | POST   | `/auth/signup`         | Public                      | Signup form                  |
| 2   | POST   | `/auth/login`          | Public                      | Login form ও token গ্রহণ     |
| 3   | POST   | `/events`              | Organizer                   | Event create form            |
| 4   | GET    | `/events`              | Public                      | Event list + optional search |
| 5   | GET    | `/events/:id`          | Public                      | Event details                |
| 6   | PATCH  | `/events/:id`          | Authenticated owner         | নিজের event edit             |
| 7   | DELETE | `/events/:id`          | Authenticated owner         | নিজের event delete           |
| 8   | POST   | `/bookings`            | Attendee / Organizer        | Ticket booking               |
| 9   | GET    | `/bookings`            | Authenticated               | Logged-in user's bookings    |
| 10  | PATCH  | `/bookings/:id/cancel` | Authenticated booking owner | নিজের booking cancel         |

### 2.1 Contract ও business rule — বাধ্যতামূলক

**Authentication**

- Signup fields: `name`, `email`, `password`, optional `role` (`attendee` বা `organizer`); default role `attendee`।
- Signup response-এ user পাওয়া যায়, token পাওয়া যায় না। Signup-এর পরে login page-এ পাঠাতে হবে; signup success-কে authenticated session ধরা যাবে না।
- Login payload: `email`, `password`; response-এ `token` এবং `user { id, name, email, role }` আসে।
- Protected request header: `Authorization: Bearer <token>`।
- JWT expiration/invalid হলে API `401` দিলে local session clear করে login flow-তে পাঠাতে হবে। Backend-এ refresh endpoint নেই; auto-refresh implement করা যাবে না।
- Backend-এ logout endpoint নেই। Logout হবে client-side token/session clear; কোনো fake logout API call নয়।

**Events**

- `GET /events` public; optional query parameter `search` title ও description-এর case-insensitive partial search করে।
- Event fields: `id`, `title`, `description`, `category`, `date`, `location`, `total_seats`, `available_seats`, `price`, `organizer_id`, timestamps।
- `price` response-এ decimal string; value string হিসেবেই preserve করতে হবে।
- Create payload: `title`, `description`, `category`, `date` (valid date string), `location`, `total_seats` (integer ≥ 1), `price` (≥ 0, maximum 2 decimal places)। `organizer_id` client পাঠাবে না; server JWT থেকে নির্ধারণ করে।
- Update হলো partial PATCH; অন্তত একটি updatable field পাঠাতে হবে। `organizer_id` ও `available_seats` client update করবে না।
- `total_seats` confirmed ticket count-এর নিচে নামালে server update reject করে। Server নিজেই `available_seats` পুনর্গণনা করে।
- Confirmed booking থাকা event delete করলে server reject করে। UI confirmation দেখাবে, কিন্তু deletion eligibility server নির্ধারণ করবে।
- Event list endpoint-এ pagination নেই। Client pagination control দেখিয়ে server pagination আছে এমন ধারণা দেবে না।

**Bookings**

- Create payload: `event_id` (integer), `tickets_booked` (integer ≥ 1)।
- Attendee ও Organizer booking করতে পারে, তবে নিজের organized event book করতে পারে না।
- Server event date, available seats এবং booking rules যাচাই করে; seat availability বা total price client authoritative হিসেবে হিসাব করবে না।
- `GET /bookings` শুধু logged-in user-এর booking দেয়; list item-এ booking ID, nested event summary, tickets, `total_price`, status, `created_at` থাকে।
- Status: `confirmed` অথবা `cancelled`।
- Cancel শুধু নিজের booking-এর জন্য; already cancelled হলে `409`, event শুরু হয়ে গেলে `400`।
- Booking create/cancel সফল হলে booking list এবং সংশ্লিষ্ট event list/details cache refresh করতে হবে।

### 2.2 Error contract

Backend error response-এর pattern:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

| Status | Meaning                                     | UI behavior                       |
| ------ | ------------------------------------------- | --------------------------------- |
| 400    | Validation / business rule failure          | Field error বা actionable message |
| 401    | Missing / invalid / expired token           | Session clear + login redirect    |
| 403    | Wrong role / not owner / own event booking  | Access message; data mutate নয়    |
| 404    | Event / booking not found                   | Not-found state                   |
| 409    | Duplicate email / booking already cancelled | Server message দেখানো             |
| 500    | Unexpected server error                     | Shared error toast + retry option |

Shared error utility দিয়ে server message normalize করতে হবে। একই error-এর জন্য inline message এবং global toast দুটো অপ্রয়োজনীয়ভাবে দেখানো যাবে না।

## 3. Client route ও screen mapping

| Client route                 | Screen                     | API                                                    |
| ---------------------------- | -------------------------- | ------------------------------------------------------ |
| `/` অথবা `/events`           | Public Event List / Search | GET `/events`                                          |
| `/events/:id`                | Event Details              | GET `/events/:id`                                      |
| `/signup`                    | Signup                     | POST `/auth/signup`                                    |
| `/login`                     | Login                      | POST `/auth/login`                                     |
| `/organizer/events`          | Organizer-এর own events    | GET `/events` + `organizer_id` দিয়ে client-side filter |
| `/organizer/events/new`      | Create Event               | POST `/events`                                         |
| `/organizer/events/:id/edit` | Edit Event                 | GET `/events/:id` + PATCH `/events/:id`                |
| `/my-bookings`               | My Bookings                | GET `/bookings`                                        |

Delete Event এবং Cancel Booking আলাদা page হবে না; respective event/booking row বা details screen থেকে confirmation flow দিয়ে action হবে।

**Important:** Organizer-এর own event list-এর জন্য আলাদা endpoint নেই। Public `GET /events` response-এর `organizer_id` দিয়ে current user-এর event filter করতে হবে। এটি client-side filtering মাত্র; server pagination/search আছে ধরে নেওয়া যাবে না।

## 4. Technology — Mess client-এর সঙ্গে consistency, প্রয়োজন অনুযায়ী

| Technology                  | ব্যবহার                                          | সিদ্ধান্ত |
| --------------------------- | ------------------------------------------------ | --------- |
| React 19 + React DOM        | UI                                               | Required  |
| TypeScript (strict)         | Type safety                                      | Required  |
| Vite                        | Client build/dev server                          | Required  |
| React Router DOM 7          | Public / protected / role-aware routing          | Required  |
| TanStack Query 5            | API server state, cache, mutations, invalidation | Required  |
| Axios                       | একটিমাত্র shared API client                      | Required  |
| Zustand 5                   | Auth user/token ও সীমিত global client state      | Required  |
| React Hook Form             | Signup, login, event ও booking forms             | Required  |
| Zod + `@hookform/resolvers` | Client-side form validation                      | Required  |
| Tailwind CSS 4 + DaisyUI 5  | Mess-এর সঙ্গে সামঞ্জস্যপূর্ণ styling             | Required  |
| Lucide React                | Consistent icons                                 | Required  |
| React Hot Toast             | Global feedback                                  | Required  |
| ESLint + TypeScript tooling | Code quality                                     | Required  |

### এখন install/use করা হবে না

- Socket.IO client — server realtime contract নেই।
- Recharts — chart/analytics endpoint নেই।
- TanStack Table — বর্তমান list ছোট এবং server pagination নেই; প্রয়োজন না হলে table library নয়।
- Redux — Zustand যথেষ্ট।
- Framer Motion — current scope-এর জন্য প্রয়োজন নেই।
- PDF/Excel export packages — export endpoint বা requirement নেই।
- PWA, push notification, image crop/upload, rich text editor — সংশ্লিষ্ট feature/API নেই।
- Day.js — basic date display-এর জন্য native `Intl.DateTimeFormat` যথেষ্ট।

Mess-এর dependency list সম্পূর্ণ copy করা যাবে না; শুধু এই client scope-এ প্রয়োজনীয় package add করতে হবে।

## 5. Modular architecture ও global foundation

প্রস্তাবিত structure; implementation-এর সময় প্রয়োজন ছাড়া empty folder তৈরি করবেন না।

```text
client/
├── public/
├── src/
│   ├── app/
│   │   ├── layouts/
│   │   ├── providers/
│   │   └── router/
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── api/
│   │   │   ├── hooks/
│   │   │   ├── pages/
│   │   │   ├── schemas/
│   │   │   ├── store/
│   │   │   └── types/
│   │   ├── event/
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── pages/
│   │   │   ├── schemas/
│   │   │   └── types/
│   │   └── booking/
│   │       ├── api/
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── pages/
│   │       ├── schemas/
│   │       └── types/
│   ├── pages/errors/
│   ├── services/queryClient.ts
│   ├── shared/
│   │   ├── components/
│   │   │   ├── feedback/
│   │   │   ├── forms/
│   │   │   ├── layout/
│   │   │   └── ui/
│   │   ├── config/
│   │   ├── constants/
│   │   ├── guards/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── store/
│   │   ├── types/
│   │   └── utils/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env.example
├── package.json
├── tsconfig*.json
└── vite.config.ts
```

### 5.1 Global একবার implement হবে

| Global concern        | Central location                         | Rule                                        |
| --------------------- | ---------------------------------------- | ------------------------------------------- |
| API base URL          | `shared/config/env.ts`                   | `VITE_API_BASE_URL`; hardcoded URL নয়       |
| Axios instance        | `shared/lib/axios.ts`                    | Single `API`; Bearer token interceptor      |
| API endpoint registry | `shared/constants/api.ts`                | ১০টি verified endpoint এক জায়গায়            |
| QueryClient           | `services/queryClient.ts`                | একটিমাত্র TanStack Query client             |
| Query key registry    | `shared/constants/queryKeys.ts`          | Auth, events, bookings-এর stable keys       |
| Auth store            | `modules/auth/store/auth.store.ts`       | User/token/session; server data নয়          |
| Toast                 | `shared/utils/toast.ts` + root `Toaster` | App-এ একবার mount; mutation feedback global |
| Error normalization   | `shared/utils/getErrorMessage.ts`        | API message/errors এক নিয়মে parse           |
| Confirm flow          | Shared `ConfirmDialog` / confirm hook    | Delete event ও cancel booking               |
| Route guards          | `shared/guards/`                         | Auth-required ও Organizer role checks       |
| API response types    | `shared/types/api.types.ts`              | Actual response wrapper অনুযায়ী             |
| Global fallback       | `pages/errors/`                          | Not Found / Forbidden / unexpected error    |

Global MutationCache-এ success/error toast configure করতে হবে। প্রতিটি page বা mutation hook-এ একই toast logic copy করবেন না। প্রয়োজন হলে mutation metadata দিয়ে নির্দিষ্ট mutation-এর global toast suppress করে inline validation দেখাতে হবে।

**Server state TanStack Query-তে থাকবে; Zustand-এ event/bookings response copy করে রাখা যাবে না।**

### 5.2 Feature module responsibility

- `api/`: শুধু Axios request functions।
- `hooks/`: TanStack Query query/mutation hooks এবং cache invalidation।
- `schemas/`: Zod input/form schemas; server validation-এর mirror, security boundary নয়।
- `types/`: Verified API request/response/domain types।
- `components/`: ওই module-এর reusable UI।
- `pages/`: Route-level screen composition।
- Shared component কেবল unrelated modules-এ সত্যিই reuse হলে `shared/`-এ যাবে।

## 6. Authentication, session ও authorization policy

1. Login response-এর `token` এবং `user` Zustand auth store-এ set হবে।
2. Refresh endpoint নেই বলে refresh interceptor/refresh queue/cookie refresh flow বানানো যাবে না।
3. Token tab session-এ restore দরকার হলে `sessionStorage` persistence ব্যবহার করুন; password কখনো persist নয়। Token handling isolated utility/store দিয়ে হবে।
4. Axios request interceptor token থাকলে `Authorization: Bearer <token>` attach করবে।
5. Protected API-তে `401` এলে একবার session clear করে login-এ redirect হবে; repeated toast/navigation loop হবে না।
6. Login successful হলে intended route-এ redirect; না থাকলে role অনুযায়ী event listing অথবা organizer events page।
7. Signup success-এর পরে login screen-এ success feedback সহ পাঠাতে হবে; signup token দেয় না।
8. Logout button শুধু local auth state/token clear করবে এবং protected query cache clear করবে; server request নয়।
9. Roles শুধু `attendee` ও `organizer`; complex permission constants/role-permission matrix দরকার নেই।
10. Organizer-only create/manage UI route guard থাকবে। Event edit/delete-এর owner identity UI-তে যাচাই করা গেলেও server-এর `ensureEventOwner` authorization-ই চূড়ান্ত।
11. Booking action attendee ও organizer-এর জন্য থাকতে পারে; নিজের event-এর ক্ষেত্রে booking CTA hide/disable করা যাবে, কিন্তু server response authoritative।
12. My Bookings শুধু authenticated user দেখতে পারবে; server caller-specific data দেয়।

## 7. Phase-wise Implementation

### Phase 0 — Repository & API contract baseline

**কাজ**

- `README.md`, `src/app.ts`, তিনটি route file, schemas, controllers, services, repositories ও middleware inspect।
- ১০টি endpoint, access policy, request/response fields ও error codes contract হিসেবে lock।
- Confirm করবেন: event list pagination নেই; booking details নেই; refresh/me/logout নেই; payment নেই।
- Existing backend CORS configuration যাচাই। বর্তমান `src/app.ts`-এ CORS middleware দেখা যায় না; frontend আলাদা origin-এ deploy হলে backend allowlist-based CORS configuration প্রয়োজন হবে।
- Client assumptions এবং backend integration gaps লিখিত রাখুন।

**Acceptance**

- API path/payload/role mismatch নেই।
- Missing endpoint-এর ওপর UI dependency নেই।
- Cross-origin CORS gap release blocker হিসেবে documented।

### Phase 1 — Client bootstrap & tooling

**কাজ**

- Root-এ `client/` Vite + React + TypeScript strict setup।
- Tailwind CSS 4 + DaisyUI 5 configure; Mess client-এর theme/token pattern দেখে minimal design tokens setup।
- `@/` import alias, ESLint, TypeScript build এবং environment typing configure।
- প্রয়োজনীয় dependencies ছাড়া অন্য package add নয়।
- `.env.example`-এ `VITE_API_BASE_URL=http://localhost:5000/api/v1` উদাহরণ; secret/key রাখা যাবে না।

**Acceptance**

- `npm run dev`, `npm run lint`, `npm run build` কাজ করে।
- Client build backend source/config অপ্রয়োজনীয়ভাবে modify করে না।

### Phase 2 — Shared API, query ও global feedback foundation

**Files / areas**

- `shared/config/env.ts`
- `shared/lib/axios.ts`
- `shared/constants/api.ts`
- `shared/constants/queryKeys.ts`
- `shared/types/api.types.ts`
- `shared/utils/getErrorMessage.ts`
- `shared/utils/toast.ts`
- `services/queryClient.ts`
- `app/providers/`, `main.tsx`

**কাজ**

1. Single Axios instance, base URL, timeout, JSON header এবং Bearer-token request interceptor।
2. Shared `ApiResponse<T>` / error shape actual backend response অনুযায়ী define।
3. TanStack Query 5 shared QueryClient; query ও mutation retry policy আলাদা নির্ধারণ।
4. MutationCache global toast; duplicate local/global toast suppress convention।
5. Root provider-এ QueryClientProvider, RouterProvider ও একটি Toaster।
6. Shared loading, skeleton, empty, error, retry ও confirmation UI foundation।
7. API error field array-কে form field-এ map করার reusable helper।

**Acceptance**

- Feature module থেকে direct `axios.create` বা raw `fetch` নয়।
- একাধিক Toaster/QueryClient নেই।
- 401 handling এক জায়গায়; refresh API call নয়।

### Phase 3 — Auth module & protected routing

**Files / areas**

- `modules/auth/api/`
- `modules/auth/hooks/`
- `modules/auth/pages/`
- `modules/auth/schemas/`
- `modules/auth/store/`
- `shared/guards/`
- `app/router/`

**কাজ**

1. Signup form: name, email, password, optional role; default attendee।
2. Login form: email/password; response token/user store।
3. Auth schemas server Zod contract-এর সঙ্গে align; email trim/lowercase, password minimum 6।
4. PublicRoute, ProtectedRoute এবং OrganizerRoute/RoleGuard।
5. Return-to redirect support; expired/invalid token হলে session clear।
6. Signup শেষে login page; login শেষে role-based redirect।
7. Local logout ও protected cache clear।

**Acceptance**

- Signup token না থাকায় protected route access দেয় না।
- Attendee organizer-only create screen-এ ঢুকতে পারে না।
- No refresh/me/logout API request।

### Phase 4 — Public Event discovery & detail

**Files / areas**

- `modules/event/api/`
- `modules/event/hooks/`
- `modules/event/pages/EventListPage.tsx`
- `modules/event/pages/EventDetailsPage.tsx`
- `modules/event/components/`
- `modules/event/types/`

**কাজ**

1. `GET /events` ও optional `search` integration।
2. Search URL/query state-এর সঙ্গে sync; query key-তে search value include।
3. Debounce দরকার হলে lightweight reusable hook; search blank হলে unfiltered request।
4. `GET /events/:id` details; organizer info, date/location, price, total/available seats।
5. Currency ও date presentation shared formatter থেকে।
6. Loading, empty, error, not-found এবং retry state।
7. Available seats zero হলে booking CTA disabled; server validation authoritative।

**Acceptance**

- Public visitor list/details দেখতে পারে।
- Search cache key আলাদা; stale search result ভুলভাবে দেখায় না।
- Unsupported filter/pagination UI নেই।

### Phase 5 — Organizer Event Management

**Files / areas**

- `modules/event/schemas/`
- `modules/event/hooks/`
- `modules/event/pages/EventCreatePage.tsx`
- `modules/event/pages/OrganizerEventsPage.tsx`
- `modules/event/pages/EventEditPage.tsx`
- `modules/event/components/EventForm.tsx`

**কাজ**

1. Create Event form: title, description, category, date, location, total_seats, price।
2. EventForm create/edit-এর জন্য shared module component হিসেবে reuse।
3. Create action শুধু Organizer route/navigation-এ।
4. Organizer own events list: `GET /events` response-এর `organizer_id === currentUser.id` filter; unsupported organizer-specific endpoint নয়।
5. Edit screen-এ `GET /events/:id` initial values; PATCH payload-এ শুধু changed/allowed fields।
6. `total_seats` পরিবর্তনের ফলে confirmed booking count-এর নিচে গেলে server error feedback।
7. Delete action-এর আগে shared confirmation; delete success-এ event list/detail query invalidate।
8. 403/404/400 response graceful handling; UI ownership check server security-এর বিকল্প নয়।

**Acceptance**

- Attendee create/edit/delete UI ব্যবহার করতে পারে না।
- অন্য organizer-এর event edit/delete করলে server 403-এর জন্য UI সঠিক feedback দেখায়।
- Confirmed booking থাকা event delete ব্যর্থ হলে server message দেখায় এবং cache ভুলভাবে remove হয় না।

### Phase 6 — Booking & My Bookings

**Files / areas**

- `modules/booking/api/`
- `modules/booking/hooks/`
- `modules/booking/schemas/`
- `modules/booking/pages/MyBookingsPage.tsx`
- `modules/booking/components/`
- `modules/booking/types/`

**কাজ**

1. Event details থেকে ticket quantity form এবং `POST /bookings`।
2. `event_id`, `tickets_booked` integer validation।
3. Own organizer event-এ booking CTA hide/disable; final decision server।
4. `GET /bookings` current user's list; event summary, quantity, total price, status, booked date।
5. `total_price` server-returned decimal string; authoritative calculation client করবে না।
6. `confirmed` booking-এর জন্য cancel confirmation; cancelled হলে action hide।
7. `PATCH /bookings/:id/cancel`; success-এর পরে bookings + relevant events list/detail invalidate।
8. Insufficient seats, event passed, already cancelled, not owner errors আলাদা feedback।

**Acceptance**

- User শুধু নিজের bookings দেখে।
- Booking create/cancel success server response-এর পরেই UI update হয়।
- Cancelled booking-এর জন্য cancel action দেখানো হয় না; backend 409-ও handle হয়।

### Phase 7 — Shared navigation, responsive UX ও accessibility

**কাজ**

- Public navbar: Events, Login, Signup।
- Authenticated navbar: user identity, My Bookings, role অনুযায়ী Organizer Events, Logout।
- Shared page shell, buttons, fields, cards, badge/status, modal/confirmation।
- Mobile navigation; event cards/details ও booking list responsive।
- Accessible labels, form errors, keyboard focus, button disabled/loading states।
- Long text, empty lists, decimal-string price ও timezone-aware date display।
- Global toast/inline error-এর duplication remove।

**Acceptance**

- Navigation role/session অনুযায়ী সঠিক।
- Mobile, tablet, desktop layout usable।
- Interactive control keyboard-accessible এবং meaningful accessible label পায়।

### Phase 8 — Integration verification & release readiness

**Commands**

```bash
cd client
npm run lint
npm run build
```

**Manual API smoke test — ১০টি endpoint**

1. Signup attendee ও organizer; duplicate email (409) এবং invalid payload (400)।
2. Login valid/invalid credential; token/user store।
3. Organizer create event; attendee create attempt (403)।
4. Public event list; blank ও search query।
5. Public event details; invalid/missing ID।
6. Owner event update; অন্য user update (403); invalid seats update (400)।
7. Owner event delete; confirmed booking থাকা event delete failure।
8. Attendee/organizer booking; নিজের event booking rejection; insufficient seats।
9. Authenticated My Bookings; শুধু caller-এর booking data।
10. Own booking cancel; অন্য user's booking (403), already cancelled (409), event started (400)।

**Additional checks**

- Missing/expired token, 401 redirect, 403, 404, 409 ও 500 handling।
- API offline/timeout এবং retry behavior।
- Browser tab refresh; sessionStorage token restore।
- Search পরিবর্তনে cache consistency।
- Booking/cancel-এর পর seat availability ও bookings cache update।
- Refresh/logout/me/payment-এর কোনো fake API request নেই।
- API deployment origin অনুযায়ী backend CORS allowlist verify।

**Acceptance**

- `npm run lint` এবং `npm run build` pass।
- ১০টি endpoint-এর প্রতিটির UI integration ও access behavior manual verified।
- Existing backend behavior বা server files অপ্রয়োজনীয়ভাবে পরিবর্তন করা হয়নি।

## 8. Query key ও cache invalidation standard

একটি centralized `queryKeys` registry ব্যবহার করুন। উদাহরণ:

- `auth.session`
- `events.all`
- `events.list(search)`
- `events.detail(id)`
- `bookings.mine`

| Mutation       | Invalidate                                                     |
| -------------- | -------------------------------------------------------------- |
| Login / Logout | Auth/session-dependent queries; logout-এ protected cache clear |
| Signup         | কোনো authenticated cache নয়; login screen-এ redirect           |
| Create Event   | Events list + Organizer event list                             |
| Update Event   | Event detail + Events list + Organizer event list              |
| Delete Event   | Event detail + Events list + Organizer event list              |
| Create Booking | My Bookings + Event detail + Events list                       |
| Cancel Booking | My Bookings + related Event detail + Events list               |

Server data Zustand-এ duplicate নয়। Query key-তে unnecessary user/tenant/session dimensions যোগ নয়; বর্তমানে bookings query caller-specific এবং server তা JWT থেকে resolve করে।

## 9. Reuse ও duplication prevention checklist

- [ ] Single Axios instance এবং global auth header interceptor।
- [ ] Single QueryClient ও centralized query keys।
- [ ] Global Toast/MutationCache; প্রতি component-এ toast setup নয়।
- [ ] Shared Button, Input, Textarea, Select, FormField, Modal, ConfirmDialog।
- [ ] Shared ErrorState, EmptyState, Skeleton, LoadingState, NotFound, Forbidden।
- [ ] Feature-specific API/hooks/schema/types আলাদা module-এ।
- [ ] Auth state ছাড়া Zustand-এ server response রাখা হয়নি।
- [ ] React Hook Form + Zod; প্রতিটি form-এ ad hoc validation নয়।
- [ ] Event create/edit-এর জন্য একই EventForm reuse।
- [ ] Status ও error label-এর duplicate mapping নেই।
- [ ] Role guard শুধু attendee/organizer scope-এ; unnecessary RBAC framework নেই।
- [ ] Backend-এর অনুপস্থিত endpoint call বা fabricated response নেই।
- [ ] No Socket.IO, chart, PDF, export, PWA বা payment package without requirement।

## 10. Known integration gap ও সতর্কতা

1. **CORS:** বর্তমান backend `src/app.ts`-এ CORS middleware/configuration দেখা যায়নি। Frontend আলাদা domain/port-এ চললে browser preflight/CORS বাধা দিতে পারে। Production cross-origin deployment-এর আগে backend-এ explicit allowed-origin configuration করতে হবে। Client-side proxy শুধু development convenience; production fix নয়।
2. **No refresh endpoint:** JWT invalid/expired হলে re-login প্রয়োজন। Refresh flow implement করার আগে server contract change দরকার।
3. **No server logout endpoint:** Logout local token/session removal।
4. **No pagination:** Event ও booking list response বর্তমানে unpaginated; বড় dataset-এর জন্য server pagination আলাদা enhancement।
5. **Organizer list:** নিজের event filter public event list response থেকেই client-side হবে।
6. **No payment endpoint:** Booking confirmed response-কে payment completion বা payment gateway success বলা যাবে না।

## 11. Final delivery checklist

- [ ] Client app `client/`-এ isolated।
- [ ] Mess client-এর modular/shared-first architecture ও essential technologies follow।
- [ ] শুধু প্রয়োজনীয় dependency install।
- [ ] ১০টি backend endpoint contract verified।
- [ ] Signup/login ও local JWT session flow কাজ করে।
- [ ] Public event list/search/detail কাজ করে।
- [ ] Organizer event create/update/delete কাজ করে।
- [ ] Booking create, own booking list ও cancel কাজ করে।
- [ ] Backend role/ownership/error rules UI-তে সঠিকভাবে reflect হয়।
- [ ] Global toast, API error, loading, empty ও confirmation pattern একবারে configured।
- [ ] Responsive/accessibility check complete।
- [ ] Lint/build/manual endpoint smoke tests pass।
- [ ] CORS ও missing refresh/logout endpoint-এর limitation documented।

**Implementation order:** Phase 0 → Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6 → Phase 7 → Phase 8।

**Scope lock:** এই plan বর্তমান backend-এর ১০টি endpoint-এই সীমাবদ্ধ। Additional endpoint বা feature যোগ করার আগে server contract ও user requirement update করতে হবে।
