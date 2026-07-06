import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import RecommendationRail from "../components/RecommendationRail";
import AiSignalPanel from "../components/AiSignalPanel";
import AiExplainCard from "../components/AiExplainCard";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { isLoggedIn, user } = useAuth();
  const [trending, setTrending] = useState([]);
  const [personalized, setPersonalized] = useState([]);
  const [newUser, setNewUser] = useState([]);
  const [heroProducts, setHeroProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const calls = [
          api.get("/recommendations/trending?limit=10"),
          api.get(`/recommendations/new-user?limit=8&gender=${user?.gender_preference || "All"}`),
          api.get("/products?sort=rating&max_price=10000")
        ];
        if (isLoggedIn) calls.push(api.get("/recommendations/personalized?limit=10"));
        const results = await Promise.all(calls);
        setTrending(results[0].data);
        setNewUser(results[1].data);
        setHeroProducts(results[2].data.slice(0, 4));
        if (isLoggedIn && results[3]) setPersonalized(results[3].data);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [isLoggedIn, user?.gender_preference]);

  const categories = [
    { name: "Topwear", copy: "Shirts, tees, jackets" },
    { name: "Dresses", copy: "Party and casual styles" },
    { name: "Ethnic Wear", copy: "Kurtas and festive picks" },
    { name: "Footwear", copy: "Sneakers, heels, sandals" },
    { name: "Accessories", copy: "Bags, watches, extras" },
    { name: "Sportswear", copy: "Activewear essentials" },
  ];

  return (
    <div>
      <section className="hero pro-hero">
        <div className="hero-content">
          <span className="eyebrow">Full-stack AI fashion platform</span>
          <h1>Myntra-style shopping with recommendations that learn from every click.</h1>
          <p>
            StyleMate AI is a professional e-commerce recommendation system using React,
            FastAPI, SQLite, content-based filtering, collaborative behavior and hybrid ranking.
          </p>
          <div className="hero-actions">
            <Link className="primary" to="/shop">Start Shopping</Link>
            <Link className="ghost" to="/analytics">View AI Engine</Link>
          </div>
          <div className="trust-row">
            <span>Login/session based</span>
            <span>Cart + Wishlist tracking</span>
            <span>Hybrid recommendations</span>
            <span>Explainable AI</span>
          </div>
        </div>

        <div className="hero-showcase">
          <AiSignalPanel userName={user?.name?.split(" ")?.[0] || "demo user"} />
          <div className="hero-product-stack">
            {heroProducts.map((p, index) => (
              <Link to={`/product/${p.id}`} className={`hero-product-tile tile-${index}`} key={p.id}>
                <img src={p.image} alt={p.title} />
                <div>
                  <strong>{p.brand}</strong>
                  <span>₹{Math.round(p.price)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="professional-strip">
        <div>
          <strong>6</strong>
          <span>Recommendation types</span>
        </div>
        <div>
          <strong>SQLite</strong>
          <span>Persistent user events</span>
        </div>
        <div>
          <strong>FastAPI</strong>
          <span>Production-style backend</span>
        </div>
        <div>
          <strong>React</strong>
          <span>Real e-commerce frontend</span>
        </div>
      </section>

      {isLoggedIn && (
        <RecommendationRail
          title={`Recommended for ${user?.name?.split(" ")?.[0] || "You"}`}
          subtitle="Personalized hybrid ranking from your views, wishlist, cart and purchase history."
          products={personalized}
          loading={loading}
          badge="Personalized"
        />
      )}

      <RecommendationRail
        title="Trending Now"
        subtitle="Ranked using views, wishlists, carts, purchases, ratings and discount signals."
        products={trending}
        loading={loading}
        badge="Behavior ranked"
      />

      <section className="category-showcase">
        <div className="section-head">
          <div>
            <span className="section-badge">Shop by intent</span>
            <h2>Fashion categories</h2>
            <p>Each click is stored as a user behavior signal for better recommendations.</p>
          </div>
        </div>
        <div className="category-card-grid">
          {categories.map(cat => (
            <Link key={cat.name} to={`/shop?category=${encodeURIComponent(cat.name)}`} className="category-card">
              <span>{cat.name}</span>
              <p>{cat.copy}</p>
            </Link>
          ))}
        </div>
      </section>

      <AiExplainCard
        title="How the AI layer works"
        points={[
          "Content-based model creates vectors from title, brand, category, color, gender and tags.",
          "Collaborative layer learns from user co-interactions like wishlist, cart, order and product views.",
          "Hybrid ranker combines similarity, behavior strength, popularity, discount and user preference."
        ]}
      />

      <RecommendationRail
        title="New Shopper Picks"
        subtitle="Cold-start recommendations for users with low or no behavior history."
        products={newUser}
        loading={loading}
        badge="Cold-start"
      />
    </div>
  );
}
