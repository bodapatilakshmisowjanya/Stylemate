import React, { useEffect, useState  } from "react";
import api from "../api/client";
import ProductCard from "../components/ProductCard";
import EmptyState from "../components/EmptyState";

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/wishlist");
      setItems(data);
    } catch (error) {
      setMessage(error.response?.data?.detail || "Could not load wishlist");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function remove(id) {
    try {
      await api.delete(`/wishlist/${id}`);
      window.dispatchEvent(new Event("stylemate-refresh-counts"));
      await load();
    } catch (error) {
      alert(error.response?.data?.detail || "Could not remove from wishlist");
    }
  }

  if (loading) return <div className="page-pad"><div className="product-grid">{Array.from({ length: 4 }).map((_, i) => <div className="skeleton-card" key={i} />)}</div></div>;

  return (
    <div className="page-pad">
      <div className="shop-head">
        <div>
          <span className="eyebrow">Saved styles</span>
          <h1>Your Wishlist</h1>
        </div>
        <p>{items.length} saved items</p>
      </div>
      {message && <div className="success-banner">{message}</div>}

      {items.length === 0 ? (
        <EmptyState title="No wishlist items" text="Save products you like and use them as recommendation signals." />
      ) : (
        <div className="product-grid">
          {items.map(product => (
            <div key={product.id} className="wishlist-wrap">
              <ProductCard product={product} />
              <button className="outline full" onClick={() => remove(product.wishlist_item_id)}>Remove from Wishlist</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}