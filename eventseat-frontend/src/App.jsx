
import { useState, useEffect } from "react";
import Auth from "./Auth";
import "./App.css";

const API = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"}/api`;

// Safely retrieve JWT token
const getToken = () => {
  const storedToken = localStorage.getItem("eventseat_token");

  if (!storedToken) return null;

  try {
    const parsed = JSON.parse(storedToken);

    if (typeof parsed === "string") {
      return parsed.replace(/^Bearer\s+/i, "").trim();
    }

    if (parsed && typeof parsed === "object") {
      const value =
        parsed.token ||
        parsed.accessToken ||
        parsed.jwt;

      return value
        ? String(value).replace(/^Bearer\s+/i, "").trim()
        : null;
    }
  } catch {
    return storedToken.replace(/^Bearer\s+/i, "").trim();
  }

  return null;
};

function App() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");

  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("eventseat_user"));
    } catch {
      return null;
    }
  });

  // Booking states
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [seatCount, setSeatCount] = useState(1);
  const [activeHold, setActiveHold] = useState(null);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");

  // My bookings states
  const [bookings, setBookings] = useState([]);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingListError, setBookingListError] = useState("");

  // API error handler
  const getErrorMessage = async (response) => {
    try {
      const data = await response.json();

      return (
        data.message ||
        data.error ||
        data.detail ||
        `Request failed (${response.status})`
      );
    } catch {
      return `Request failed (${response.status})`;
    }
  };

  // Fetch events
  const fetchEvents = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/events`);

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to fetch events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Authentication
  const openAuth = (mode) => {
    setAuthMode(mode);
    setShowAuth(true);
  };

  const handleAuthSuccess = (data) => {
    // Save token if returned by Auth component
    const receivedToken =
      data?.token ||
      data?.accessToken ||
      data?.jwt;

    if (receivedToken) {
      localStorage.setItem("eventseat_token", receivedToken);
    }

    localStorage.setItem("eventseat_user", JSON.stringify(data));

    setUser(data);
    setShowAuth(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("eventseat_token");
    localStorage.removeItem("eventseat_user");

    setUser(null);
    setBookings([]);
    setActiveHold(null);
    setSelectedEvent(null);
    setBookingMessage("");
    setBookingError("");
  };

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "Date not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  // Open booking modal
  const openBooking = (event) => {
    const token = getToken();

    if (!user || !token) {
      openAuth("login");
      return;
    }

    setSelectedEvent(event);
    setSeatCount(1);
    setActiveHold(null);
    setBookingError("");
    setBookingMessage("");
  };

  // Create temporary seat hold
  const createSeatHold = async () => {
    const token = getToken();

    if (!selectedEvent || !token) {
      setBookingError("Login session missing. Please log in again.");
      return;
    }

    if (seatCount < 1 || seatCount > 10) {
      setBookingError("You can reserve between 1 and 10 seats.");
      return;
    }

    setBookingBusy(true);
    setBookingError("");
    setBookingMessage("");

    try {
      const response = await fetch(
        `${API}/holds?eventId=${selectedEvent.id}&seats=${seatCount}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      setActiveHold(data);

      setBookingMessage(
        `Successfully reserved ${data.seats} seat(s) temporarily.`
      );

      await fetchEvents();
    } catch (err) {
      console.error("Seat hold error:", err);

      setBookingError(
        err.message || "Unable to reserve seats."
      );
    } finally {
      setBookingBusy(false);
    }
  };

  // Confirm booking
  const confirmBooking = async () => {
    const token = getToken();

    if (!activeHold || !token) {
      setBookingError("Your reservation or login session is missing.");
      return;
    }

    setBookingBusy(true);
    setBookingError("");

    try {
      const idempotencyKey =
        window.crypto?.randomUUID?.() ||
        `eventseat-${activeHold.holdId}-${Date.now()}`;

      const response = await fetch(
        `${API}/bookings/confirm/${activeHold.holdId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            idempotencyKey,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      setBookingMessage(
        `Booking confirmed successfully! Booking ID: ${
          data.bookingId ?? data.id ?? "Confirmed"
        }`
      );

      setActiveHold(null);

      await fetchEvents();
      await fetchMyBookings();
    } catch (err) {
      console.error("Booking confirmation error:", err);

      setBookingError(
        err.message || "Booking confirmation failed."
      );
    } finally {
      setBookingBusy(false);
    }
  };

  // Fetch customer's bookings
  const fetchMyBookings = async () => {
    const token = getToken();

    if (!token) {
      setBookings([]);
      setBookingListError("Please log in again.");
      return;
    }

    setBookingLoading(true);
    setBookingListError("");

    try {
      const response = await fetch(`${API}/bookings/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("My bookings error:", err);

      setBookingListError(
        err.message || "Unable to load your bookings."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  // Cancel booking
  const cancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    const token = getToken();

    if (!token) {
      alert("Please log in again.");
      return;
    }

    try {
      const response = await fetch(
        `${API}/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      alert("Booking cancelled successfully!");

      await fetchMyBookings();
      await fetchEvents();
    } catch (err) {
      console.error("Cancel booking error:", err);
      alert(err.message || "Unable to cancel booking.");
    }
  };

  const filteredEvents = events.filter((event) =>
    event.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">
        <div className="logo">
          Event<span>Seat.</span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#events">Explore Events</a>
          <a
            href="#bookings"
            onClick={() => {
              if (user) fetchMyBookings();
              else openAuth("login");
            }}
          >
            My Bookings
          </a>
        </div>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="welcome-user">Welcome!</span>
              <button className="login-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="login-btn"
                onClick={() => openAuth("login")}
              >
                Login
              </button>

              <button
                className="signup-btn"
                onClick={() => openAuth("register")}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </nav>

      <main>

        {/* HERO */}
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              YOUR NEXT EXPERIENCE STARTS HERE
            </span>

            <h1>
              Discover events.
              <br />
              Book your <span>seats.</span>
            </h1>

            <p>
              Find exciting events and reserve your seats
              in just a few clicks.
            </p>

            <a href="#events" className="explore-btn">
              Explore Events →
            </a>
          </div>

          <div className="hero-art">
            <div className="hero-icon">🎟️</div>
            <h2>Make memories</h2>
            <p>One ticket at a time.</p>
          </div>
        </section>

        {/* EVENTS */}
        <section className="events-section" id="events">
          <div className="section-heading">
            <div>
              <span className="eyebrow">WHAT'S HAPPENING</span>
              <h2>Upcoming Events</h2>
              <p>Find your next unforgettable experience.</p>
            </div>
          </div>

          <div className="filters">
            <input
              type="text"
              placeholder="Search events..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading && <p className="empty">Loading events...</p>}

          {error && (
            <div className="empty">
              <p>{error}</p>
              <button onClick={fetchEvents}>Try Again</button>
            </div>
          )}

          {!loading && !error && (
            <div className="event-grid">
              {filteredEvents.map((event) => (
                <article className="event-card" key={event.id}>
                  <div className="event-image">
                    <span>🎟️</span>
                    <small>Event</small>
                  </div>

                  <div className="event-details">
                    <h3>{event.title}</h3>

                    <p>📅 {formatDate(event.eventDate)}</p>
                    <p>📍 {event.venue}</p>

                    <div className="event-footer">
                      <div>
                        <strong>{event.availableSeats}</strong>
                        <small>Seats available</small>
                      </div>

                      <button
                        disabled={event.availableSeats <= 0}
                        onClick={() => openBooking(event)}
                      >
                        {event.availableSeats <= 0
                          ? "Sold Out"
                          : "Book Now"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              {filteredEvents.length === 0 && (
                <p className="empty">No events found.</p>
              )}
            </div>
          )}
        </section>

        {/* MY BOOKINGS */}
        <section className="events-section" id="bookings">
          <div className="section-heading">
            <div>
              <span className="eyebrow">YOUR RESERVATIONS</span>
              <h2>My Bookings</h2>
              <p>View and manage your event reservations.</p>
            </div>

            {user && (
              <button
                className="login-btn"
                onClick={fetchMyBookings}
                disabled={bookingLoading}
              >
                Refresh
              </button>
            )}
          </div>

          {!user ? (
            <p className="empty">
              Please log in to view your bookings.
            </p>
          ) : bookingLoading ? (
            <p className="empty">Loading your bookings...</p>
          ) : bookingListError ? (
            <div className="empty">
              <p>{bookingListError}</p>
              <button onClick={fetchMyBookings}>Try Again</button>
            </div>
          ) : bookings.length === 0 ? (
            <p className="empty">
              You haven't booked any events yet.
            </p>
          ) : (
            <div className="event-grid">
              {bookings.map((booking) => {
                const bookingId =
                  booking.bookingId ?? booking.id;

                const isCancelled =
                  booking.status?.toUpperCase() === "CANCELLED";

                return (
                  <article className="event-card" key={bookingId}>
                    <div className="event-image">
                      <span>🎫</span>
                      <small>Booking #{bookingId}</small>
                    </div>

                    <div className="event-details">
                      <h3>{booking.eventTitle || "Event"}</h3>

                      <p>🎟️ Seats: {booking.seats}</p>

                      <p>📅 {formatDate(booking.bookedAt)}</p>

                      <p>
                        Status: <strong>{booking.status}</strong>
                      </p>

                      {!isCancelled && (
                        <div className="event-footer">
                          <button
                            onClick={() => cancelBooking(bookingId)}
                          >
                            Cancel Booking
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* FOOTER */}
      <footer>
        <div className="logo">
          Event<span>Seat.</span>
        </div>

        <p>Discover. Book. Experience.</p>

        <small>© 2026 EventSeat. All rights reserved.</small>
      </footer>

      {/* BOOKING MODAL */}
      {selectedEvent && (
        <div
          className="auth-overlay"
          onClick={() => {
            if (!bookingBusy) {
              setSelectedEvent(null);
              setActiveHold(null);
            }
          }}
        >
          <div
            className="auth-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-btn"
              onClick={() => {
                if (!bookingBusy) {
                  setSelectedEvent(null);
                  setActiveHold(null);
                }
              }}
            >
              ×
            </button>

            <h2>Book Your Seats</h2>

            <p>{selectedEvent.title}</p>
            <p>📍 {selectedEvent.venue}</p>
            <p>📅 {formatDate(selectedEvent.eventDate)}</p>

            {!activeHold ? (
              <>
                <label htmlFor="seatCount">
                  Number of seats (Maximum 10)
                </label>

                <input
                  id="seatCount"
                  type="number"
                  min="1"
                  max="10"
                  value={seatCount}
                  onChange={(e) =>
                    setSeatCount(
                      Math.max(
                        1,
                        Math.min(10, Number(e.target.value) || 1)
                      )
                    )
                  }
                />

                <p>
                  Available seats: {selectedEvent.availableSeats}
                </p>

                <button
                  className="signup-btn"
                  disabled={
                    bookingBusy ||
                    selectedEvent.availableSeats < seatCount
                  }
                  onClick={createSeatHold}
                >
                  {bookingBusy ? "Reserving..." : "Reserve Seats"}
                </button>
              </>
            ) : (
              <>
                <p>
                  <strong>Temporary reservation created!</strong>
                </p>

                <p>Hold ID: {activeHold.holdId}</p>
                <p>Seats reserved: {activeHold.seats}</p>
                <p>Status: {activeHold.status}</p>
                <p>Expires: {formatDate(activeHold.expiresAt)}</p>

                <button
                  className="signup-btn"
                  disabled={bookingBusy}
                  onClick={confirmBooking}
                >
                  {bookingBusy ? "Confirming..." : "Confirm Booking"}
                </button>
              </>
            )}

            {bookingMessage && (
              <p className="success-message">{bookingMessage}</p>
            )}

            {bookingError && (
              <p className="error-message">{bookingError}</p>
            )}
          </div>
        </div>
      )}

      {/* AUTHENTICATION */}
      {showAuth && (
        <Auth
          initialMode={authMode}
          onClose={() => setShowAuth(false)}
          onSuccess={handleAuthSuccess}
        />
      )}
    </div>
  );
}

export default App;
