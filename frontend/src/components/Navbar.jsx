import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const [counts, setCounts] = useState({ cart: 0, wishlist: 0 });
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  async function refreshCounts() {
    if (!isLoggedIn) {
      setCounts({ cart: 0, wishlist: 0 });
      return;
    }
    try {
      const [cart, wish] = await Promise.all([
        api.get("/cart/count"),
        api.get("/wishlist/count")
      ]);
      setCounts({ cart: cart.data.count, wishlist: wish.data.count });
    } catch {
      setCounts({ cart: 0, wishlist: 0 });
    }
  }

  useEffect(() => {
    refreshCounts();
    window.addEventListener("stylemate-refresh-counts", refreshCounts);
    return () => window.removeEventListener("stylemate-refresh-counts", refreshCounts);
  }, [isLoggedIn]);

  function submitSearch(e) {
    e.preventDefault();
    const q = search.trim();
    if (q) navigate(`/shop?search=${encodeURIComponent(q)}`);
  }

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar upgraded-nav">
      <Link to="/" className="brand">
        <span className="brand-mark">S</span>
        <div>
          <strong>StyleMate</strong>
          <small>AI Fashion Commerce</small>
        </div>
      </Link>

      <nav className="nav-links">
        <NavLink to="/shop">Shop</NavLink>
        <NavLink to="/ai-picks">AI Picks</NavLink>
        <NavLink to="/analytics">AI Engine</NavLink>
        {isLoggedIn && <NavLink to="/orders">Orders</NavLink>}
      </nav>

      <form className="nav-search" onSubmit={submitSearch}>
        <span>⌕</span>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search shirts, dresses, sneakers..."
        />
      </form>

      <div className="nav-actions">
        <Link className="icon-link" to="/wishlist">♡ <span>{counts.wishlist}</span></Link>
        <Link className="icon-link bag-link" to="/cart">Bag <span>{counts.cart}</span></Link>
        {isLoggedIn ? (
          <div className="profile-pill">
            <span>{user?.name?.split(" ")?.[0] || "User"}</span>
            <button onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <Link className="primary small" to="/login">Login</Link>
        )}
      </div>
    </header>
  );
}
