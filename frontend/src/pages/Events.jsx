
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';

function Events() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [sortBy, setSortBy] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [bookingEvent, setBookingEvent] = useState(null);
  const [bookingInProgress, setBookingInProgress] = useState(false);

  // Wishlist state
  const [savedEventIds, setSavedEventIds] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem('savedEvents') || '[]'
      );

      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [activeTab, setActiveTab] = useState('all');

  // Automatically dismiss toast after 3 seconds
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  // Show scroll-to-top button when scrolling down
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 350);
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Save wishlist changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        'savedEvents',
        JSON.stringify(savedEventIds)
      );
    } catch {
      setToast({
        type: 'error',
        message: 'Unable to save wishlist on this device.',
      });
    }
  }, [savedEventIds]);

  // Toggle wishlist
  const toggleWishlist = (eventId) => {
    setSavedEventIds((previous) =>
      previous.includes(eventId)
        ? previous.filter((id) => id !== eventId)
        : [...previous, eventId]
    );
  };

  // Load events with search and filters
  const loadEvents = async (searchTerm = search, filters = {}) => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();

      if (searchTerm.trim()) {
        params.append('name', searchTerm.trim());
        params.append('venue', searchTerm.trim());
      }

      const selectedCategory = filters.category ?? category;
      const selectedStartDate = filters.startDate ?? startDate;
      const selectedEndDate = filters.endDate ?? endDate;
      const selectedMinPrice = filters.minPrice ?? minPrice;
      const selectedMaxPrice = filters.maxPrice ?? maxPrice;

      if (selectedCategory) {
        params.append('category', selectedCategory);
      }

      if (selectedStartDate) {
        params.append(
          'startDate',
          new Date(selectedStartDate).toISOString()
        );
      }

      if (selectedEndDate) {
        params.append(
          'endDate',
          new Date(selectedEndDate).toISOString()
        );
      }

      if (selectedMinPrice !== '') {
        params.append('minPrice', selectedMinPrice);
      }

      if (selectedMaxPrice !== '') {
        params.append('maxPrice', selectedMaxPrice);
      }

      const query = params.toString();

      const endpoint = query
        ? `/api/events/search?${query}`
        : '/api/events';

      const data = await apiRequest(endpoint);
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    loadEvents(search.trim());
  };

  // Open booking confirmation dialog
  const handleBooking = (eventId) => {
    setToast(null);
    setError('');

    const selectedEvent = events.find(
      (event) => event._id === eventId
    );

    const tickets = Number(quantities[eventId] || 1);

    if (
      !selectedEvent ||
      !Number.isInteger(tickets) ||
      tickets < 1 ||
      tickets > selectedEvent.seatsAvailable
    ) {
      setToast({
        type: 'error',
        message: 'Please enter a valid number of tickets.',
      });
      return;
    }

    if (
      selectedEvent.seatsAvailable === 0 ||
      new Date(selectedEvent.date) <= new Date()
    ) {
      setToast({
        type: 'error',
        message: 'This event is no longer available for booking.',
      });
      return;
    }

    setBookingEvent(selectedEvent);
  };

  // Confirm and submit booking
  const confirmBooking = async () => {
    if (!bookingEvent || bookingInProgress) return;

    const eventId = bookingEvent._id;
    const tickets = Number(quantities[eventId] || 1);

    setBookingInProgress(true);

    try {
      const data = await apiRequest(`/api/events/${eventId}/book`, {
        method: 'POST',
        body: JSON.stringify({ tickets }),
      });

      setToast({
        type: 'success',
        message: data.message || 'Booking confirmed successfully!',
      });

      setQuantities((previous) => ({
        ...previous,
        [eventId]: 1,
      }));

      setBookingEvent(null);
      await loadEvents(search.trim());
    } catch (err) {
      setToast({
        type: 'error',
        message: err.message || 'Booking failed. Please try again.',
      });
    } finally {
      setBookingInProgress(false);
    }
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSearch('');
    setCategory('');
    setStartDate('');
    setEndDate('');
    setMinPrice('');
    setMaxPrice('');

    loadEvents('', {
      category: '',
      startDate: '',
      endDate: '',
      minPrice: '',
      maxPrice: '',
    });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Calculate event countdown
  const getCountdownLabel = (date) => {
    const eventDate = new Date(date);
    const now = new Date();

    if (!Number.isFinite(eventDate.getTime()) || eventDate <= now) {
      return null;
    }

    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    const eventDay = new Date(
      eventDate.getFullYear(),
      eventDate.getMonth(),
      eventDate.getDate()
    );

    const days = Math.round(
      (eventDay - today) / (1000 * 60 * 60 * 24)
    );

    if (days === 0) return 'Starts today';

    return `Starts in ${days} ${days === 1 ? 'day' : 'days'}`;
  };

  // Sort events
  const sortedEvents = [...events].sort((a, b) => {
    if (sortBy === 'price') {
      return a.ticketPrice - b.ticketPrice;
    }

    if (sortBy === 'date') {
      return new Date(a.date) - new Date(b.date);
    }

    if (sortBy === 'seats') {
      return b.seatsAvailable - a.seatsAvailable;
    }

    return 0;
  });

  // Filter events based on selected tab
  const displayedEvents =
    activeTab === 'saved'
      ? sortedEvents.filter((event) =>
          savedEventIds.includes(event._id)
        )
      : sortedEvents;

  return (
    <main className="events-page">
      <div className="events-content dash-content">

        {/* Toast Notification */}
        {toast && (
          <div
            className={`toast toast-${toast.type}`}
            role="status"
            aria-live="polite"
          >
            {toast.message}
          </div>
        )}

        {/* Page Heading */}
        <div className="dash-heading-row">
          <div className="dash-heading-copy">
            <span className="dash-eyebrow">
              FIND YOUR NEXT EXPERIENCE
            </span>
            <h1>Explore Events</h1>
            <p>Discover exciting events and book your tickets.</p>
          </div>

          <div className="dash-toolbar-actions">
            <button
              className="dash-refresh"
              onClick={() => loadEvents()}
              disabled={loading}
            >
              ↻ {loading ? 'Refreshing...' : 'Refresh'}
            </button>

            <button
              className="events-bookings-button"
              onClick={() => navigate('/bookings')}
            >
              My Bookings →
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <section className="events-search-panel">
          <div className="events-search-heading">
            <div>
              <h2>Find an Event</h2>
              <p>Search by event name or venue.</p>
            </div>
            <span className="events-search-icon">⌕</span>
          </div>

          <form
            className="events-search-form"
            onSubmit={handleSearch}
          >
            <div className="events-search-input-wrap">
              <span>⌕</span>
              <input
                type="search"
                placeholder="What event are you looking for?"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <button
              type="submit"
              className="events-search-button"
            >
              Search Events
            </button>

            <button
              type="button"
              className="events-clear-button"
              onClick={() => {
                setSearch('');
                loadEvents('');
              }}
            >
              Clear
            </button>
          </form>

          <div className="events-filter-heading">
            <h3>Refine Your Search</h3>
            <button
              type="button"
              onClick={handleClearFilters}
            >
              Reset all filters
            </button>
          </div>

          <div className="event-filters">
            <label className="event-filter-field">
              <span>Category</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="">All Categories</option>
                <option value="Technology">Technology</option>
                <option value="Music">Music</option>
                <option value="Sports">Sports</option>
                <option value="Theatre">Theatre</option>
                <option value="Conference">Conference</option>
              </select>
            </label>

            <label className="event-filter-field">
              <span>From Date</span>
              <input
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </label>

            <label className="event-filter-field">
              <span>To Date</span>
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) => setEndDate(event.target.value)}
              />
            </label>

            <label className="event-filter-field">
              <span>Minimum Price (₹)</span>
              <input
                type="number"
                min="0"
                placeholder="Min price"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
              />
            </label>

            <label className="event-filter-field">
              <span>Maximum Price (₹)</span>
              <input
                type="number"
                min="0"
                placeholder="Max price"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
              />
            </label>

            <button
              type="button"
              className="events-apply-button"
              onClick={() => loadEvents(search.trim())}
            >
              Apply Filters
            </button>
          </div>
        </section>

        {/* Event Loading Error */}
        {error && (
          <div className="booking-alert booking-alert-error">
            {error}
          </div>
        )}

        {/* Events Heading, Tabs and Sorting */}
        <div className="events-results-heading">
          <div>
            <h2>
              {activeTab === 'saved' ? 'Saved Events' : 'Upcoming Events'}
            </h2>

            <p>
              {activeTab === 'saved'
                ? 'Your favourite events in one place.'
                : 'Choose an event and reserve your tickets.'}
            </p>

            <div className="events-tabs">
              <button
                type="button"
                className={activeTab === 'all' ? 'active' : ''}
                onClick={() => setActiveTab('all')}
              >
                All Events
              </button>

              <button
                type="button"
                className={activeTab === 'saved' ? 'active' : ''}
                onClick={() => setActiveTab('saved')}
              >
                Saved ({savedEventIds.length})
              </button>
            </div>
          </div>

          <label className="event-filter-field">
            <span>Sort By</span>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="">Default</option>
              <option value="price">Price: Low to High</option>
              <option value="date">Date: Soonest First</option>
              <option value="seats">Seats: Most Available</option>
            </select>
          </label>

          {!loading && (
            <span>{displayedEvents.length} event(s) found</span>
          )}
        </div>

        {/* Loading Skeletons */}
        {loading ? (
          <div className="events-grid">
            {[1, 2, 3].map((item) => (
              <div className="event-card event-skeleton" key={item}>
                <div className="skeleton skeleton-top" />

                <div className="event-card-content">
                  <div className="skeleton skeleton-title" />
                  <div className="skeleton skeleton-code" />

                  <div className="skeleton-details">
                    <div className="skeleton skeleton-line" />
                    <div className="skeleton skeleton-line" />
                    <div className="skeleton skeleton-line" />
                  </div>
                </div>

                <div className="event-card-footer">
                  <div className="skeleton skeleton-price" />
                  <div className="skeleton skeleton-button" />
                </div>
              </div>
            ))}
          </div>
        ) : displayedEvents.length === 0 ? (
          <div className="events-empty">
            <div className="booking-empty-icon">◎</div>

            <h3>
              {activeTab === 'saved'
                ? 'No saved events yet'
                : 'No events found'}
            </h3>

            <p>
              {activeTab === 'saved'
                ? 'Tap the heart on an event to save it here.'
                : "We couldn't find events matching your search. Try changing your search or filters."}
            </p>

            {activeTab === 'all' && (
              <button
                className="dash-btn"
                onClick={handleClearFilters}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          /* Actual Event Cards */
          <div className="events-grid">
            {displayedEvents.map((event) => {
              const eventHasStarted =
                new Date(event.date) <= new Date();

              const isSoldOut = event.seatsAvailable <= 0;
              const countdownLabel = getCountdownLabel(event.date);
              const isSaved = savedEventIds.includes(event._id);
              const ticketQuantity = Number(
                quantities[event._id] ?? 1
              );

              return (
                <article
                  className="event-card"
                  key={event._id}
                >
                  <div className="event-card-top">
                    {isSoldOut ? (
                      <span className="event-soldout-ribbon">
                        SOLD OUT
                      </span>
                    ) : !eventHasStarted && event.seatsAvailable < 10 ? (
                      <span className="event-low-seats">
                        Only {event.seatsAvailable} seats left
                      </span>
                    ) : null}

                    <span className="event-category">
                      {event.category}
                    </span>

                    {!isSoldOut && (
                      <span
                        className={`event-availability ${
                          eventHasStarted ? 'started' : 'available'
                        }`}
                      >
                        {eventHasStarted ? 'Started' : 'Available'}
                      </span>
                    )}

                    {/* Wishlist Heart Button */}
                    <button
                      type="button"
                      className={`wishlist-button ${
                        isSaved ? 'saved' : ''
                      }`}
                      aria-label={
                        isSaved
                          ? `Remove ${event.name} from saved events`
                          : `Save ${event.name}`
                      }
                      aria-pressed={isSaved}
                      title={
                        isSaved ? 'Remove from Saved' : 'Save Event'
                      }
                      onClick={() => toggleWishlist(event._id)}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="21"
                        height="21"
                        fill={isSaved ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                      </svg>
                    </button>
                  </div>

                  <div className="event-card-content">
                    <h3>{event.name}</h3>

                    <div className="event-card-meta">
                      <span className="event-code">
                        EVENT CODE: {event.eventCode}
                      </span>

                      {countdownLabel && (
                        <span className="event-countdown">
                          {countdownLabel}
                        </span>
                      )}
                    </div>

                    <div className="event-information">
                      <div className="event-info-row">
                        <span className="event-info-icon">⌖</span>
                        <div>
                          <small>VENUE</small>
                          <strong>{event.venue}</strong>
                        </div>
                      </div>

                      <div className="event-info-row">
                        <span className="event-info-icon">◷</span>
                        <div>
                          <small>DATE & TIME</small>
                          <strong>{formatDate(event.date)}</strong>
                        </div>
                      </div>

                      <div className="event-info-row">
                        <span className="event-info-icon">▣</span>
                        <div>
                          <small>AVAILABLE SEATS</small>
                          <strong>{event.seatsAvailable}</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="event-card-footer">
                    <div className="event-price">
                      <small>TICKET PRICE</small>
                      <strong>₹{event.ticketPrice}</strong>
                      <span>per ticket</span>

                      <div className="event-live-total">
                        Total: ₹{event.ticketPrice * ticketQuantity}
                      </div>
                    </div>

                    <div className="booking-controls">
                      <label htmlFor={`quantity-${event._id}`}>
                        Tickets
                      </label>

                      <div className="stepper">
                        <button
                          type="button"
                          aria-label="Decrease tickets"
                          disabled={
                            isSoldOut ||
                            eventHasStarted ||
                            ticketQuantity <= 1
                          }
                          onClick={() =>
                            setQuantities((previous) => ({
                              ...previous,
                              [event._id]: Math.max(
                                1,
                                Number(previous[event._id] ?? 1) - 1
                              ),
                            }))
                          }
                        >
                          −
                        </button>

                        <span>{ticketQuantity}</span>

                        <button
                          type="button"
                          aria-label="Increase tickets"
                          disabled={
                            isSoldOut ||
                            eventHasStarted ||
                            ticketQuantity >= event.seatsAvailable
                          }
                          onClick={() =>
                            setQuantities((previous) => ({
                              ...previous,
                              [event._id]: Math.min(
                                event.seatsAvailable,
                                Number(previous[event._id] ?? 1) + 1
                              ),
                            }))
                          }
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => handleBooking(event._id)}
                        disabled={isSoldOut || eventHasStarted}
                      >
                        {isSoldOut
                          ? 'Sold Out'
                          : eventHasStarted
                            ? 'Event Started'
                            : 'Book Tickets →'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Booking Confirmation Dialog */}
      {bookingEvent && (
        <div
          className="booking-modal-overlay"
          onClick={() => {
            if (!bookingInProgress) {
              setBookingEvent(null);
            }
          }}
        >
          <div
            className="booking-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="booking-modal-header">
              <div>
                <span className="dash-eyebrow">
                  REVIEW YOUR BOOKING
                </span>
                <h2 id="booking-modal-title">Confirm Tickets</h2>
              </div>

              <button
                type="button"
                className="booking-modal-close"
                aria-label="Close dialog"
                disabled={bookingInProgress}
                onClick={() => setBookingEvent(null)}
              >
                ×
              </button>
            </div>

            <h3>{bookingEvent.name}</h3>

            <div className="booking-summary">
              <div>
                <span>Ticket price</span>
                <strong>₹{bookingEvent.ticketPrice}</strong>
              </div>

              <div>
                <span>Number of tickets</span>
                <strong>
                  {quantities[bookingEvent._id] ?? 1}
                </strong>
              </div>

              <div className="booking-summary-total">
                <span>Total amount</span>
                <strong>
                  ₹
                  {bookingEvent.ticketPrice *
                    Number(quantities[bookingEvent._id] ?? 1)}
                </strong>
              </div>
            </div>

            <p className="booking-modal-note">
              Please review your booking details before confirming.
            </p>

            <div className="booking-modal-actions">
              <button
                type="button"
                className="events-clear-button"
                disabled={bookingInProgress}
                onClick={() => setBookingEvent(null)}
              >
                Go Back
              </button>

              <button
                type="button"
                className="events-search-button"
                disabled={bookingInProgress}
                onClick={confirmBooking}
              >
                {bookingInProgress
                  ? 'Booking...'
                  : 'Confirm Booking'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scroll to Top */}
      {showScrollTop && (
        <button
          type="button"
          className="scroll-to-top"
          aria-label="Scroll to top"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: 'smooth',
            })
          }
        >
          ↑
        </button>
      )}
    </main>
  );
}

export default Events;
