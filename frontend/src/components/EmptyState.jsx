import React from "react";
import { Link } from "react-router-dom";

export default function EmptyState({ title, text, action = "Continue shopping", to = "/shop" }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">🛍️</div>
      <h2>{title}</h2>
      <p>{text}</p>
      <Link className="primary" to={to}>{action}</Link>
    </div>
  );
}