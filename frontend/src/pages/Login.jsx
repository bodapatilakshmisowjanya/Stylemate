import React, { useState  } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "demo@stylemate.ai", password: "demo123" });
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const result = await login(form.email, form.password);
    if (result.ok) navigate("/");
    else setError(result.message);
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">Welcome back</span>
        <h1>Login to StyleMate AI</h1>
        <p>Use the demo account to see personalized recommendations immediately.</p>

        {error && <div className="error-banner">{error}</div>}

        <label>Email
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label>Password
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>

        <button className="primary full" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
        <small>New user? <Link to="/signup">Create account</Link></small>

        <div className="demo-box">
          <strong>Demo login</strong>
          <p>demo@stylemate.ai / demo123</p>
        </div>
      </form>
    </div>
  );
}