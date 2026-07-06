import React from "react";

export default function AiSignalPanel({ variant = "home", userName = "shopper" }) {
  const signals = [
    { label: "Product similarity", value: 92 },
    { label: "User behavior", value: 78 },
    { label: "Popularity boost", value: 64 },
    { label: "Preference match", value: 86 },
  ];

  return (
    <aside className={`ai-signal-panel ${variant}`}>
      <div className="signal-header">
        <span className="pulse-dot" />
        <div>
          <small>Live AI ranking</small>
          <h3>Style profile for {userName}</h3>
        </div>
      </div>
      <p>
        Recommendations are generated from product metadata, user events, cart/wishlist
        actions, order co-occurrence, popularity and cold-start preferences.
      </p>
      <div className="signal-list">
        {signals.map(signal => (
          <div className="signal-item" key={signal.label}>
            <div>
              <span>{signal.label}</span>
              <strong>{signal.value}%</strong>
            </div>
            <i><b style={{ width: `${signal.value}%` }} /></i>
          </div>
        ))}
      </div>
      <div className="model-pills">
        <span>TF-IDF</span>
        <span>Cosine Similarity</span>
        <span>Collaborative Signals</span>
        <span>Hybrid Score</span>
      </div>
    </aside>
  );
}
