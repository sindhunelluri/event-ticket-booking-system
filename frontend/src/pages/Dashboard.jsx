import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/api';
import { useAuth } from '../context/AuthContext';

const ICONS = {
  ticket: (
    <>
      <path d="M3 9a2 2 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a2 2 0 0 1 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z" />
      <line x1="14" y1="5" x2="14" y2="19" strokeDasharray="2 3" />
    </>
  ),
  refresh: (
    <>
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </>
  ),
  pin: (
    <>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </>
  ),
  arrow: (
    <>
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </>
  ),
};

function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const dayKey = (value) => {
  const date = new Date(value);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
};

const shortDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const titleCase = (text = '') =>
  text.charAt(0) + text.slice(1).toLowerCase();

const AUTOPLAY_MS = 5000;
const MAX_FEATURED = 6;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/*
  Featured events carousel.
  - 1 event: a single static card.
  - 2+ events: slides side by side, auto-advancing every few seconds.
  - Pauses on hover, keyboard focus and touch. Swipe works natively
    (CSS scroll-snap). Autoplay is off if the user prefers reduced motion.
*/
function FeaturedCarousel({ events, loading }) {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides = loading ? [] : events;
  const count = slides.length;
  const hasMany = count > 1;
  const current = Math.min(active, Math.max(count - 1, 0));

  const goTo = useCallback(
    (index) => {
      const track = trackRef.current;
      if (!track || count === 0) return;

      const next = (index + count) % count;

      track.scrollTo({
        left: next * track.clientWidth,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });

      setActive(next);
    },
    [count]
  );

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;

    setActive(Math.round(track.scrollLeft / track.clientWidth));
  };

  // Auto-advance. The timer restarts after every slide change, so a manual
  // click always gets a full interval before the next automatic move.
  useEffect(() => {
    if (!hasMany || paused || prefersReducedMotion()) return undefined;

    const timer = window.setInterval(() => goTo(current + 1), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [hasMany, paused, current, goTo]);

  // Keep the visible slide aligned when the screen is resized or rotated.
  useEffect(() => {
    const realign = () => {
      const track = trackRef.current;
      if (track) {
        track.scrollTo({ left: current * track.clientWidth, behavior: 'auto' });
      }
    };

    window.addEventListener('resize', realign);
    return () => window.removeEventListener('resize', realign);
  }, [current]);

  return (
    <article
      className="dash-featured"
      aria-roledescription="carousel"
      aria-label="Upcoming events"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div className="dash-featured-art" aria-hidden="true">
        <span className="dash-featured-orbit orbit-one" />
        <span className="dash-featured-orbit orbit-two" />
        <span className="dash-featured-ticket">
          <Icon name="ticket" size={58} />
        </span>
        <span className="dash-featured-spark">✦</span>
      </div>

      <div
        className="dash-featured-track"
        ref={trackRef}
        onScroll={handleScroll}
        aria-live={paused ? 'polite' : 'off'}
      >
        {loading ? (
          <div className="dash-featured-slide">
            <div className="dash-featured-content">
              <span className="dash-featured-label">DISCOVER SOMETHING NEW</span>
              <h2>Discover your next experience</h2>
              <p>Loading events for you...</p>
            </div>
          </div>
        ) : count === 0 ? (
          <div className="dash-featured-slide">
            <div className="dash-featured-content">
              <span className="dash-featured-label">DISCOVER SOMETHING NEW</span>
              <h2>Your next great experience awaits.</h2>
              <p>Explore events and find something worth looking forward to.</p>
              <Link to="/events" className="dash-featured-button">
                Explore events <Icon name="arrow" size={17} />
              </Link>
            </div>
          </div>
        ) : (
          slides.map((event, index) => (
            <div
              className="dash-featured-slide"
              key={event._id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
            >
              <div className="dash-featured-content">
                <span className="dash-featured-label">
                  {index === 0 ? 'UP NEXT' : 'COMING UP'}
                </span>

                <span className="dash-featured-category">
                  {event.category || 'Featured event'}
                </span>

                <h2>{event.name}</h2>

                <p className="dash-featured-detail">
                  <Icon name="calendar" size={16} />
                  {shortDate(event.date)}
                </p>

                <p className="dash-featured-detail">
                  <Icon name="pin" size={16} />
                  {event.venue || 'Venue to be announced'}
                </p>

                <div className="dash-featured-bottom">
                  <strong>₹{event.ticketPrice}</strong>
                  <Link to="/events" className="dash-featured-button">
                    Explore event <Icon name="arrow" size={17} />
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {hasMany && (
        <div className="dash-featured-controls">
          <div className="dash-featured-dots">
            {slides.map((event, index) => (
              <button
                key={event._id}
                type="button"
                className={`dash-featured-dot${index === current ? ' active' : ''}`}
                aria-label={`Show ${event.name}`}
                aria-current={index === current}
                onClick={() => goTo(index)}
              />
            ))}
          </div>

          <div className="dash-featured-arrows">
            <button
              type="button"
              aria-label="Previous event"
              onClick={() => goTo(current - 1)}
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next event"
              onClick={() => goTo(current + 1)}
            >
              ›
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

function Dashboard() {
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [calMonth, setCalMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      setError('');

      const [bookingData, eventData] = await Promise.all([
        apiRequest('/api/bookings/me'),
        apiRequest('/api/events'),
      ]);

      setBookings(bookingData.bookings || []);
      setEvents(eventData.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const confirmedBookings = useMemo(
    () => bookings.filter((booking) => booking.status === 'CONFIRMED'),
    [bookings]
  );

  const cancelledCount = bookings.length - confirmedBookings.length;

  const upcomingBookings = useMemo(
    () =>
      confirmedBookings.filter(
        (booking) => booking.event && new Date(booking.event.date) > new Date()
      ),
    [confirmedBookings]
  );

  const nextBooking = useMemo(
    () =>
      [...upcomingBookings].sort(
        (a, b) => new Date(a.event.date) - new Date(b.event.date)
      )[0],
    [upcomingBookings]
  );

  const upcomingEvents = useMemo(
    () =>
      [...events]
        .filter((event) => new Date(event.date) >= new Date())
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, MAX_FEATURED),
    [events]
  );

  const recentBookings = useMemo(
    () => [...bookings].slice(0, 4),
    [bookings]
  );

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there';

  const eventDays = useMemo(() => {
    const map = new Map();

    events.forEach((event) => {
      const key = dayKey(event.date);
      map.set(key, [...(map.get(key) || []), event.name]);
    });

    return map;
  }, [events]);

  const bookedDays = useMemo(
    () =>
      new Set(
        confirmedBookings
          .filter((booking) => booking.event)
          .map((booking) => dayKey(booking.event.date))
      ),
    [confirmedBookings]
  );

  const calYear = calMonth.getFullYear();
  const calMonthIndex = calMonth.getMonth();
  const leadingBlanks = calMonth.getDay();
  const daysInMonth = new Date(calYear, calMonthIndex + 1, 0).getDate();
  const todayKey = dayKey(new Date());

  const shiftMonth = (delta) => {
    setCalMonth(new Date(calYear, calMonthIndex + delta, 1));
  };

  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <>
      <main className="dash-content">

        {/* Welcome and page actions */}
        <section className="dash-heading-row">
          <div className="dash-heading-copy">
            <span className="dash-eyebrow">YOUR EVENT SPACE</span>
            <h1>Welcome back, {firstName}!</h1>
            <p>Find your next experience and keep your plans in one place.</p>
          </div>

          <div className="dash-toolbar-actions">
            <div className="dash-today">
              <span>{todayLabel}</span>
            </div>

            <button
              type="button"
              className={`dash-refresh${refreshing ? ' spinning' : ''}`}
              onClick={() => loadDashboard(true)}
              disabled={refreshing || loading}
            >
              <Icon name="refresh" size={18} />
              <span>{refreshing ? 'Refreshing' : 'Refresh'}</span>
            </button>
          </div>
        </section>

        {error && (
          <div className="dash-error" role="alert">
            {error}
          </div>
        )}

        {/* Featured event and calendar */}
        <section className="dash-discovery-layout">

          <FeaturedCarousel events={upcomingEvents} loading={loading} />

          {/* Calendar */}
          <section className="dash-card dash-calendar" aria-label="Event calendar">
            <div className="dash-card-head">
              <div>
                <h2>Calendar</h2>
                <p>Your event schedule.</p>
              </div>

              <div className="dash-cal-controls">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  aria-label="Previous month"
                >
                  <span>‹</span>
                </button>

                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  aria-label="Next month"
                >
                  <span>›</span>
                </button>
              </div>
            </div>

            <h3 className="dash-cal-month">
              {calMonth.toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </h3>

            <div className="dash-cal-grid">
              {WEEKDAYS.map((day) => (
                <span key={day} className="dash-cal-wd">{day}</span>
              ))}

              {Array.from({ length: leadingBlanks }, (_, index) => (
                <span key={`blank-${index}`} />
              ))}

              {Array.from({ length: daysInMonth }, (_, index) => {
                const day = index + 1;
                const key = `${calYear}-${calMonthIndex}-${day}`;
                const names = eventDays.get(key);
                const classes = ['dash-cal-day'];

                if (key === todayKey) classes.push('today');
                if (names) classes.push('has-event');
                if (bookedDays.has(key)) classes.push('booked');

                return (
                  <span
                    key={day}
                    className={classes.join(' ')}
                    title={names ? names.join(', ') : undefined}
                  >
                    {day}
                  </span>
                );
              })}
            </div>

            <div className="dash-cal-legend">
              <span><i className="ev" />Events</span>
              <span><i className="bk" />Your bookings</span>
            </div>
          </section>
        </section>

        {/* Booking highlights */}
        <section className="dash-highlight-grid">

          <article className="dash-card dash-next-card">
            <div className="dash-card-head">
              <div>
                <span className="dash-section-kicker">COMING UP</span>
                <h2>Your Next Booking</h2>
              </div>

              {nextBooking && (
                <span className="dash-badge confirmed">Confirmed</span>
              )}
            </div>

            {loading ? (
              <div className="dash-skel dash-skel-block" />
            ) : nextBooking ? (
              <div className="dash-next">
                <span className="dash-next-icon">
                  <Icon name="ticket" size={27} />
                </span>

                <div className="dash-next-info">
                  <h3>{nextBooking.event.name}</h3>
                  <p className="dash-meta">
                    <Icon name="calendar" size={15} />
                    {shortDate(nextBooking.event.date)}
                  </p>
                  <p className="dash-meta">
                    <Icon name="pin" size={15} />
                    {nextBooking.event.venue || 'Venue to be announced'}
                  </p>
                  <p className="dash-meta">
                    <Icon name="ticket" size={15} />
                    {nextBooking.tickets} ticket(s) · ₹{nextBooking.totalAmount}
                  </p>
                </div>
              </div>
            ) : (
              <div className="dash-empty-inline">
                <p>You don't have an upcoming booking yet.</p>
                <Link to="/events" className="dash-link">
                  Find an event <Icon name="arrow" size={15} />
                </Link>
              </div>
            )}
          </article>

          <article className="dash-card dash-summary-card">
            <div className="dash-card-head">
              <div>
                <span className="dash-section-kicker">YOUR ACTIVITY</span>
                <h2>Booking Summary</h2>
              </div>

              <span className="dash-summary-icon">
                <Icon name="ticket" size={21} />
              </span>
            </div>

            <div className="dash-summary-total">
              <strong>{loading ? '—' : bookings.length}</strong>
              <span>Total bookings</span>
            </div>

            <div className="dash-summary-stats">
              <div>
                <span className="summary-dot confirmed-dot" />
                <span>Confirmed</span>
                <strong>{loading ? '—' : confirmedBookings.length}</strong>
              </div>

              <div>
                <span className="summary-dot cancelled-dot" />
                <span>Cancelled</span>
                <strong>{loading ? '—' : cancelledCount}</strong>
              </div>

              <div>
                <span className="summary-dot upcoming-dot" />
                <span>Upcoming</span>
                <strong>{loading ? '—' : upcomingBookings.length}</strong>
              </div>
            </div>

            <Link to="/bookings" className="dash-link">
              View my bookings <Icon name="arrow" size={15} />
            </Link>
          </article>
        </section>

        {/* Recent bookings */}
        <section className="dash-section">
          <div className="dash-section-head">
            <div>
              <span className="dash-section-kicker">STAY UP TO DATE</span>
              <h2>Recent Bookings</h2>
              <p>Your latest ticket reservations.</p>
            </div>

            <Link to="/bookings" className="dash-link">
              View all <Icon name="arrow" size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="dash-skel dash-skel-block" />
          ) : recentBookings.length === 0 ? (
            <div className="dash-empty">
              <span className="dash-empty-icon">
                <Icon name="ticket" size={25} />
              </span>
              <h3>No bookings yet</h3>
              <p>Your booked events will appear here.</p>
              <Link to="/events" className="dash-btn">
                Explore Events <Icon name="arrow" size={16} />
              </Link>
            </div>
          ) : (
            <div className="dash-recent-list">
              {recentBookings.map((booking) => (
                <article className="dash-recent-item" key={booking._id}>
                  <span className="dash-row-icon">
                    <Icon name="ticket" size={19} />
                  </span>

                  <div className="dash-row-info">
                    <strong>{booking.event?.name || 'Event unavailable'}</strong>
                    <span>
                      {booking.tickets} ticket(s) · ₹{booking.totalAmount}
                    </span>
                  </div>

                  <span
                    className={`dash-badge ${
                      booking.status === 'CONFIRMED' ? 'confirmed' : 'cancelled'
                    }`}
                  >
                    {titleCase(booking.status)}
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Discover events */}
        <section className="dash-section">
          <div className="dash-section-head">
            <div>
              <span className="dash-section-kicker">FIND YOUR NEXT EXPERIENCE</span>
              <h2>Explore Events</h2>
              <p>Discover what's happening next.</p>
            </div>

            <Link to="/events" className="dash-link">
              Browse all events <Icon name="arrow" size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="dash-events">
              {[0, 1, 2].map((index) => (
                <div key={index} className="dash-skel dash-skel-card" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="dash-empty">
              <h3>No upcoming events right now</h3>
              <p>Check back soon for new experiences.</p>
            </div>
          ) : (
            <div className="dash-events">
              {events.slice(0, 3).map((event) => (
                <article className="dash-event" key={event._id}>
                  <span className="dash-chip">{event.category}</span>
                  <h3>{event.name}</h3>

                  <p className="dash-meta">
                    <Icon name="pin" size={15} />
                    {event.venue || 'Venue to be announced'}
                  </p>

                  <p className="dash-meta">
                    <Icon name="calendar" size={15} />
                    {shortDate(event.date)}
                  </p>

                  <div className="dash-event-foot">
                    <strong>₹{event.ticketPrice}</strong>
                    <span>{event.seatsAvailable} seats left</span>
                  </div>

                  <Link to="/events" className="dash-event-link">
                    Book tickets <Icon name="arrow" size={15} />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="dash-footer">
        <span>© {new Date().getFullYear()} Event Ticket Booking System</span>
        <span>Made for memorable experiences.</span>
      </footer>
    </>
  );
}

export default Dashboard;