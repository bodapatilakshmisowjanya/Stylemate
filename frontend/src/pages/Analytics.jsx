import React, { useEffect, useState } from "react";
import api from "../api/client";

export default function Analytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/analytics/overview").then(res => setData(res.data));
  }, []);

  if (!data) return <div className="page-pad"><div className="skeleton-card wide" /></div>;

  const eventEntries = Object.entries(data.events_by_type || {});
  const catEntries = Object.entries(data.top_categories || {});
  const topProducts = data.top_products || [];

  return (
    <div className="page-pad analytics-page">
      <section className="ai-hero analytics-hero">
        <div>
          <span className="eyebrow">AI developer dashboard</span>
          <h1>Recommendation Engine Overview</h1>
          <p>
            A portfolio-ready dashboard explaining model signals, backend events,
            database tables and recommendation strategies.
          </p>
        </div>
        <div className="model-card professional-model-card">
          <h3>Hybrid Scoring</h3>
          <div><span>Content similarity</span><strong>40%</strong></div>
          <div><span>Behavior signals</span><strong>35%</strong></div>
          <div><span>Popularity/rating</span><strong>15%</strong></div>
          <div><span>Preference boost</span><strong>10%</strong></div>
        </div>
      </section>

      <div className="metric-grid pro-metric-grid">
        <div className="metric"><span>Products</span><strong>{data.total_products}</strong></div>
        <div className="metric"><span>Users</span><strong>{data.total_users}</strong></div>
        <div className="metric"><span>Events</span><strong>{data.total_events}</strong></div>
        <div className="metric"><span>Orders</span><strong>{data.total_orders}</strong></div>
      </div>

      <div className="analytics-grid">
        <section className="analytics-card">
          <h2>User Behavior Events</h2>
          <p>Every view, wishlist, cart, purchase and search event is stored in SQLite.</p>
          {eventEntries.map(([name, value]) => (
            <div className="bar-row" key={name}>
              <span>{name}</span>
              <div><i style={{ width: `${Math.min(100, value * 4)}%` }} /></div>
              <strong>{value}</strong>
            </div>
          ))}
        </section>

        <section className="analytics-card">
          <h2>Catalog Distribution</h2>
          <p>Used for cold-start and category diversity in recommendations.</p>
          {catEntries.map(([name, value]) => (
            <div className="bar-row" key={name}>
              <span>{name}</span>
              <div><i style={{ width: `${Math.min(100, value * 12)}%` }} /></div>
              <strong>{value}</strong>
            </div>
          ))}
        </section>
      </div>

      <section className="analytics-card top-products-card">
        <h2>Top Products by Behavior Score</h2>
        <p>Shows which products are strongest in the event graph and popularity layer.</p>
        <div className="top-products-list">
          {topProducts.map(product => (
            <div key={product.id} className="top-product-row">
              <img src={product.image} alt={product.title} />
              <div>
                <strong>{product.brand}</strong>
                <span>{product.title}</span>
              </div>
              <em>{product.score}</em>
            </div>
          ))}
        </div>
      </section>

      <section className="model-doc upgraded-model-doc">
        <h2>Recommendation Methods Implemented</h2>
        <div className="method-grid">
          <div>
            <h3>Content-based</h3>
            <p>{data.model.content_based}</p>
          </div>
          <div>
            <h3>Collaborative</h3>
            <p>{data.model.collaborative}</p>
          </div>
          <div>
            <h3>Hybrid</h3>
            <p>{data.model.hybrid}</p>
          </div>
        </div>

        <div className="pipeline">
          {(data.pipeline || ["Collect events", "Build product/user signals", "Score candidates", "Return ranked products"]).map(step => (
            <span key={step}>{step}</span>
          ))}
        </div>
      </section>
    </div>
  );
}
