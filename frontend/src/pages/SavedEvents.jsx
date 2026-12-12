import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';

function SavedEvents() {
  const navigate = useNavigate();

  const [savedEvents, setSavedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSavedEvents = async () => {
    try {
      setLoading(true);
      setError('');

      const savedIds = JSON.parse(
        localStorage.getItem('savedEvents') || '[]'
      );

      if (!Array.isArray(savedIds) || savedIds.length === 0) {
        setSavedEvents([]);
        return;
      }

      const data = await apiRequest('/api/events');

      const events = data.events || [];

      setSavedEvents(
        events.filter((event) =>
          savedIds.includes(event._id)
        )
      );
    } catch (err) {
      console.error('Failed to load saved events:', err);
      setError('Could not load your saved events. Please try again.');
      setSavedEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSavedEvents();
  }, []);

  const removeSavedEvent = (eventId) => {
    const updatedIds = JSON.parse(
      localStorage.getItem('savedEvents') || '[]'
    ).filter((id) => id !== eventId);

    localStorage.setItem('savedEvents', JSON.stringify(updatedIds));

    setSavedEvents((current) =>
      current.filter((event) => event._id !== eventId)
    );
  };

  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const hasStarted = (event) => new Date(event.date) <= new Date();
  const isSoldOut = (event) => event.seatsAvailable <= 0;

  const totalSaved = savedEvents.length;
  const upcomingSaved = savedEvents.filter((event) => !hasStarted(event)).length;
  const endedSaved = savedEvents.filter(hasStarted).length;

  const getStatus = (event) => {
    if (hasStarted(event)) return { label: 'ENDED', className: '' };
    if (isSoldOut(event)) return { label: 'SOLD OUT', className: 'cancelled' };
    return { label: 'AVAILABLE', className: 'confirmed' };
  };

  return (
    <main className="bookings-page">
      <div className="bookings-content dash-content">
        <div className="dash-heading-row">
          <div className="dash-heading-copy">
            <span className="dash-eyebrow">YOUR FAVOURITES</span>
            <h1>Saved Events</h1>
            <p>Your favourite events, all in one place.</p>
          </div>

          <div className="dash-toolbar-actions">
            <button
              className="dash-refresh"
              onClick={loadSavedEvents}
              disabled={loading}
            >
              ↻ {loading ? 'Refreshing...' : 'Refresh'}
            </button>

            <button
              className="dash-featured-button booking-explore-button"
              onClick={() => navigate('/events')}
            >
              Explore Events →
            </button>
          </div>
        </div>

        {error && (
          <div className="booking-alert booking-alert-error">
            {error}
          </div>
        )}

        <div className="booking-stats">
          <article className="booking-stat-card">
            <span className="booking-stat-icon">♥</span>
            <div>
              <p>Saved Events</p>
              <strong>{totalSaved}</strong>
            </div>
          </article>

          <article className="booking-stat-card">
            <span className="booking-stat-icon confirmed-icon">✓</span>
            <div>
              <p>Upcoming</p>
              <strong>{upcomingSaved}</strong>
            </div>
          </article>

          <article className="booking-stat-card">
            <span className="booking-stat-icon cancelled-icon">×</span>
            <div>
              <p>Ended</p>
              <strong>{endedSaved}</strong>
            </div>
          </article>
        </div>

        <div className="booking-list-heading">
          <div>
            <h2>Saved List</h2>
            <p>Events you have bookmarked to book later.</p>
          </div>

          <span>{totalSaved} event(s)</span>
        </div>

        {loading ? (
          <div className="booking-loading">
            <div className="booking-loading-spinner" />
            <p>Loading your saved events...</p>
          </div>
        ) : savedEvents.length === 0 ? (
          <div className="empty-bookings">
            <div className="booking-empty-icon">♡</div>
            <h3>No saved events yet</h3>
            <p>
              Explore events and tap the heart icon to save your
              favourites.
            </p>
            <button
              className="dash-btn"
              onClick={() => navigate('/events')}
            >
              Explore Events →
            </button>
          </div>
        ) : (
          <div className="bookings-grid">
            {savedEvents.map((event) => {
              const status = getStatus(event);
              const canBook = !hasStarted(event) && !isSoldOut(event);

              return (
                <article className="booking-card" key={event._id}>
                  <div className="booking-card-top">
                    <span className="booking-category">
                      {event.category || 'EVENT'}
                    </span>

                    <span className={`booking-status ${status.className}`}>
                      <span className="booking-status-dot" />
                      {status.label}
                    </span>
                  </div>

                  <div className="booking-card-title">
                    <h3>{event.eventName || event.name}</h3>
                    <span className="booking-reference">
                      {event.eventCode
                        ? `Event Code: ${event.eventCode}`
                        : `Event ID: ${event._id.slice(-8).toUpperCase()}`}
                    </span>
                  </div>

                  <div className="booking-details-grid">
                    <div className="booking-detail">
                      <span className="booking-detail-label">VENUE</span>
                      <strong>{event.venue || 'N/A'}</strong>
                    </div>

                    <div className="booking-detail">
                      <span className="booking-detail-label">EVENT DATE</span>
                      <strong>{formatDate(event.date)}</strong>
                    </div>

                    <div className="booking-detail">
                      <span className="booking-detail-label">SEATS LEFT</span>
                      <strong>{event.seatsAvailable ?? 'N/A'}</strong>
                    </div>

                    <div className="booking-detail">
                      <span className="booking-detail-label">CATEGORY</span>
                      <strong>{event.category || 'N/A'}</strong>
                    </div>
                  </div>

                  <div className="booking-card-footer">
                    <div>
                      <span className="booking-detail-label">
                        TICKET PRICE
                      </span>
                      <strong className="booking-total">
                        ₹{event.ticketPrice}
                      </strong>
                    </div>

                    <div className="booking-footer-actions">
                      {canBook && (
                        <button
                          className="edit-booking-button"
                          onClick={() => navigate('/events')}
                        >
                          Book Now
                        </button>
                      )}

                      <button
                        className="cancel-booking-button"
                        onClick={() => removeSavedEvent(event._id)}
                        title="Remove from saved events"
                      >
                        ♥ Remove
                      </button>
                    </div>
                  </div>

                  <div className="booking-date-footer">
                    Saved on this device
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default SavedEvents;