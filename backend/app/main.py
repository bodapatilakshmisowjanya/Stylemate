from typing import Optional
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import or_
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import User, Product, UserEvent, CartItem, WishlistItem, Order, OrderItem
from .schemas import UserCreate, UserLogin, CartCreate, WishlistCreate, EventCreate, OrderCreate
from .auth import hash_password, verify_password, create_access_token, get_current_user
from .seed import seed_database, EVENT_WEIGHTS
from . import recommender

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="StyleMate AI API",
    description="AI-powered fashion ecommerce backend with content-based, collaborative and hybrid recommendations.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_seed():
    from .database import SessionLocal
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()

def product_dict(p: Product):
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
    }

def log_event(db: Session, user_id: Optional[int], product_id: int, event_type: str, query: Optional[str] = None):
    db.add(UserEvent(
        user_id=user_id,
        product_id=product_id,
        event_type=event_type,
        weight=EVENT_WEIGHTS.get(event_type, 1.0),
        query=query,
    ))
    db.commit()

@app.get("/")
def root():
    return {"message": "StyleMate AI backend is running", "docs": "/docs"}

@app.post("/auth/signup")
def signup(payload: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")
    user = User(
        name=payload.name,
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        gender_preference=payload.gender_preference,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer", "user": {"id": user.id, "name": user.name, "email": user.email, "gender_preference": user.gender_preference}}

@app.post("/auth/login")
def login(payload: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer", "user": {"id": user.id, "name": user.name, "email": user.email, "gender_preference": user.gender_preference}}

@app.get("/auth/me")
def me(current_user: User = Depends(get_current_user)):
    return {"id": current_user.id, "name": current_user.name, "email": current_user.email, "gender_preference": current_user.gender_preference}

@app.get("/products")
def list_products(
    search: str = "",
    gender: str = "All",
    category: str = "All",
    subcategory: str = "All",
    min_price: float = 0,
    max_price: float = 100000,
    sort: str = "recommended",
    db: Session = Depends(get_db),
):
    q = db.query(Product)
    if search:
        like = f"%{search.lower()}%"
        q = q.filter(or_(
            Product.title.ilike(like),
            Product.brand.ilike(like),
            Product.category.ilike(like),
            Product.subcategory.ilike(like),
            Product.color.ilike(like),
            Product.tags.ilike(like),
        ))
    if gender != "All":
        q = q.filter(Product.gender.in_([gender, "Unisex"]))
    if category != "All":
        q = q.filter(Product.category == category)
    if subcategory != "All":
        q = q.filter(Product.subcategory == subcategory)
    q = q.filter(Product.price >= min_price, Product.price <= max_price)
    products = q.all()

    if sort == "price_low":
        products.sort(key=lambda p: p.price)
    elif sort == "price_high":
        products.sort(key=lambda p: p.price, reverse=True)
    elif sort == "rating":
        products.sort(key=lambda p: p.rating, reverse=True)
    elif sort == "discount":
        products.sort(key=lambda p: p.discount, reverse=True)
    else:
        products.sort(key=lambda p: (p.rating, p.discount), reverse=True)

    return [product_dict(p) for p in products]

@app.get("/products/public/{product_id}")
def get_product_public(product_id: int, db: Session = Depends(get_db)):
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    return product_dict(p)

@app.get("/products/secure/{product_id}")
def get_product_secure(product_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    log_event(db, current_user.id, product_id, "view")
    return product_dict(p)

@app.post("/events")
def add_event(payload: EventCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    p = db.query(Product).filter(Product.id == payload.product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    log_event(db, current_user.id, payload.product_id, payload.event_type, payload.query)
    return {"message": "Event stored", "event_type": payload.event_type}

@app.get("/recommendations/trending")
def trending(limit: int = 10, gender: str = "All", db: Session = Depends(get_db)):
    return recommender.trending_products(db, limit=limit, gender=gender)

@app.get("/recommendations/new-user")
def new_user(limit: int = 10, gender: str = "All", budget: Optional[float] = None, db: Session = Depends(get_db)):
    return recommender.new_user_recommendations(db, gender_preference=gender, budget=budget, limit=limit)

@app.get("/recommendations/similar/{product_id}")
def similar(product_id: int, limit: int = 8, db: Session = Depends(get_db)):
    return recommender.similar_products(db, product_id, limit)

@app.get("/recommendations/customers-also-bought/{product_id}")
def also_bought(product_id: int, limit: int = 8, db: Session = Depends(get_db)):
    return recommender.customers_also_bought(db, product_id, limit)

@app.get("/recommendations/complete-look/{product_id}")
def complete_look(product_id: int, limit: int = 8, db: Session = Depends(get_db)):
    return recommender.complete_the_look(db, product_id, limit)

@app.get("/recommendations/personalized")
def personalized(limit: int = 12, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return recommender.personalized_recommendations(db, current_user.id, limit)

@app.get("/recommendations/cart")
def cart_recs(limit: int = 8, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return recommender.cart_recommendations(db, current_user.id, limit)

@app.get("/recommendations/search")
def search_recs(q: str, limit: int = 8, db: Session = Depends(get_db), current_user: Optional[User] = Depends(get_current_user)):
    recs = recommender.search_recommendations(db, q, limit)
    if current_user and recs:
        # Store a search event against top match for behavior signal.
        log_event(db, current_user.id, recs[0]["id"], "search", q)
    return recs

@app.get("/cart")
def get_cart(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    items = db.query(CartItem).filter(CartItem.user_id == current_user.id).all()
    result = []
    for item in items:
        p = db.query(Product).filter(Product.id == item.product_id).first()
        if p:
            data = product_dict(p)
            data.update({"cart_item_id": item.id, "quantity": item.quantity, "size": item.size, "line_total": item.quantity * p.price})
            result.append(data)
    return result

@app.post("/cart")
def add_to_cart(payload: CartCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    p = db.query(Product).filter(Product.id == payload.product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    existing = db.query(CartItem).filter(CartItem.user_id == current_user.id, CartItem.product_id == payload.product_id, CartItem.size == payload.size).first()
    if existing:
        existing.quantity += payload.quantity
    else:
        db.add(CartItem(user_id=current_user.id, product_id=payload.product_id, size=payload.size, quantity=payload.quantity))
    db.commit()
    log_event(db, current_user.id, payload.product_id, "cart")
    return {"message": "Added to bag", "product_id": payload.product_id}

@app.delete("/cart/{cart_item_id}")
def remove_cart(cart_item_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    item = db.query(CartItem).filter(CartItem.id == cart_item_id, CartItem.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    db.delete(item)
    db.commit()
    return {"message": "Removed from bag"}

@app.get("/cart/count")
def cart_count(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    items = db.query(CartItem).filter(CartItem.user_id == current_user.id).all()
    return {"count": sum(i.quantity for i in items)}

@app.get("/wishlist")
def get_wishlist(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    items = db.query(WishlistItem).filter(WishlistItem.user_id == current_user.id).all()
    result = []
    for item in items:
        p = db.query(Product).filter(Product.id == item.product_id).first()
        if p:
            data = product_dict(p)
            data.update({"wishlist_item_id": item.id})
            result.append(data)
    return result

@app.post("/wishlist")
def add_to_wishlist(payload: WishlistCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    p = db.query(Product).filter(Product.id == payload.product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    existing = db.query(WishlistItem).filter(WishlistItem.user_id == current_user.id, WishlistItem.product_id == payload.product_id).first()
    if not existing:
        db.add(WishlistItem(user_id=current_user.id, product_id=payload.product_id))
        db.commit()
    log_event(db, current_user.id, payload.product_id, "wishlist")
    return {"message": "Added to wishlist", "product_id": payload.product_id}

@app.delete("/wishlist/{wishlist_item_id}")
def remove_wishlist(wishlist_item_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    item = db.query(WishlistItem).filter(WishlistItem.id == wishlist_item_id, WishlistItem.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Wishlist item not found")
    db.delete(item)
    db.commit()
    return {"message": "Removed from wishlist"}

@app.get("/wishlist/count")
def wishlist_count(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return {"count": db.query(WishlistItem).filter(WishlistItem.user_id == current_user.id).count()}

@app.post("/orders")
def checkout(payload: OrderCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    cart = db.query(CartItem).filter(CartItem.user_id == current_user.id).all()
    if not cart:
        raise HTTPException(status_code=400, detail="Cart is empty")
    total = 0
    order = Order(user_id=current_user.id, total=0, status="Placed")
    db.add(order)
    db.commit()
    db.refresh(order)
    for item in cart:
        p = db.query(Product).filter(Product.id == item.product_id).first()
        if p:
            total += p.price * item.quantity
            db.add(OrderItem(order_id=order.id, product_id=p.id, size=item.size, quantity=item.quantity, price=p.price))
            db.add(UserEvent(user_id=current_user.id, product_id=p.id, event_type="purchase", weight=EVENT_WEIGHTS["purchase"]))
            db.delete(item)
    order.total = total
    db.commit()
    return {"message": "Order placed successfully", "order_id": order.id, "total": total}

@app.get("/orders")
def my_orders(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    orders = db.query(Order).filter(Order.user_id == current_user.id).order_by(Order.created_at.desc()).all()
    result = []
    for order in orders:
        items = []
        for oi in db.query(OrderItem).filter(OrderItem.order_id == order.id).all():
            p = db.query(Product).filter(Product.id == oi.product_id).first()
            if p:
                items.append({**product_dict(p), "quantity": oi.quantity, "size": oi.size, "price_paid": oi.price})
        result.append({"id": order.id, "total": order.total, "status": order.status, "created_at": order.created_at, "items": items})
    return result

@app.get("/analytics/overview")
def analytics(db: Session = Depends(get_db)):
    total_products = db.query(Product).count()
    total_users = db.query(User).count()
    total_events = db.query(UserEvent).count()
    total_orders = db.query(Order).count()

    events_by_type = {}
    for et in ["view", "wishlist", "cart", "purchase", "search"]:
        events_by_type[et] = db.query(UserEvent).filter(UserEvent.event_type == et).count()

    top_categories = {}
    for p in db.query(Product).all():
        top_categories[p.category] = top_categories.get(p.category, 0) + 1

    event_score = {}
    for event in db.query(UserEvent).all():
        event_score[event.product_id] = event_score.get(event.product_id, 0) + float(event.weight or 1)

    top_products = []
    for product_id, score in sorted(event_score.items(), key=lambda x: x[1], reverse=True)[:8]:
        p = db.query(Product).filter(Product.id == product_id).first()
        if p:
            data = product_dict(p)
            data["score"] = round(score, 2)
            top_products.append(data)

    return {
        "total_products": total_products,
        "total_users": total_users,
        "total_events": total_events,
        "total_orders": total_orders,
        "events_by_type": events_by_type,
        "top_categories": top_categories,
        "top_products": top_products,
        "event_weights": EVENT_WEIGHTS,
        "pipeline": [
            "Collect user events",
            "Build product vectors",
            "Generate candidates",
            "Apply collaborative boosts",
            "Blend popularity/rating",
            "Return ranked products"
        ],
        "model": {
            "content_based": "TF-IDF + cosine similarity on product metadata",
            "collaborative": "User-event co-interaction signals and order co-occurrence",
            "hybrid": "Weighted blend of content similarity, behavior, popularity and preference"
        }
    }

