import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/auth.css";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    account_id: "",
  });

  const [validity, setValidity] = useState({ email: null });
  const [tooltipMsg, setTooltipMsg] = useState("");
  const [error, setError] = useState("");

  const emailRegex =
    /^[^\s@]+@(gmail\.com|yahoo\.com|outlook\.com|hotmail\.com)$/i;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "email") {
      const valid = emailRegex.test(value);
      setValidity({ email: valid });
      setTooltipMsg(
        valid ? "" : "Email must be Gmail, Yahoo, Outlook, or Hotmail"
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://localhost:3000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          account_id: Number(formData.account_id),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      // ✅ success
      window.location.href = "/dashboard";

    } catch (err) {
      console.error("LOGIN FETCH ERROR:", err);
      setError("Backend unreachable. Is the server running?");
    }
  };

  return (
    <div className="auth-page">
      <div className="glass-card">
        <h1 className="auth-title">Welcome Back 👋</h1>
        <p className="auth-subtitle">Sign in to your account</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="input-wrapper">
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
              className={
                validity.email === null
                  ? ""
                  : validity.email
                  ? "valid-input"
                  : "invalid-input"
              }
            />
            {validity.email === false && (
              <span className="tooltip-container" data-tooltip={tooltipMsg}>
                ⚠️
              </span>
            )}
          </div>

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="account_id"
            placeholder="Account ID"
            value={formData.account_id}
            onChange={handleChange}
            required
          />

          <button type="submit" className="signup-btn">
            Sign In
          </button>
        </form>

        {error && <p className="auth-error">{error}</p>}

        <p className="auth-footer">
          Don’t have an account?{" "}
          <Link to="/signup" className="text-blue-600 font-semibold">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
