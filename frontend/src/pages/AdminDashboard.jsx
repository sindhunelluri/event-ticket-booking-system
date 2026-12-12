
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';

function AdminDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const getCurrentSection = () => {
    const section = location.hash.replace('#', '');

    if (['manage-events', 'create-event'].includes(section)) {
      return section;
    }

    return 'overview';
  };

  const [activeSection, setActiveSection] = useState(getCurrentSection);

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const emptyForm = {
    eventCode: '',
    name: '',
    venue: '',
    category: '',
    date: '',
    ticketPrice: '',
    seatsAvailable: '',
  };

  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [additionalSeats, setAdditionalSeats] = useState({});

  // Update the visible section when the sidebar link changes.
  useEffect(() => {
    setActiveSection(getCurrentSection());
  }, [location.hash]);

  const changeSection = (section) => {
    setActiveSection(section);
    setError('');
    setMessage('');

    navigate(section === 'overview' ? '/admin' : `/admin#${section}`);
  };

  const loadEvents = async () => {
    setLoading(true);

    try {
      const data = await apiRequest('/api/events');
      setEvents(data.events || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const totalEvents = events.length;

  const upcomingEvents = events.filter(
    (event) => new Date(event.date) >= new Date()
  ).length;

  const totalAvailableSeats = events.reduce(
    (total, event) => total + Number(event.seatsAvailable || 0),
    0
  );

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    const payload = {
      ...formData,
      ticketPrice: Number(formData.ticketPrice),
      seatsAvailable: Number(formData.seatsAvailable),
      date: new Date(formData.date).toISOString(),
    };

    try {
      const endpoint = editingId
        ? `/api/events/${editingId}`
        : '/api/events';

      const data = await apiRequest(endpoint, {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      });

      setMessage(data.message);
      setFormData(emptyForm);
      setEditingId(null);

      await loadEvents();

      changeSection('manage-events');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (event) => {
    setEditingId(event._id);

    setFormData({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      date: new Date(event.date).toISOString().slice(0, 16),
      ticketPrice: event.ticketPrice,
      seatsAvailable: event.seatsAvailable,
    });

    changeSection('create-event');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(emptyForm);
    changeSection('manage-events');
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    setError('');
    setMessage('');

    try {
      const data = await apiRequest(`/api/events/${eventId}`, {
        method: 'DELETE',
      });

      setMessage(data.message);
      await loadEvents();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddSeats = async (eventId) => {
    const seats = Number(additionalSeats[eventId]);

    if (!Number.isInteger(seats) || seats <= 0) {
      setError('Enter a valid positive number of seats.');
      return;
    }

    setError('');
    setMessage('');

    try {
      const data = await apiRequest(`/api/events/${eventId}/add-seats`, {
        method: 'POST',
        body: JSON.stringify({ seats }),
      });

      setMessage(data.message);

      setAdditionalSeats({
        ...additionalSeats,
        [eventId]: '',
      });

      await loadEvents();
    } catch (err) {
      setError(err.message);
    }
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

  const getPageDetails = () => {
    switch (activeSection) {
      case 'manage-events':
        return {
          title: 'Manage Events',
          description: 'View, edit, delete and manage your events.',
        };

      case 'create-event':
        return {
          title: editingId ? 'Update Event' : 'Create Event',
          description: editingId
            ? 'Update the selected event details.'
            : 'Add a new event to your platform.',
        };

      default:
        return {
          title: 'Overview',
          description: 'Manage your events and keep track of your platform.',
        };
    }
  };

  const pageDetails = getPageDetails();

  return (
    <main className="admin-page">
      <section className="admin-content dash-content">

        {/* Page Heading */}
        <div className="dash-heading-row">
          <div className="dash-heading-copy">
            <span className="dash-eyebrow">ADMINISTRATION</span>
            <h1>{pageDetails.title}</h1>
            <p>{pageDetails.description}</p>
          </div>

          <div className="dash-toolbar-actions">
            <button
              type="button"
              className="dash-refresh"
              onClick={loadEvents}
              disabled={loading}
            >
              ↻ {loading ? 'Refreshing...' : 'Refresh'}
            </button>

            {activeSection !== 'create-event' && (
              <button
                type="button"
                className="dash-featured-button"
                onClick={() => {
                  setEditingId(null);
                  setFormData(emptyForm);
                  changeSection('create-event');
                }}
              >
                + Create Event
              </button>
            )}
          </div>
        </div>

        {/* Success and Error Messages */}
        {error && <p className="error-message">{error}</p>}
        {message && <p className="success-message">{message}</p>}

        {/* OVERVIEW */}
        {activeSection === 'overview' && (
          <section className="admin-overview">
            <div className="booking-stats admin-stats">
              <article className="booking-stat-card">
                <span className="booking-stat-icon">▣</span>
                <div>
                  <p>Total Events</p>
                  <strong>{totalEvents}</strong>
                </div>
              </article>

              <article className="booking-stat-card">
                <span className="booking-stat-icon confirmed-icon">✓</span>
                <div>
                  <p>Upcoming Events</p>
                  <strong>{upcomingEvents}</strong>
                </div>
              </article>

              <article className="booking-stat-card">
                <span className="booking-stat-icon">◎</span>
                <div>
                  <p>Available Seats</p>
                  <strong>{totalAvailableSeats}</strong>
                </div>
              </article>
            </div>

            <div className="admin-form-section">
              <div className="booking-list-heading">
                <div>
                  <h2>Welcome to Admin Console</h2>
                  <p>Manage your event booking platform from one place.</p>
                </div>
              </div>

              <div className="admin-form">
                <p>
                  You currently have <strong>{totalEvents}</strong> events
                  and <strong>{totalAvailableSeats}</strong> available seats.
                </p>

                <div className="admin-form-actions">
                  <button
                    type="button"
                    onClick={() => changeSection('manage-events')}
                  >
                    Manage Events
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setFormData(emptyForm);
                      changeSection('create-event');
                    }}
                  >
                    Create New Event
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* CREATE / UPDATE EVENT */}
        {activeSection === 'create-event' && (
          <section className="admin-form-section" id="create-event">
            <div className="booking-list-heading">
              <div>
                <h2>{editingId ? 'Update Event' : 'Create New Event'}</h2>
                <p>
                  {editingId
                    ? 'Update the selected event details.'
                    : 'Enter the details to create a new event.'}
                </p>
              </div>
            </div>

            <form className="admin-form" onSubmit={handleSubmit}>
              <div className="admin-form-grid">
                {[
                  ['eventCode', 'Event Code', 'text'],
                  ['name', 'Event Name', 'text'],
                  ['venue', 'Venue', 'text'],
                  ['category', 'Category', 'text'],
                  ['date', 'Date and Time', 'datetime-local'],
                  ['ticketPrice', 'Ticket Price (₹)', 'number'],
                  ['seatsAvailable', 'Available Seats', 'number'],
                ].map(([name, label, type]) => (
                  <label key={name}>
                    {label}
                    <input
                      name={name}
                      type={type}
                      value={formData[name]}
                      onChange={handleChange}
                      required
                      min={type === 'number' ? '0' : undefined}
                      step={name === 'ticketPrice' ? '0.01' : '1'}
                    />
                  </label>
                ))}
              </div>

              <div className="admin-form-actions">
                <button type="submit">
                  {editingId ? 'Update Event' : 'Create Event'}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>
        )}

        {/* MANAGE EVENTS */}
        {activeSection === 'manage-events' && (
          <section className="admin-events" id="manage-events">
            <div className="booking-list-heading">
              <div>
                <h2>All Events</h2>
                <p>View, edit, delete and update event seats.</p>
              </div>

              <span>{totalEvents} event(s)</span>
            </div>

            {loading ? (
              <p>Loading events...</p>
            ) : events.length === 0 ? (
              <div className="empty-bookings">
                <h3>No events available</h3>
                <p>Create your first event to get started.</p>
              </div>
            ) : (
              <div className="events-grid">
                {events.map((event) => (
                  <article className="event-card" key={event._id}>
                    <span className="event-category">
                      {event.category}
                    </span>

                    <h3>{event.name}</h3>

                    <p>Code: {event.eventCode}</p>
                    <p>Venue: {event.venue}</p>
                    <p>Date: {formatDate(event.date)}</p>
                    <p>Price: ₹{event.ticketPrice}</p>
                    <p>Available seats: {event.seatsAvailable}</p>

                    <div className="admin-card-actions">
                      <button
                        type="button"
                        onClick={() => handleEdit(event)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(event._id)}
                      >
                        Delete
                      </button>
                    </div>

                    <div className="add-seats-controls">
                      <input
                        type="number"
                        min="1"
                        placeholder="Number of seats"
                        value={additionalSeats[event._id] || ''}
                        onChange={(e) =>
                          setAdditionalSeats({
                            ...additionalSeats,
                            [event._id]: e.target.value,
                          })
                        }
                      />

                      <button
                        type="button"
                        onClick={() => handleAddSeats(event._id)}
                      >
                        Add Seats
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;
