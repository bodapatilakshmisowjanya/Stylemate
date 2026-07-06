import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/client";
import RecommendationRail from "../components/RecommendationRail";
import AiExplainCard from "../components/AiExplainCard";
import { useAuth } from "../context/AuthContext";

export default function ProductDetail() {
  const { id } = useParams();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [size, setSize] = useState("M");
  const [similar, setSimilar] = useState([]);
  const [alsoBought, setAlsoBought] = useState([]);
  const [completeLook, setCompleteLook] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const productRes = await api.get(`/products/public/${id}`);
        setProduct(productRes.data);
        setSize(String(productRes.data.sizes || "S,M,L,XL").split(",")?.[1] || "M");

        if (isLoggedIn) {
          api.post("/events", { product_id: Number(id), event_type: "view" }).catch(() => {});
        }

        const [sim, bought, look] = await Promise.all([
          api.get(`/recommendations/similar/${id}?limit=8`),
          api.get(`/recommendations/customers-also-bought/${id}?limit=8`),
          api.get(`/recommendations/complete-look/${id}?limit=8`),
        ]);
        setSimilar(sim.data);
        setAlsoBought(bought.data);
        setCompleteLook(look.data);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, isLoggedIn]);

  async function addToBag() {
    if (!isLoggedIn) return navigate("/login");
    try {
      await api.post("/cart", { product_id: product.id, size, quantity: 1 });
      window.dispatchEvent(new Event("stylemate-refresh-counts"));
      navigate("/cart");
    } catch (error) {
      alert(error.response?.data?.detail || "Could not add to bag");
    }
  }

  async function addToWishlist() {
    if (!isLoggedIn) return navigate("/login");
    try {
      await api.post("/wishlist", { product_id: product.id });
      window.dispatchEvent(new Event("stylemate-refresh-counts"));
      navigate("/wishlist");
    } catch (error) {
      alert(error.response?.data?.detail || "Could not add to wishlist");
    }
  }

  if (loading || !product) {
    return <div className="page-pad"><div className="detail-skeleton" /></div>;
  }

  const sizes = product.sizes ? String(product.sizes).split(",") : ["S", "M", "L", "XL"];
  const styleTags = String(product.tags || "").split(" ").slice(0, 8);

  return (
    <div className="page-pad">
      <section className="product-detail premium-detail">
        <div className="detail-image">
          <img src={product.image} alt={product.title} />
          <span>{product.discount}% OFF</span>
        </div>

        <div className="detail-info">
          <span className="eyebrow">{product.brand}</span>
          <h1>{product.title}</h1>
          <p className="muted">{product.gender} · {product.category} · {product.subcategory} · {product.color}</p>
          <div className="detail-rating">★ {product.rating} rating · AI style matched product</div>

          <div className="detail-price">
            <strong>₹{Math.round(product.price)}</strong>
            <span>MRP ₹{Math.round(product.mrp)}</span>
            <em>{product.discount}% OFF</em>
          </div>

          <div className="tag-cloud">
            {styleTags.map(tag => <span key={tag}>{tag}</span>)}
          </div>

          <div className="size-row">
            <h3>Select Size</h3>
            <div>
              {sizes.map(s => (
                <button key={s} className={size === s ? "selected" : ""} onClick={() => setSize(s)}>{s}</button>
              ))}
            </div>
          </div>

          <div className="detail-actions">
            <button className="primary large" onClick={addToBag}>Add to Bag</button>
            <button className="outline large" onClick={addToWishlist}>Wishlist</button>
          </div>

          <div className="product-ai-matrix">
            <div><strong>Content vector</strong><span>brand + category + color + tags</span></div>
            <div><strong>Behavior event</strong><span>view stored after login</span></div>
            <div><strong>Next sections</strong><span>similar + bought together + outfit</span></div>
          </div>
        </div>
      </section>

      <AiExplainCard
        title="Why these recommendations appear below"
        points={[
          "Similar Products use TF-IDF and cosine similarity from product metadata.",
          "Complete The Look recommends complementary fashion categories.",
          "Customers Also Bought uses order co-occurrence and shared user interactions."
        ]}
      />

      <RecommendationRail title="Similar Products" subtitle="Content-based recommendations using product metadata." products={similar} badge="Content-based" />
      <RecommendationRail title="Complete The Look" subtitle="Outfit-based pairings for fashion ecommerce." products={completeLook} badge="Outfit AI" />
      <RecommendationRail title="Customers Also Bought" subtitle="Collaborative behavior from order and event co-occurrence." products={alsoBought} badge="Collaborative" />
    </div>
  );
}
