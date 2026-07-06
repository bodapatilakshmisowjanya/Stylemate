import React, { useEffect, useState } from "react";
import api from "../api/client";
import RecommendationRail from "../components/RecommendationRail";
import AiSignalPanel from "../components/AiSignalPanel";
import AiExplainCard from "../components/AiExplainCard";
import { useAuth } from "../context/AuthContext";

export default function AiPicks() {
  const { user } = useAuth();
  const [personalized, setPersonalized] = useState([]);
  const [trending, setTrending] = useState([]);
  const [newUser, setNewUser] = useState([]);
  const [cartRecs, setCartRecs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [p, t, n, c] = await Promise.all([
          api.get("/recommendations/personalized?limit=12"),
          api.get("/recommendations/trending?limit=8"),
          api.get(`/recommendations/new-user?limit=8&gender=${user?.gender_preference || "All"}`),
          api.get("/recommendations/cart?limit=8"),
        ]);
        setPersonalized(p.data);
        setTrending(t.data);
        setNewUser(n.data);
        setCartRecs(c.data);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user?.gender_preference]);

  return (
    <div className="page-pad ai-picks-page">
      <section className="ai-hero upgraded-ai-hero">
        <div>
          <span className="eyebrow">Personalized AI recommendation center</span>
          <h1>AI Picks for {user?.name || "you"}</h1>
          <p>
            This page proves the application is more than a frontend clone. It shows
            how user behavior becomes personalized fashion recommendations.
          </p>
          <div className="ai-flow">
            <span>View</span>
            <i />
            <span>Wishlist</span>
            <i />
            <span>Cart</span>
            <i />
            <span>Order</span>
            <i />
            <span>Hybrid Rank</span>
          </div>
        </div>
        <AiSignalPanel variant="compact" userName={user?.name?.split(" ")?.[0] || "you"} />
      </section>

      <AiExplainCard
        title="Recommendation strategy"
        points={[
          "Content-based score compares product metadata using TF-IDF and cosine similarity.",
          "Collaborative score uses shoppers who viewed, wishlisted, carted or purchased similar items.",
          "Hybrid score combines content, behavior, popularity, rating, discount and user preference."
        ]}
      />

      <RecommendationRail title="Recommended For You" subtitle="Hybrid recommendations from your real app behavior." products={personalized} loading={loading} badge="Hybrid" />
      <RecommendationRail title="Complete Your Bag" subtitle="Recommendations based on products currently in cart." products={cartRecs} loading={loading} badge="Cart-based" />
      <RecommendationRail title="Trending Now" subtitle="Popularity-driven recommendation layer." products={trending} loading={loading} badge="Trending" />
      <RecommendationRail title="Cold-start Picks" subtitle="Useful when the user is new or has low activity." products={newUser} loading={loading} badge="Cold-start" />
    </div>
  );
}
