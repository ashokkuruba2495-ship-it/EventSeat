
import { useState } from "react";
import "./Auth.css";

const API = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"}/api/auth`;

export default function Auth({
  onSuccess,
  onClose,
  initialMode = "login",
}) {
  const [isRegister, setIsRegister] = useState(
    initialMode === "register"
  );

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "CUSTOMER",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API}/${isRegister ? "register" : "login"}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            isRegister
              ? form
              : {
                  email: form.email,
                  password: form.password,
                }
          ),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Authentication failed"
        );
      }

      if (isRegister) {
        setMessage("Registration successful! Please login.");

        setIsRegister(false);

        setForm({
          ...form,
          password: "",
        });
      } else {
        // Inspect login response without exposing JWT
        console.log(
          "Login response properties:",
          Object.keys(data)
        );

        const jwt =
          data.token ||
          data.accessToken ||
          data.jwt;

        console.log("JWT received:", Boolean(jwt));

        if (!jwt || typeof jwt !== "string") {
          throw new Error(
            "Login successful, but JWT token was not found."
          );
        }

        // Save JWT and user details
        localStorage.setItem("eventseat_token", jwt);

        localStorage.setItem(
          "eventseat_user",
          JSON.stringify(data)
        );

        onSuccess?.(data);
      }
    } catch (error) {
      console.error("Authentication error:", error);

      setMessage(
        error.message || "Unable to connect to server"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-card">
        <button
          className="auth-close"
          onClick={onClose}
        >
          ×
        </button>

        <h1>
          Event<span>Seat.</span>
        </h1>

        <h2>
          {isRegister ? "Create Account" : "Welcome Back!"}
        </h2>

        <p>
          {isRegister
            ? "Join us and discover amazing events."
            : "Login to continue your experience."}
        </p>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label>Full Name</label>

              <input
                name="name"
                placeholder="Enter your name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <label>Account Type</label>

              <select
                name="role"
                value={form.role}
                onChange={handleChange}
              >
                <option value="CUSTOMER">Customer</option>
                <option value="ORGANIZER">Organizer</option>
              </select>
            </>
          )}

          <label>Email Address</label>

          <input
            name="email"
            type="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>

          <input
            name="password"
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            required
          />

          {message && (
            <div className="auth-message">
              {message}
            </div>
          )}

          <button
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Login"}
          </button>
        </form>

        <div className="auth-switch">
          {isRegister
            ? "Already have an account?"
            : "New to EventSeat?"}

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setMessage("");
            }}
          >
            {isRegister ? "Login" : "Register"}
          </button>
        </div>
      </div>
    </div>
  );
}
