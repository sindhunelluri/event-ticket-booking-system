import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';

const categories = [
  { name: 'Technology', icon: '⌘', description: 'Ideas shaping tomorrow' },
  { name: 'Music', icon: '♫', description: 'Feel every beat' },
  { name: 'Sports', icon: '↗', description: 'Be part of the action' },
  { name: 'Theatre', icon: '✳', description: 'Stories come alive' },
  { name: 'Conference', icon: '▤', description: 'Meet. Learn. Connect.' },
];

const eventImages = {
  technology:
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&q=85',
  music:
    'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900&q=85',
  sports:
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=900&q=85',
  theatre:
    'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=900&q=85',
  conference:
    'https://images.unsplash.com/photo-1511578314322-379afb476865?w=900&q=85',
  default:
    'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900&q=85',
};

const features = [
  {
    icon: '⌕',
    number: '01',
    title: 'Easy Event Search',
    description: 'Find events by name, venue, category and date.',
  },
  {
    icon: '♧',
    number: '02',
    title: 'Simple Ticket Booking',
    description: 'Choose your ticket quantity and reserve your seats easily.',
  },
  {
    icon: '▦',
    number: '03',
    title: 'Live Seat Availability',
    description: "See available seats and book within the event's capacity.",
  },
  {
    icon: '▣',
    number: '04',
    title: 'Booking History',
    description: 'Access your reservations and review your booking details.',
  },
  {
    icon: '↶',
    number: '05',
    title: 'Easy Cancellation',
    description: 'Cancel eligible bookings and automatically restore seats.',
  },
  {
    icon: '♢',
    number: '06',
    title: 'Secure Access',
    description: 'Protected accounts with authentication and role-based access.',
  },
];

const bookingSteps = [
  {
    number: '01',
    icon: '⌕',
    title: 'Explore Events',
    description: 'Discover upcoming events and find something you love.',
  },
  {
    number: '02',
    icon: '▤',
    title: 'Choose Tickets',
    description: 'Select your event and the number of tickets you need.',
  },
  {
    number: '03',
    icon: '✓',
    title: 'Confirm Booking',
    description: 'Log in and confirm your reservation securely.',
  },
  {
    number: '04',
    icon: '▣',
    title: 'Manage Bookings',
    description: 'View your bookings and manage eligible cancellations.',
  },
];

function getEventImage(category = '') {
  return eventImages[String(category).toLowerCase()] || eventImages.default;
}

function formatDate(date) {
  if (!date) return 'Date to be announced';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date to be announced';
  }

  return parsedDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function LandingPage() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(
    () => localStorage.getItem('eventra-theme') || 'light'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('eventra-theme', theme);
  }, [theme]);

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const data = await apiRequest('/api/events');
        setEvents(data.events || []);
      } catch (error) {
        console.error('Unable to load events:', error.message);
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, []);

  const filteredEvents = events.filter((event) => {
    const searchTerm = search.trim().toLowerCase();

    return (
      String(event.name || '').toLowerCase().includes(searchTerm) ||
      String(event.venue || '').toLowerCase().includes(searchTerm) ||
      String(event.category || '').toLowerCase().includes(searchTerm)
    );
  });

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
    });
  };

  const toggleTheme = () => {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'));
  };

  const openCategory = (categoryName) => {
    navigate(`/events?category=${encodeURIComponent(categoryName)}`);
  };

  return (
    <main className="landing-page" id="home">
      {/* Navigation */}
      <header className="landing-header">
        <button
          className="landing-logo"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Event Ticket Booking System home"
        >
          
            <span className="logo-icon">E</span>
            <span className="logo-text">
                <span className="logo-event">Event</span>{' '}
                <span className="logo-name">Ticket Booking System</span>
                </span>
                
        </button>

        <nav className="landing-nav" aria-label="Main navigation">
          <a href="#home">Home</a>
          <a href="#events">Explore</a>
          <a href="#categories">Categories</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </nav>

        <div className="landing-actions">
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          >
            {theme === 'light' ? '☾' : '☀'}
          </button>

          <button
            className="login-button"
            onClick={() => navigate('/login')}
          >
            Log in
          </button>

          <button
            className="signup-button"
            onClick={() => navigate('/register')}
          >
            Get started <span>↗</span>
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="landing-hero">
        <div className="hero-content">
          <span className="hero-label">
            <span className="hero-label-dot" />
            THE WORLD IS YOURS TO EXPERIENCE
          </span>

          <h1>
            Life happens
            <br />
            when you're
            <br />
            <em>there.</em>
          </h1>

          <p>
            From unforgettable live performances to inspiring gatherings,
            discover the moments that make life memorable. Your next story
            starts here.
          </p>

          <div className="hero-actions">
            <button
              className="hero-primary-button"
              onClick={() => scrollToSection('events')}
            >
              Explore events <span>↗</span>
            </button>

            <button
              className="hero-secondary-button"
              onClick={() => navigate('/register')}
            >
              Create an account
            </button>
          </div>

          <div className="hero-highlights">
            <div>
              <strong>{events.length.toString().padStart(2, '0')}+</strong>
              <span>Upcoming events</span>
            </div>

            <span className="hero-highlight-divider" />

            <div>
              <strong>Simple</strong>
              <span>Easy booking</span>
            </div>

            <span className="hero-highlight-divider" />

            <div>
              <strong>Secure</strong>
              <span>Every reservation</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-image-main">
            <img
              src="https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1200&q=90"
              alt="Crowd enjoying a live music event"
            />
            <div className="hero-image-shade" />
            <div className="hero-image-caption">
              <span>MAKE MEMORIES THAT LAST</span>
              <h2>Be there for the feeling.</h2>
            </div>
          </div>

          <div className="hero-image-small">
            <img
              src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=700&q=85"
              alt="People attending a conference"
            />
          </div>

          <div className="hero-image-accent">
            <img
              src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=500&q=85"
              alt="Live sporting event"
            />
          </div>

          <div className="hero-floating-card">
            <span className="floating-card-icon">✦</span>
            <div>
              <strong>Your next memory</strong>
              <span>Starts with one ticket.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="landing-categories" id="categories">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">EXPLORE YOUR WORLD</span>
            <h2>
              Find your kind of <em>moment.</em>
            </h2>
          </div>
          <p>Whatever you're into, there's a place for you.</p>
        </div>

        <div className="category-list">
          {categories.map((category) => (
            <button
              className="category-item"
              key={category.name}
              onClick={() => openCategory(category.name)}
            >
              <span className="category-icon">{category.icon}</span>

              <span className="category-copy">
                <strong>{category.name}</strong>
                <small>{category.description}</small>
              </span>

              <span className="category-arrow">↗</span>
            </button>
          ))}
        </div>
      </section>

      {/* Events */}
      <section className="landing-events" id="events">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">MARK YOUR CALENDAR</span>
            <h2>
              Explore <em>Experiences.</em>
            </h2>
            <p>Find the events worth being part of.</p>
          </div>

          <button
            className="view-all-button"
            onClick={() => navigate('/events')}
          >
            View all events <span>↗</span>
          </button>
        </div>

        <label className="landing-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Search events, venues or categories..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search events, venues or categories"
          />
          <kbd>SEARCH</kbd>
        </label>

        {loading ? (
          <div className="landing-event-grid">
            {[1, 2, 3].map((item) => (
              <div className="event-skeleton" key={item}>
                <div className="skeleton-image" />
                <div className="skeleton-line" />
                <div className="skeleton-line short" />
              </div>
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="landing-message">
            <span>✦</span>
            <h3>No events found</h3>
            <p>
              {search
                ? 'Try a different search to discover more experiences.'
                : 'There are no upcoming events available right now.'}
            </p>
          </div>
        ) : (
          <div className="landing-event-grid">
            {filteredEvents.slice(0, 6).map((event) => (
              <article className="landing-event-card" key={event._id}>
                <div className="landing-event-art">
                  <img
                    src={getEventImage(event.category)}
                    alt={`${event.category} event`}
                    loading="lazy"
                  />
                  <div className="event-image-shade" />

                  <span className="event-category-tag">
                    {event.category}
                  </span>

                  <span className="event-date-tag">
                    {formatDate(event.date)}
                  </span>
                </div>

                <div className="landing-event-details">
                  <h3>{event.name}</h3>

                  <p className="landing-event-venue">
                    <span>⌖</span>
                    {event.venue}
                  </p>

                  <div className="landing-event-footer">
                    <div>
                      <span>Tickets from</span>
                      <strong>₹{event.ticketPrice}</strong>
                    </div>

                    <button
                      onClick={() => navigate('/login')}
                      disabled={event.seatsAvailable <= 0}
                    >
                      {event.seatsAvailable <= 0 ? 'Sold out' : 'Book now ↗'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Features */}
      <section className="landing-features" id="features">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              BUILT FOR BETTER EXPERIENCES
            </span>
            <h2>
              Everything you need for <em>easy booking.</em>
            </h2>
            <p>
              Discover, reserve and manage your event tickets with ease.
            </p>
          </div>
        </div>

        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.number}>
              <div className="feature-card-top">
                <span className="feature-icon">{feature.icon}</span>
                <span className="feature-number">{feature.number}</span>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="landing-how-it-works" id="how-it-works">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">YOUR JOURNEY STARTS HERE</span>
            <h2>
              Four steps to <em>great experiences.</em>
            </h2>
            <p>Finding and booking your next event is simple.</p>
          </div>
        </div>

        <div className="steps-grid">
          {bookingSteps.map((step) => (
            <article className="step-card" key={step.number}>
              <div className="step-card-top">
                <span className="step-number">{step.number}</span>
                <span className="step-icon">{step.icon}</span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Admin */}
      <section className="landing-admin" id="admin-features">
        <div className="admin-visual">
          <div className="admin-preview">
            <div className="admin-preview-header">
              <span>EVENT MANAGEMENT</span>
              <span className="admin-status-dot">● Active</span>
            </div>

            <div className="admin-preview-title">
              Manage your events.
            </div>

            {[
              'Create events',
              'Update event details',
              'Manage available seats',
              'Delete events',
            ].map((item) => (
              <div className="admin-preview-row" key={item}>
                <span>{item}</span>
                <strong>✓</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-content">
          <span className="section-eyebrow">
            FOR EVENT ADMINISTRATORS
          </span>
          <h2>
            Every event, under <em>your control.</em>
          </h2>
          <p>
            Manage your events from one dedicated dashboard. Create events,
            update information, add seats and remove events whenever needed.
          </p>
          <button onClick={() => navigate('/login')}>
            Administrator Login <span>↗</span>
          </button>
        </div>
      </section>

      {/* Final call to action */}
      <section className="landing-cta">
        <div className="cta-decoration">E.</div>

        <div className="cta-content">
          <span>THE BEST EXPERIENCES ARE SHARED</span>
          <h2>
            Don't just hear about it.
            <br />
            <em>Be there.</em>
          </h2>
          <p>
            Your next unforgettable experience is only a ticket away.
          </p>
        </div>

        <button onClick={() => navigate('/register')}>
          Find your next event <span>↗</span>
        </button>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-brand">
          
            <div className="landing-logo">
                <span className="logo-icon">E</span>
                <span className="logo-text">
                    <span className="logo-event">Event</span>{' '}
                    <span className="logo-name">Ticket Booking System</span>
                    </span>
                    </div>
          </div>
          <p>Discover events. Create memories. Be there.</p>
        

        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#categories">Categories</a>
          <a href="#events">Explore events</a>
          <button onClick={() => navigate('/login')}>Log in</button>
        </div>

        <span className="footer-copyright">
          © {new Date().getFullYear()} Event Ticket Booking System. All rights
          reserved.
        </span>
      </footer>
    </main>
  );
}

export default LandingPage;