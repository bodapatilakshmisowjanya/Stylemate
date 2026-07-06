import React, { useState  } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const { signup, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    gender_preference: "Women",
  });
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const result = await signup(form);
    if (result.ok) navigate("/");
    else setError(result.message);
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">Personalized shopping</span>
        <h1>Create account</h1>
        <p>Your views, wishlist and cart actions will power AI recommendations.</p>

        {error && <div className="error-banner">{error}</div>}

        <label>Name
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </label>
        <label>Email
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </label>
        <label>Password
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </label>
        <label>Style preference
          <select value={form.gender_preference} onChange={(e) => setForm({ ...form, gender_preference: e.target.value })}>
            <option>Women</option>
            <option>Men</option>
            <option>All</option>
          </select>
        </label>

        <button className="primary full" disabled={loading}>{loading ? "Creating..." : "Create account"}</button>
        <small>Already have an account? <Link to="/login">Login</Link></small>
      </form>
    </div>
  );
}