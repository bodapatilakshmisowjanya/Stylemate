import React from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function ProductCard({ product, compact = false }) {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const sizes = product.sizes ? String(product.sizes).split(",") : ["M"];
  const score = product.score ? Math.min(98, Math.max(61, Math.round(Number(product.score) * 100))) : Math.round(84 + (product.rating || 4) * 2);

  async function addToBag(e) {
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    try {
      await api.post("/cart", {
        product_id: product.id,
        size: sizes[1] || sizes[0] || "M",
        quantity: 1,
      });
      window.dispatchEvent(new Event("stylemate-refresh-counts"));
      navigate("/cart");
    } catch (error) {
      alert(error.response?.data?.detail || "Could not add to bag");
    }
  }

  async function addToWishlist(e) {
    e.stopPropagation();
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    try {
      await api.post("/wishlist", { product_id: product.id });
      window.dispatchEvent(new Event("stylemate-refresh-counts"));
      navigate("/wishlist");
    } catch (error) {
      alert(error.response?.data?.detail || "Could not add to wishlist");
    }
  }

  return (
    <article className={`product-card premium-card ${compact ? "compact" : ""}`} onClick={() => navigate(`/product/${product.id}`)}>
      <div className="product-image-wrap">
        <img src={product.image} alt={product.title} loading="lazy" />
        <button className="wish-floating" onClick={addToWishlist} aria-label="Add to wishlist">♡</button>
        <span className="discount-badge">{product.discount}% OFF</span>
        <span className="ai-match-badge">AI {score}% match</span>
      </div>

      <div className="product-info">
        <div className="brand-row">
          <strong>{product.brand}</strong>
          <span className="rating">★ {product.rating}</span>
        </div>
        <p>{product.title}</p>
        <div className="meta-row">
          <span>{product.gender}</span>
          <span>{product.category}</span>
          <span>{product.color}</span>
        </div>
        <div className="price-row">
          <strong>₹{Math.round(product.price)}</strong>
          <span>₹{Math.round(product.mrp)}</span>
        </div>
        {product.reason && <div className="reason-chip">Why: {product.reason}</div>}
      </div>

      <div className="card-actions">
        <button onClick={addToBag}>Add to Bag</button>
        <button className="secondary" onClick={addToWishlist}>Wishlist</button>
      </div>
    </article>
  );
}
