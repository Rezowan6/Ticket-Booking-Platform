import { Bell, ChevronRight, MapPin, Search } from "lucide-react";

const events = [
  {
    title: "Tech Summit 2025",
    date: "May 15, 2025",
    place: "San Francisco, CA",
    image: "tech",
  },
  {
    title: "Marketing World",
    date: "May 28, 2025",
    place: "Chicago, IL",
    image: "marketing",
  },
  {
    title: "Leadership Forum",
    date: "Jun 05, 2025",
    place: "Boston, MA",
    image: "leadership",
  },
];

export function EventDashboardPreview() {
  return (
    <div className="phone-frame">
      <div className="phone-camera" />
      <div className="phone-screen">
        <div className="phone-status">
          <span>9:41</span>
          <span>● ● ● ▰</span>
        </div>
        <div className="phone-topline">
          <span>Hello, John 👋</span>
          <Bell size={14} />
        </div>
        <div className="phone-title">Discover Events</div>
        <div className="phone-search">
          <Search size={12} /> Search events...
        </div>
        <div className="featured-event">
          <div className="featured-image" />
          <div className="featured-content">
            <span className="phone-kicker">FEATURED EVENT</span>
            <strong>
              Business
              <br />
              Conference 2025
            </strong>
            <small>May 20 – 22, 2025</small>
            <small>
              <MapPin size={9} /> New York, USA
            </small>
            <button type="button">
              Register Now <ChevronRight size={10} />
            </button>
          </div>
        </div>
        <div className="phone-section-title">
          <strong>Upcoming Events</strong>
          <span>View All</span>
        </div>
        <div className="phone-event-list">
          {events.map((event) => (
            <div className="phone-event" key={event.title}>
              <div className={`event-thumb ${event.image}`} />
              <div>
                <strong>{event.title}</strong>
                <small>{event.date}</small>
                <small>{event.place}</small>
              </div>
              <ChevronRight size={12} />
            </div>
          ))}
        </div>
        <div className="phone-tabbar">
          <span className="selected">
            ⌂<small>Home</small>
          </span>
          <span>
            ▦<small>Events</small>
          </span>
          <span>
            ♧<small>Tickets</small>
          </span>
          <span>
            ○<small>Profile</small>
          </span>
        </div>
      </div>
    </div>
  );
}
