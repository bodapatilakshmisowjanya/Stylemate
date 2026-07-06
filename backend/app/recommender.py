from collections import Counter, defaultdict
from typing import List, Optional
import pandas as pd
from sqlalchemy.orm import Session
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from .models import Product, UserEvent, OrderItem, Order, WishlistItem, CartItem, User

EVENT_WEIGHTS = {
    "view": 1.0,
    "search": 0.5,
    "wishlist": 3.0,
    "cart": 4.0,
    "purchase": 6.0,
}

def _product_to_dict(p: Product, reason: str, score: float = 0.0):
    return {
        "id": p.id,
        "title": p.title,
        "brand": p.brand,
        "gender": p.gender,
        "category": p.category,
        "subcategory": p.subcategory,
        "color": p.color,
        "price": p.price,
        "mrp": p.mrp,
        "discount": p.discount,
        "rating": p.rating,
        "image": p.image,
        "tags": p.tags,
        "stock": p.stock,
        "sizes": p.sizes,
        "reason": reason,
        "score": round(float(score), 4),
    }

def _all_products(db: Session) -> List[Product]:
    return db.query(Product).all()

def _content_frame(products: List[Product]):
    rows = []
    for p in products:
        text = " ".join([
            p.title or "", p.brand or "", p.gender or "", p.category or "",
            p.subcategory or "", p.color or "", p.tags or ""
        ]).lower()
        rows.append({"id": p.id, "text": text})
    return pd.DataFrame(rows)

def similar_products(db: Session, product_id: int, limit: int = 8):
    products = _all_products(db)
    if not products:
        return []

    product_map = {p.id: p for p in products}
    if product_id not in product_map:
        return trending_products(db, limit)

    df = _content_frame(products)
    vectorizer = TfidfVectorizer(stop_words="english")
    matrix = vectorizer.fit_transform(df["text"])
    index = df.index[df["id"] == product_id][0]
    sims = cosine_similarity(matrix[index], matrix).flatten()

    scored = []
    source = product_map[product_id]
    for idx, score in enumerate(sims):
        pid = int(df.iloc[idx]["id"])
        if pid == product_id:
            continue
        p = product_map[pid]
        # Soft boosts for fashion ecommerce usefulness.
        boost = 0
        if p.gender == source.gender or p.gender == "Unisex":
            boost += 0.08
        if p.category == source.category:
            boost += 0.15
        if p.color == source.color:
            boost += 0.05
        final = float(score) + boost
        scored.append((final, p))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [_product_to_dict(p, f"Similar {p.subcategory.lower()} based on {source.category}, {source.color}, and style tags", s) for s, p in scored[:limit]]

def trending_products(db: Session, limit: int = 8, gender: Optional[str] = None):
    products = db.query(Product).all()
    events = db.query(UserEvent).all()
    counts = Counter()
    for e in events:
        counts[e.product_id] += EVENT_WEIGHTS.get(e.event_type, 1.0)

    ranked = []
    for p in products:
        if gender and gender != "All" and p.gender not in [gender, "Unisex"]:
            continue
        score = counts[p.id] + (p.rating * 2) + (p.discount / 10)
        ranked.append((score, p))
    ranked.sort(key=lambda x: x[0], reverse=True)
    return [_product_to_dict(p, "Trending from views, carts, wishlists, purchases, rating and discount signals", s) for s, p in ranked[:limit]]

def customers_also_bought(db: Session, product_id: int, limit: int = 8):
    # Orders that contain the selected product.
    order_ids = [row.order_id for row in db.query(OrderItem).filter(OrderItem.product_id == product_id).all()]
    counts = Counter()
    if order_ids:
        for item in db.query(OrderItem).filter(OrderItem.order_id.in_(order_ids)).all():
            if item.product_id != product_id:
                counts[item.product_id] += 1

    # Fallback to users who interacted with this product.
    user_ids = [e.user_id for e in db.query(UserEvent).filter(UserEvent.product_id == product_id).all() if e.user_id]
    if user_ids:
        for e in db.query(UserEvent).filter(UserEvent.user_id.in_(user_ids)).all():
            if e.product_id != product_id:
                counts[e.product_id] += EVENT_WEIGHTS.get(e.event_type, 1.0) * 0.4

    if not counts:
        return similar_products(db, product_id, limit)

    products = {p.id: p for p in db.query(Product).filter(Product.id.in_(list(counts.keys()))).all()}
    ranked = sorted([(score, products[pid]) for pid, score in counts.items() if pid in products], key=lambda x: x[0], reverse=True)
    return [_product_to_dict(p, "Customers with similar purchase behavior also interacted with this", s) for s, p in ranked[:limit]]

def complete_the_look(db: Session, product_id: int, limit: int = 8):
    source = db.query(Product).filter(Product.id == product_id).first()
    if not source:
        return trending_products(db, limit)

    look_map = {
        "Shirts": ["Jeans", "Trousers", "Sneakers", "Watches", "Belts"],
        "T-Shirts": ["Jeans", "Sneakers", "Backpacks", "Sunglasses"],
        "Hoodies": ["Jeans", "Sneakers", "Backpacks"],
        "Jackets": ["T-Shirts", "Jeans", "Sneakers", "Watches"],
        "Jeans": ["Shirts", "T-Shirts", "Sneakers", "Belts"],
        "Trousers": ["Shirts", "Formal Shoes", "Belts", "Watches"],
        "Dresses": ["Flats", "Bags", "Jewellery", "Sunglasses"],
        "Party Dresses": ["Bags", "Jewellery", "Flats"],
        "Casual Dresses": ["Bags", "Flats", "Sunglasses"],
        "Kurta Sets": ["Palazzos", "Flats", "Jewellery", "Bags"],
        "Palazzos": ["Kurta Sets", "Flats", "Jewellery"],
        "Tops": ["Jeans", "Skirts", "Bags", "Sneakers"],
        "Skirts": ["Tops", "Flats", "Bags"],
        "Leggings": ["T-Shirts", "Sports Shoes", "Backpacks"],
        "Sports Shoes": ["T-Shirts", "Leggings", "Backpacks"],
        "Sneakers": ["Jeans", "T-Shirts", "Shirts"],
        "Bags": ["Dresses", "Tops", "Kurta Sets"],
        "Jewellery": ["Dresses", "Kurta Sets", "Party Dresses"],
    }
    target_subcats = look_map.get(source.subcategory, [])
    candidates = db.query(Product).all()
    ranked = []
    for p in candidates:
        if p.id == source.id:
            continue
        score = 0
        if p.subcategory in target_subcats:
            score += 5
        if p.gender == source.gender or p.gender == "Unisex" or source.gender == "Unisex":
            score += 1.5
        if p.category != source.category:
            score += 1.2
        score += p.rating * 0.3
        score += p.discount * 0.02
        if score > 1.5:
            ranked.append((score, p))
    ranked.sort(key=lambda x: x[0], reverse=True)
    return [_product_to_dict(p, f"Complete the look with {p.subcategory.lower()} that pairs with {source.subcategory.lower()}", s) for s, p in ranked[:limit]]

def personalized_recommendations(db: Session, user_id: int, limit: int = 12):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return trending_products(db, limit)

    events = db.query(UserEvent).filter(UserEvent.user_id == user_id).all()
    cart_ids = [c.product_id for c in db.query(CartItem).filter(CartItem.user_id == user_id).all()]
    wish_ids = [w.product_id for w in db.query(WishlistItem).filter(WishlistItem.user_id == user_id).all()]
    purchased_ids = [
        oi.product_id
        for oi in db.query(OrderItem)
        .join(Order, Order.id == OrderItem.order_id)
        .filter(Order.user_id == user_id)
        .all()
    ]

    interacted = set([e.product_id for e in events] + cart_ids + wish_ids + purchased_ids)
    if not interacted:
        return trending_products(db, limit, gender=user.gender_preference)

    # Build profile from interacted products.
    products = db.query(Product).all()
    product_map = {p.id: p for p in products}
    profile_terms = []
    for e in events:
        p = product_map.get(e.product_id)
        if p:
            times = max(1, int(EVENT_WEIGHTS.get(e.event_type, 1.0)))
            profile_terms.extend([f"{p.title} {p.brand} {p.gender} {p.category} {p.subcategory} {p.color} {p.tags}".lower()] * times)
    for pid in cart_ids + wish_ids + purchased_ids:
        p = product_map.get(pid)
        if p:
            profile_terms.extend([f"{p.title} {p.brand} {p.gender} {p.category} {p.subcategory} {p.color} {p.tags}".lower()] * 4)

    user_profile = " ".join(profile_terms)

    df = _content_frame(products)
    vectorizer = TfidfVectorizer(stop_words="english")
    matrix = vectorizer.fit_transform([user_profile] + df["text"].tolist())
    sims = cosine_similarity(matrix[0], matrix[1:]).flatten()

    # Collaborative score: other users who interacted with same products.
    similar_users = Counter()
    for e in db.query(UserEvent).filter(UserEvent.product_id.in_(list(interacted))).all():
        if e.user_id and e.user_id != user_id:
            similar_users[e.user_id] += EVENT_WEIGHTS.get(e.event_type, 1.0)

    collaborative = Counter()
    for other_user, user_score in similar_users.items():
        for e in db.query(UserEvent).filter(UserEvent.user_id == other_user).all():
            if e.product_id not in interacted:
                collaborative[e.product_id] += user_score * EVENT_WEIGHTS.get(e.event_type, 1.0) * 0.1

    ranked = []
    for idx, row in df.iterrows():
        pid = int(row["id"])
        if pid in interacted:
            continue
        p = product_map[pid]
        content_score = float(sims[idx])
        collab_score = collaborative[pid]
        pref_boost = 0.2 if user.gender_preference == "All" or p.gender in [user.gender_preference, "Unisex"] else 0
        final = (content_score * 4.0) + collab_score + pref_boost + (p.rating * 0.1) + (p.discount * 0.01)
        ranked.append((final, p))
    ranked.sort(key=lambda x: x[0], reverse=True)
    return [_product_to_dict(p, "Hybrid AI pick using your views, wishlist, cart, orders, and similar shoppers", s) for s, p in ranked[:limit]]

def cart_recommendations(db: Session, user_id: int, limit: int = 8):
    cart = db.query(CartItem).filter(CartItem.user_id == user_id).all()
    if not cart:
        return personalized_recommendations(db, user_id, limit)
    scores = {}
    reasons = {}
    for item in cart:
        for rec in complete_the_look(db, item.product_id, limit=8):
            if rec["id"] in [c.product_id for c in cart]:
                continue
            scores[rec["id"]] = max(scores.get(rec["id"], 0), rec["score"])
            reasons[rec["id"]] = "Complete your bag with items that match your selected products"
        for rec in customers_also_bought(db, item.product_id, limit=8):
            if rec["id"] in [c.product_id for c in cart]:
                continue
            scores[rec["id"]] = max(scores.get(rec["id"], 0), rec["score"] + 1)
            reasons[rec["id"]] = "Frequently bought with items in your bag"

    products = {p.id: p for p in db.query(Product).filter(Product.id.in_(list(scores.keys()))).all()}
    ranked = sorted([(score, products[pid], reasons.get(pid, "Recommended for your bag")) for pid, score in scores.items() if pid in products], key=lambda x: x[0], reverse=True)
    return [_product_to_dict(p, reason, score) for score, p, reason in ranked[:limit]]

def new_user_recommendations(db: Session, gender_preference: str = "All", budget: Optional[float] = None, limit: int = 8):
    query = db.query(Product)
    if gender_preference and gender_preference != "All":
        products = [p for p in query.all() if p.gender in [gender_preference, "Unisex"]]
    else:
        products = query.all()

    if budget:
        products = [p for p in products if p.price <= budget]

    ranked = sorted(products, key=lambda p: (p.rating * 2 + p.discount * 0.05 + p.stock * 0.01), reverse=True)
    return [_product_to_dict(p, "Cold-start pick based on rating, discount, stock and preference", p.rating * 2 + p.discount * 0.05) for p in ranked[:limit]]

def search_recommendations(db: Session, query: str, limit: int = 8):
    products = db.query(Product).all()
    query = (query or "").lower().strip()
    if not query:
        return trending_products(db, limit)
    ranked = []
    for p in products:
        text = f"{p.title} {p.brand} {p.gender} {p.category} {p.subcategory} {p.color} {p.tags}".lower()
        score = sum(1 for token in query.split() if token in text)
        score += p.rating * 0.1 + p.discount * 0.01
        if score > 0.5:
            ranked.append((score, p))
    ranked.sort(key=lambda x: x[0], reverse=True)
    return [_product_to_dict(p, f"Matches your search for '{query}'", s) for s, p in ranked[:limit]]