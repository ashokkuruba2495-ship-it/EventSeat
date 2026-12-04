
import { useState } from "react";
import "./Booking.css";

const API = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"}/api`;

export default function Booking({ event, onClose }) {
  const [seats, setSeats] = useState(1);
  const [hold, setHold] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const createHold = async () => {
    const token = localStorage.getItem("eventseat_token");

    if (!token) {
      setMessage("Please login again.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API}/holds?eventId=${event.id}&seats=${seats}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to reserve seats.");
      }

      setHold(data);
    } catch (error) {
      setMessage(error.message || "Failed to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="booking-overlay">
      <div className="booking-card">
        <button className="booking-close" onClick={onClose}>
          ×
        </button>

        <span className="booking-label">EVENTSEAT BOOKING</span>

        <h2>{event.title}</h2>
        <p className="booking-venue">📍 {event.venue}</p>

        {!hold ? (
          <>
            <div className="seat-info">
              <span>Available seats</span>
              <strong>{event.availableSeats}</strong>
            </div>

            <label htmlFor="seatCount">Number of seats</label>

            <input
              id="seatCount"
              type="number"
              min="1"
              max={Math.min(10, event.availableSeats)}
              value={seats}
              onChange={(e) => {
                const value = Number(e.target.value);
                setSeats(value);
              }}
            />

            <button
              className="booking-submit"
              disabled={
                loading ||
                seats < 1 ||
                seats > 10 ||
                seats > event.availableSeats
              }
              onClick={createHold}
            >
              {loading ? "Reserving..." : "Reserve Seats"}
            </button>
          </>
        ) : (
          <div className="hold-success">
            <div className="success-icon">✓</div>
            <h3>Seats Reserved!</h3>
            <p>Your temporary seat hold was created successfully.</p>

            <div className="hold-details">
              <p>Hold ID: <strong>{hold.holdId}</strong></p>
              <p>Seats: <strong>{hold.seats}</strong></p>
              <p>Status: <strong>{hold.status}</strong></p>
              <p>Expires: <strong>{hold.expiresAt}</strong></p>
            </div>

            <button className="booking-submit" onClick={onClose}>
              Close
            </button>
          </div>
        )}

        {message && (
          <p className="booking-error">{message}</p>
        )}

        <p className="booking-note">
          A seat hold is temporary. It is not a confirmed booking.
        </p>
      </div>
    </div>
  );
}
