import {
  ArrowRight,
  CalendarCheck2,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { EventDashboardPreview } from "@/modules/home/components/EventDashboardPreview";

const features = [
  [
    "01",
    "Plan with clarity",
    "Bring every event detail into one beautifully organized place.",
  ],
  [
    "02",
    "Connect your people",
    "Make registrations, guest lists and check-ins feel effortless.",
  ],
  [
    "03",
    "See what matters",
    "Understand attendance and ticket activity at a glance.",
  ],
];

export function HomePage() {
  return (
    <>
      <section className="hero-section" id="discover">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="hero-grid container">
          <div className="hero-copy">
            <div className="eyebrow">
              <i /> THE NEXT WAY TO GATHER
            </div>
            <h1>
              Make every event <span>an experience.</span>
            </h1>
            <p className="hero-description">
              A smarter way to discover, plan and manage memorable business
              events. Bring your people together with less effort and more
              impact.
            </p>
            <div className="hero-actions">
              <a className="button button-primary button-large" href="#events">
                Explore events <ArrowRight size={17} />
              </a>
              <a className="button button-quiet button-large" href="#about">
                Discover Eventra <ChevronRight size={17} />
              </a>
            </div>
            <div className="hero-proof">
              <div className="avatar-stack">
                <span>JD</span>
                <span>MK</span>
                <span>AS</span>
                <span>+</span>
              </div>
              <div>
                <strong>Made for meaningful moments</strong>
                <small>One platform. Every detail in sync.</small>
              </div>
            </div>
          </div>
          <div
            className="hero-visual"
            aria-label="Event management mobile app preview"
          >
            <div className="visual-glow" />
            <div className="visual-ring visual-ring-one" />
            <div className="visual-ring visual-ring-two" />
            <EventDashboardPreview />
            <div className="floating-stat floating-stat-top">
              <span className="stat-icon">
                <CalendarCheck2 size={17} />
              </span>
              <span>
                <strong>12 events</strong>
                <small>Coming this month</small>
              </span>
              <b>↗</b>
            </div>
            <div className="floating-stat floating-stat-bottom">
              <span className="mini-avatars">
                <i>J</i>
                <i>M</i>
                <i>A</i>
              </span>
              <span>
                <strong>1,250+</strong>
                <small>Guests connected</small>
              </span>
            </div>
            <div className="visual-caption">
              <Sparkles size={14} /> Your event command center
            </div>
          </div>
        </div>
        <div className="hero-bottom container">
          <span>BUILT FOR BETTER GATHERINGS</span>
          <div>
            <i /> Event planning <i /> Guest experience <i /> Real-time insights
          </div>
        </div>
      </section>
      <section className="feature-section container" id="events">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <i /> EVERYTHING IN ONE PLACE
            </div>
            <h2>
              From first idea to <span>final applause.</span>
            </h2>
          </div>
          <p>
            All the tools you need to make the moments that matter run smoothly.
          </p>
        </div>
        <div className="feature-grid">
          {features.map(([number, title, description]) => (
            <article className="feature-card" key={number}>
              <span className="feature-number">{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="feature-arrow">
                <ArrowRight size={17} />
              </span>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
