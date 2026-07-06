import React, { useEffect, useState  } from "react";
import api from "../api/client";
import EmptyState from "../components/EmptyState";

export default function Orders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/orders").then(res => setOrders(res.data)).catch(() => setOrders([]));
  }, []);

  return (
    <div className="page-pad">
      <div className="shop-head">
        <div>
          <span className="eyebrow">Purchase history</span>
          <h1>Your Orders</h1>
        </div>
      </div>

      {orders.length === 0 ? (
        <EmptyState title="No orders yet" text="Place an order to create stronger collaborative recommendation signals." />
      ) : (
        <div className="orders-list">
          {orders.map(order => (
            <article className="order-card" key={order.id}>
              <div className="order-head">
                <div>
                  <strong>Order #{order.id}</strong>
                  <p>{new Date(order.created_at).toLocaleString()}</p>
                </div>
                <span>{order.status}</span>
              </div>
              <div className="order-items">
                {order.items.map(item => (
                  <div key={item.id} className="order-mini">
                    <img src={item.image} alt={item.title} />
                    <div>
                      <strong>{item.brand}</strong>
                      <p>{item.title}</p>
                      <small>{item.size} · Qty {item.quantity}</small>
                    </div>
                  </div>
                ))}
              </div>
              <h3>Total: ₹{Math.round(order.total)}</h3>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}