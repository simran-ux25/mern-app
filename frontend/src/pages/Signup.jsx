import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/auth.css";

// ✅ Ingress-safe base URL
const API_BASE = "/api";

export default function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    initialBalance: "",
  });

  const [validity, setValidity] = useState({
    name: null,
    email: null,
    password: null,
    confirmPassword: null,
    initialBalance: null,
  });

  const [tooltipMsg, setTooltipMsg] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Regex patterns
  const nameRegex = /^[A-Za-z\u00C0-\u017F' -]{2,50}$/;
  const emailRegex =
    /^[^\s@]+@(gmail\.com|yahoo\.com|outlook\.com|hotmail\.com)$/i;
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "name") {
      const valid = nameRegex.test(value);
      setValidity((prev) => ({ ...prev, name: valid }));
      setTooltipMsg(
        valid ? "" : "Name must be 2–50 letters (spaces allowed)"
      );
    }

    if (name === "email") {
      const valid = emailRegex.test(value);
      setValidity((prev) => ({ ...prev, email: valid }));
      setTooltipMsg(
        valid
          ? ""
          : "Email must be Gmail, Yahoo, Outlook, or Hotmail"
      );
    }

    if (name === "password") {
      const valid = passwordRegex.test(value);
      setValidity((prev) => ({ ...prev, password: valid }));
      setValidity((prev) => ({
        ...prev,
        confirmPassword:
          formData.confirmPassword.length > 0 &&
          formData.confirmPassword === value,
      }));
      setTooltipMsg(
        valid
          ? ""
          : "Password must be 8+ chars, upper, lower, number & special char"
      );
    }

    if (name === "confirmPassword") {
      const valid = value === formData.password;
      setValidity((prev) => ({ ...prev, confirmPassword: valid }));
      setTooltipMsg(valid ? "" : "Passwords do not match");
    }

    if (name === "initialBalance") {
      const num = Number(value);
      const valid = !Number.isNaN(num) && num >= 0;
      setValidity((prev) => ({ ...prev, initialBalance: valid }));
      setTooltipMsg(valid ? "" : "Balance must be ≥ 0");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!validity.initialBalance) {
      setError("Please enter a valid initial balance");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          initialBalance: Number(formData.initialBalance),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Signup failed");
        return;
      }

      const accId = data?.account?.account_id;

      setSuccess(
        accId
          ? `Signup successful 🎉 Your Account ID is ${accId}`
          : "Signup successful 🎉"
      );

      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        initialBalance: "",
      });

      setValidity({
        name: null,
        email: null,
        password: null,
        confirmPassword: null,
        initialBalance: null,
      });
    } catch (err) {
      console.error(err);
      setError("Server error, try again later");
    }
  };

  const renderInput = (field, type, placeholder) => (
    <div className="input-wrapper">
      <input
        type={type}
        name={field}
        placeholder={placeholder}
        value={formData[field]}
        onChange={handleChange}
        required
        {...(field === "initialBalance"
          ? { min: 0, step: "0.01", inputMode: "decimal" }
          : {})}
        className={
          validity[field] === null
            ? ""
            : validity[field]
            ? "valid-input"
            : "invalid-input"
        }
      />
      {validity[field] === false && (
        <span className="tooltip-container" data-tooltip={tooltipMsg}>
          ⚠️
        </span>
      )}
    </div>
  );

  return (
    <div className="auth-page">
      <div className="glass-card">
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Join Horizon Bank 🚀</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {renderInput("name", "text", "Full Name")}
          {renderInput("email", "email", "Email")}
          {renderInput("password", "password", "Password")}
          {renderInput("confirmPassword", "password", "Confirm Password")}
          {renderInput("initialBalance", "number", "Initial Balance (₹)")}
          <button type="submit" className="signup-btn">
            Sign Up
          </button>
        </form>

        {error && <p className="auth-error">{error}</p>}
        {success && <p className="auth-success">{success}</p>}

        <p className="auth-footer">
          Already have an account? <Link to="/">Log in</Link>
        </p>
      </div>
    </div>
  );
}
