import React from "react";

export default function AiExplainCard({ title = "Why this is recommended", points = [] }) {
  const defaultPoints = [
    "Compared product metadata such as category, brand, color, gender and tags.",
    "Boosted items using views, wishlist, cart and purchase behavior.",
    "Balanced relevance with rating, discount and catalog diversity."
  ];

  return (
    <section className="ai-explain-card">
      <div className="ai-explain-icon">AI</div>
      <div>
        <span className="eyebrow">Explainable recommendation</span>
        <h2>{title}</h2>
        <ul>
          {(points.length ? points : defaultPoints).map(point => <li key={point}>{point}</li>)}
        </ul>
      </div>
    </section>
  );
}
