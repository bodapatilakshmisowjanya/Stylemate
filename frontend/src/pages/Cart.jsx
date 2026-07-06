import React, { useEffect, useMemo, useState  } from "react";
import api from "../api/client";
import RecommendationRail from "../components/RecommendationRail";
import EmptyState from "../components/EmptyState";

export default function Cart() {
  const [items, setItems] = useState([]);
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true);
    try {
      const [cart, cartRecs] = await Promise.all([
        api.get("/cart"),
        api.get("/recommendations/cart?limit=8"),
      ]);
      setItems(cart.data);
      setRecs(cartRecs.data);
    } catch (error) {
      setMessage(error.response?.data?.detail || "Could not load cart");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function remove(id) {
    try {
      await api.delete(`/cart/${id}`);
      window.dispatchEvent(new Event("stylemate-refresh-counts"));
      await load();
    } catch (error) {
      alert(error.response?.data?.detail || "Could not remove item");
    }
  }

  async function checkout() {
    try {
      const { data } = await api.post("/orders", { address: "Demo delivery address" });
      window.dispatchEvent(new Event("stylemate-refresh-counts"));
      setMessage(`Order placed successfully. Order ID: ${data.order_id}`);
      await load();
    } catch (error) {
      alert(error.response?.data?.detail || "Checkout failed");
    }
  }

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.line_total, 0), [items]);
  const savings = useMemo(() => items.reduce((sum, item) => sum + ((item.mrp - item.price) * item.quantity), 0), [items]);

  if (loading) return <div className="page-pad"><div className="skeleton-card wide" /></div>;

  return (
    <div className="page-pad">
      <div className="shop-head">
        <div>
          <span className="eyebrow">Shopping Bag</span>
          <h1>Your Bag</h1>
        </div>
      </div>

      {message && <div className="success-banner">{message}</div>}

      {items.length === 0 ? (
        <EmptyState title="Your bag is empty" text="Add products to bag and AI will recommend matching items." />
      ) : (
        <div className="cart-layout">
          <section className="cart-items">
            {items.map(item => (
              <article className="cart-item" key={item.cart_item_id}>
                <img src={item.image} alt={item.title} />
                <div>
                  <strong>{item.brand}</strong>
                  <h3>{item.title}</h3>
                  <p>{item.size} · Qty {item.quantity}</p>
                  <div className="price-row">
                    <strong>₹{Math.round(item.price)}</strong>
                    <span>₹{Math.round(item.mrp)}</span>
                  </div>
                </div>
                <button className="outline" onClick={() => remove(item.cart_item_id)}>Remove</button>
              </article>
            ))}
          </section>

          <aside className="price-card">
            <h3>Price Details</h3>
            <div><span>Total MRP</span><strong>₹{Math.round(subtotal + savings)}</strong></div>
            <div><span>Discount</span><strong className="green">-₹{Math.round(savings)}</strong></div>
            <div><span>Delivery</span><strong className="green">Free</strong></div>
            <hr />
            <div><span>Total Amount</span><strong>₹{Math.round(subtotal)}</strong></div>
            <button className="primary full" onClick={checkout}>Place Order</button>
          </aside>
        </div>
      )}

      <RecommendationRail title="Complete Your Bag" subtitle="Cart-based hybrid recommendations." products={recs} />
    </div>
  );
}