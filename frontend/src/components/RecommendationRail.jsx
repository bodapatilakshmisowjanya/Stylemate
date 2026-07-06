import React from "react";
import ProductCard from "./ProductCard";

export default function RecommendationRail({ title, subtitle, products = [], loading = false, badge = "AI ranked" }) {
  if (loading) {
    return (
      <section className="rail-section">
        <div className="section-head elevated-head">
          <div>
            <span className="section-badge">{badge}</span>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
        </div>
        <div className="product-rail">
          {Array.from({ length: 4 }).map((_, i) => <div className="skeleton-card" key={i} />)}
        </div>
      </section>
    );
  }

  if (!products.length) return null;

  return (
    <section className="rail-section">
      <div className="section-head elevated-head">
        <div>
          <span className="section-badge">{badge}</span>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <small className="rail-count">{products.length} products</small>
      </div>
      <div className="product-rail">
        {products.map((product) => <ProductCard product={product} key={product.id} compact />)}
      </div>
    </section>
  );
}
