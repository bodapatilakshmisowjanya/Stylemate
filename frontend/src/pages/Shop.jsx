import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/client";
import ProductCard from "../components/ProductCard";
import AiExplainCard from "../components/AiExplainCard";

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [aiSearch, setAiSearch] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    search: params.get("search") || "",
    gender: params.get("gender") || "All",
    category: params.get("category") || "All",
    max_price: params.get("max_price") || 10000,
    sort: "recommended",
  });

  const queryString = useMemo(() => {
    const q = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => q.set(k, v));
    q.set("min_price", 0);
    return q.toString();
  }, [filters]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const { data } = await api.get(`/products?${queryString}`);
        setProducts(data);
        if (filters.search.trim()) {
          const rec = await api.get(`/recommendations/search?q=${encodeURIComponent(filters.search)}&limit=6`).catch(() => ({ data: [] }));
          setAiSearch(rec.data);
        } else {
          setAiSearch([]);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
    setParams(filters, { replace: true });
  }, [queryString]);

  function update(key, value) {
    setFilters(prev => ({ ...prev, [key]: value }));
  }

  function quickSearch(term) {
    setFilters(prev => ({ ...prev, search: term }));
  }

  return (
    <div className="shop-page">
      <section className="catalog-hero">
        <div>
          <span className="eyebrow">AI catalog discovery</span>
          <h1>Shop the catalog with search, filters and AI ranking.</h1>
          <p>
            Product views, searches, wishlist and cart actions are stored in the backend
            and become signals for personalized recommendations.
          </p>
          <div className="quick-chips">
            {["white shirt", "sneakers", "kurta", "dress", "watch"].map(term => (
              <button key={term} onClick={() => quickSearch(term)}>{term}</button>
            ))}
          </div>
        </div>
        <div className="catalog-stat">
          <strong>{products.length}</strong>
          <span>products matched</span>
          <small>Sort: {filters.sort.replace("_", " ")}</small>
        </div>
      </section>

      <div className="shop-layout">
        <aside className="filters">
          <h3>Smart Filters</h3>
          <label>
            Search
            <input value={filters.search} onChange={(e) => update("search", e.target.value)} placeholder="shirt, kurta, sneakers..." />
          </label>

          <label>
            Gender
            <select value={filters.gender} onChange={(e) => update("gender", e.target.value)}>
              <option>All</option>
              <option>Women</option>
              <option>Men</option>
              <option>Kids</option>
            </select>
          </label>

          <label>
            Category
            <select value={filters.category} onChange={(e) => update("category", e.target.value)}>
              <option>All</option>
              <option>Topwear</option>
              <option>Bottomwear</option>
              <option>Dresses</option>
              <option>Ethnic Wear</option>
              <option>Footwear</option>
              <option>Accessories</option>
              <option>Sportswear</option>
              <option>Co-ords</option>
            </select>
          </label>

          <label>
            Max Price: ₹{filters.max_price}
            <input type="range" min="500" max="10000" step="500" value={filters.max_price} onChange={(e) => update("max_price", e.target.value)} />
          </label>

          <label>
            Sort
            <select value={filters.sort} onChange={(e) => update("sort", e.target.value)}>
              <option value="recommended">Recommended</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="discount">Best Discount</option>
            </select>
          </label>

          <div className="filter-note">
            <strong>AI signal</strong>
            <p>Logged-in search events are saved and used in AI Picks.</p>
          </div>
        </aside>

        <section className="shop-main">
          {aiSearch.length > 0 && (
            <div className="ai-search-box upgraded">
              <h3>AI Search Matches</h3>
              <p>Semantic recommendations from your search text, not just exact keyword matches.</p>
              <div className="mini-grid">
                {aiSearch.map(p => <ProductCard key={p.id} product={p} compact />)}
              </div>
            </div>
          )}

          <div className="shop-head">
            <div>
              <span className="eyebrow">Fashion catalog</span>
              <h1>Products</h1>
            </div>
            <p>{products.length} items found</p>
          </div>

          {loading ? (
            <div className="product-grid">{Array.from({ length: 8 }).map((_, i) => <div className="skeleton-card" key={i} />)}</div>
          ) : (
            <div className="product-grid">
              {products.map(product => <ProductCard key={product.id} product={product} />)}
            </div>
          )}
        </section>
      </div>

      <AiExplainCard
        title="What happens when a user shops here?"
        points={[
          "Search text becomes a weak behavior signal.",
          "Product views become content preference signals.",
          "Wishlist, cart and order events receive higher weights for personalized ranking."
        ]}
      />
    </div>
  );
}
