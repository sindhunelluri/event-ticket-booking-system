
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';

function MyBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [editingBooking, setEditingBooking] = useState(null);
  const [editTickets, setEditTickets] = useState(1);
  const [savingEdit, setSavingEdit] = useState(false);

  // Load customer bookings
  const loadBookings = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await apiRequest('/api/bookings/me');
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  // Format date and time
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

  // Escape text before inserting it into the printable HTML
  const escapeHtml = (value) => {
    return String(value ?? '').replace(/[&<>"']/g, (char) => {
      const entities = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      };

      return entities[char];
    });
  };

  // Download ticket using browser print
  const handleDownloadTicket = (booking) => {
    if (booking.status !== 'CONFIRMED') return;

    const printWindow = window.open('', '_blank');

    if (!printWindow) {
      setError('Please allow pop-ups to download your ticket.');
      return;
    }

    const eventName = escapeHtml(
      booking.event?.name || 'Event unavailable'
    );

    const venue = escapeHtml(booking.event?.venue || 'N/A');
    const eventDate = escapeHtml(formatDate(booking.event?.date));
    const bookingId = escapeHtml(booking._id.toUpperCase());
    const bookedOn = escapeHtml(formatDate(booking.bookingDate));
    const tickets = escapeHtml(booking.tickets);
    const totalAmount = escapeHtml(booking.totalAmount);

    const ticketHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Event Ticket</title>

          <style>
            * {
              box-sizing: border-box;
            }

            body {
              font-family: Arial, sans-serif;
              background: #f4f4f8;
              padding: 30px;
              color: #222;
            }

            .ticket {
              max-width: 620px;
              margin: 30px auto;
              padding: 35px;
              background: #ffffff;
              border: 2px dashed #6d5dfc;
              border-radius: 16px;
            }

            .ticket-header {
              text-align: center;
              border-bottom: 1px solid #ddd;
              padding-bottom: 20px;
              margin-bottom: 25px;
            }

            h1 {
              color: #6d5dfc;
              margin: 0 0 8px;
              font-size: 30px;
            }

            .ticket-header p {
              color: #777;
              margin: 0;
            }

            .detail {
              margin-bottom: 22px;
            }

            .label {
              color: #777;
              font-size: 11px;
              font-weight: bold;
              letter-spacing: 1px;
              margin-bottom: 6px;
            }

            .value {
              font-size: 16px;
              font-weight: bold;
              overflow-wrap: anywhere;
            }

            .ticket-total {
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-top: 1px solid #ddd;
              padding-top: 20px;
              margin-top: 25px;
              color: #6d5dfc;
              font-size: 22px;
              font-weight: bold;
            }

            .ticket-footer {
              text-align: center;
              margin-top: 30px;
              color: #777;
              font-size: 12px;
            }

            @media print {
              body {
                background: #ffffff;
                padding: 0;
              }

              .ticket {
                margin: 0 auto;
                box-shadow: none;
              }
            }
          </style>
        </head>

        <body>
          <div class="ticket">

            <div class="ticket-header">
              <h1>EVENT PASS</h1>
              <p>Your booking confirmation ticket</p>
            </div>

            <div class="detail">
              <div class="label">EVENT NAME</div>
              <div class="value">${eventName}</div>
            </div>

            <div class="detail">
              <div class="label">VENUE</div>
              <div class="value">${venue}</div>
            </div>

            <div class="detail">
              <div class="label">EVENT DATE</div>
              <div class="value">${eventDate}</div>
            </div>

            <div class="detail">
              <div class="label">BOOKING ID</div>
              <div class="value">${bookingId}</div>
            </div>

            <div class="detail">
              <div class="label">NUMBER OF TICKETS</div>
              <div class="value">${tickets}</div>
            </div>

            <div class="detail">
              <div class="label">BOOKED ON</div>
              <div class="value">${bookedOn}</div>
            </div>

            <div class="ticket-total">
              <span>Total Amount</span>
              <span>₹${totalAmount}</span>
            </div>

            <div class="ticket-footer">
              Thank you for booking with us!
            </div>

          </div>

          <script>
            window.onload = function () {
              window.print();
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(ticketHTML);
    printWindow.document.close();

    setError('');
  };

  // Cancel booking
  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    );

    if (!confirmed) return;

    setError('');
    setMessage('');

    try {
      const data = await apiRequest(
        `/api/bookings/${bookingId}/cancel`,
        {
          method: 'POST',
        }
      );

      setMessage(data.message);
      await loadBookings();
    } catch (err) {
      setError(err.message);
    }
  };

  // Open edit booking modal
  const openEditModal = (booking) => {
    setEditingBooking(booking);
    setEditTickets(booking.tickets);
    setError('');
    setMessage('');
  };

  // Update booking quantity
  const handleUpdateBooking = async (e) => {
    e.preventDefault();

    if (!editingBooking) return;

    if (
      !Number.isInteger(Number(editTickets)) ||
      Number(editTickets) < 1
    ) {
      setError('Enter a valid ticket quantity.');
      return;
    }

    setSavingEdit(true);
    setError('');
    setMessage('');

    try {
      const data = await apiRequest(
        `/api/bookings/${editingBooking._id}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            tickets: Number(editTickets),
          }),
        }
      );

      setMessage(data.message);
      setEditingBooking(null);
      await loadBookings();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  // Booking statistics
  const totalBookings = bookings.length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === 'CONFIRMED'
  ).length;

  const cancelledBookings = bookings.filter(
    (booking) => booking.status === 'CANCELLED'
  ).length;

  return (
    <main className="bookings-page">
      <div className="bookings-content dash-content">

        {/* Page Heading */}
        <div className="dash-heading-row">
          <div className="dash-heading-copy">
            <span className="dash-eyebrow">YOUR TICKETS</span>
            <h1>My Bookings</h1>
            <p>
              Keep track of your tickets and manage your event plans.
            </p>
          </div>

          <div className="dash-toolbar-actions">
            <button
              className="dash-refresh"
              onClick={loadBookings}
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

        {/* Success and Error Messages */}
        {message && (
          <div className="booking-alert booking-alert-success">
            {message}
          </div>
        )}

        {error && (
          <div className="booking-alert booking-alert-error">
            {error}
          </div>
        )}

        {/* Booking Statistics */}
        <div className="booking-stats">
          <article className="booking-stat-card">
            <span className="booking-stat-icon">▣</span>
            <div>
              <p>Total Bookings</p>
              <strong>{totalBookings}</strong>
            </div>
          </article>

          <article className="booking-stat-card">
            <span className="booking-stat-icon confirmed-icon">✓</span>
            <div>
              <p>Confirmed</p>
              <strong>{confirmedBookings}</strong>
            </div>
          </article>

          <article className="booking-stat-card">
            <span className="booking-stat-icon cancelled-icon">×</span>
            <div>
              <p>Cancelled</p>
              <strong>{cancelledBookings}</strong>
            </div>
          </article>
        </div>

        {/* Booking History Heading */}
        <div className="booking-list-heading">
          <div>
            <h2>Booking History</h2>
            <p>Your event reservations in one place.</p>
          </div>

          <span>{totalBookings} booking(s)</span>
        </div>

        {/* Booking List */}
        {loading ? (
          <div className="booking-loading">
            <div className="booking-loading-spinner" />
            <p>Loading your bookings...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="empty-bookings">
            <div className="booking-empty-icon">▣</div>
            <h3>No bookings yet</h3>
            <p>
              You haven't booked any events. Find something exciting
              and reserve your tickets.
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
            {bookings.map((booking) => (
              <article className="booking-card" key={booking._id}>

                {/* Booking Category and Status */}
                <div className="booking-card-top">
                  <span className="booking-category">
                    {booking.event?.category || 'EVENT'}
                  </span>

                  <span
                    className={`booking-status ${booking.status.toLowerCase()}`}
                  >
                    <span className="booking-status-dot" />
                    {booking.status}
                  </span>
                </div>

                {/* Event Information */}
                <div className="booking-card-title">
                  <h3>
                    {booking.event?.name || 'Event unavailable'}
                  </h3>

                  <span className="booking-reference">
                    Booking ID: {booking._id.slice(-8).toUpperCase()}
                  </span>
                </div>

                {/* Booking Details */}
                <div className="booking-details-grid">
                  <div className="booking-detail">
                    <span className="booking-detail-label">VENUE</span>
                    <strong>
                      {booking.event?.venue || 'N/A'}
                    </strong>
                  </div>

                  <div className="booking-detail">
                    <span className="booking-detail-label">
                      EVENT DATE
                    </span>
                    <strong>
                      {formatDate(booking.event?.date)}
                    </strong>
                  </div>

                  <div className="booking-detail">
                    <span className="booking-detail-label">
                      TICKETS
                    </span>
                    <strong>{booking.tickets}</strong>
                  </div>

                  <div className="booking-detail">
                    <span className="booking-detail-label">
                      PRICE PER TICKET
                    </span>
                    <strong>₹{booking.ticketPrice}</strong>
                  </div>
                </div>

                {/* Booking Total and Actions */}
                <div className="booking-card-footer">
                  <div>
                    <span className="booking-detail-label">
                      TOTAL AMOUNT
                    </span>

                    <strong className="booking-total">
                      ₹{booking.totalAmount}
                    </strong>
                  </div>

                  <div className="booking-footer-actions">
                    {booking.status === 'CONFIRMED' && (
                      <>
                        <button
                          type="button"
                          className="download-ticket-button"
                          onClick={() => handleDownloadTicket(booking)}
                        >
                          ↓ Download Ticket
                        </button>

                        <button
                          type="button"
                          className="edit-booking-button"
                          onClick={() => openEditModal(booking)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="cancel-booking-button"
                          onClick={() => handleCancel(booking._id)}
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Booking Date */}
                <div className="booking-date-footer">
                  Booked on {formatDate(booking.bookingDate)}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Edit Booking Modal */}
      {editingBooking && (
        <div className="booking-modal-overlay">
          <div
            className="booking-edit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-booking-title"
          >
            <div className="booking-modal-header">
              <div>
                <span className="dash-eyebrow">
                  MANAGE RESERVATION
                </span>

                <h2 id="edit-booking-title">Edit Booking</h2>

                <p>
                  Update the number of tickets for your event.
                </p>
              </div>

              <button
                type="button"
                className="booking-modal-close"
                onClick={() => setEditingBooking(null)}
                disabled={savingEdit}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdateBooking}>
              <div className="booking-edit-event">
                <span className="booking-detail-label">EVENT</span>

                <strong>
                  {editingBooking.event?.name || 'Event unavailable'}
                </strong>

                <span>
                  {editingBooking.event?.venue || 'N/A'}
                </span>
              </div>

              <label
                className="booking-edit-label"
                htmlFor="edit-tickets"
              >
                Number of tickets
              </label>

              <input
                id="edit-tickets"
                className="booking-edit-input"
                type="number"
                min="1"
                step="1"
                value={editTickets}
                onChange={(e) => setEditTickets(e.target.value)}
                required
              />

              <div className="booking-edit-total">
                <span>Updated total amount</span>

                <strong>
                  ₹{Number(editTickets) * editingBooking.ticketPrice}
                </strong>
              </div>

              <div className="booking-modal-actions">
                <button
                  type="button"
                  className="booking-modal-secondary"
                  onClick={() => setEditingBooking(null)}
                  disabled={savingEdit}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="booking-modal-primary"
                  disabled={savingEdit}
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default MyBookings;
