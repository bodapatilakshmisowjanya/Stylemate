import json
import random
from pathlib import Path
from sqlalchemy.orm import Session
from .models import User, Product, UserEvent, CartItem, WishlistItem, Order, OrderItem
from .auth import hash_password

EVENT_WEIGHTS = {
    "view": 1.0,
    "wishlist": 3.0,
    "cart": 4.0,
    "purchase": 6.0,
    "search": 0.5,
}

def seed_database(db: Session):
    if db.query(Product).count() > 0:
        return

    seed_path = Path(__file__).parent / "data" / "products_seed.json"
    products = json.loads(seed_path.read_text(encoding="utf-8"))

    for p in products:
        db.add(Product(
            id=p["id"],
            title=p["title"],
            brand=p["brand"],
            gender=p["gender"],
            category=p["category"],
            subcategory=p["subcategory"],
            color=p["color"],
            price=p["price"],
            mrp=p["mrp"],
            discount=p["discount"],
            rating=p["rating"],
            image=p["image"],
            tags=p["tags"],
            stock=p["stock"],
            sizes=",".join(p["sizes"]),
        ))

    demo_users = [
        ("Sowjanya", "demo@stylemate.ai", "demo123", "Women"),
        ("Rahul", "rahul@stylemate.ai", "demo123", "Men"),
        ("Ananya", "ananya@stylemate.ai", "demo123", "Women"),
        ("Arjun", "arjun@stylemate.ai", "demo123", "Men"),
        ("Priya", "priya@stylemate.ai", "demo123", "Women"),
        ("Kiran", "kiran@stylemate.ai", "demo123", "All"),
    ]
    for name, email, password, pref in demo_users:
        db.add(User(name=name, email=email, password_hash=hash_password(password), gender_preference=pref))
    db.commit()

    all_users = db.query(User).all()
    all_products = db.query(Product).all()

    # Create realistic behavior clusters.
    cluster_keywords = {
        "Women": ["dress", "kurta", "jeans", "top", "bag", "jewellery", "ethnic", "skirt", "shoes"],
        "Men": ["shirt", "jeans", "sneakers", "watch", "belt", "jacket", "formal", "chinos"],
        "All": ["hoodie", "backpack", "sunglasses", "sneakers", "activewear"],
    }

    for user in all_users:
        terms = cluster_keywords.get(user.gender_preference, cluster_keywords["All"])
        preferred = [
            p for p in all_products
            if user.gender_preference == "All"
            or p.gender in [user.gender_preference, "Unisex"]
            or any(t in (p.tags + " " + p.title).lower() for t in terms)
        ]
        preferred = preferred or all_products
        random.shuffle(preferred)
        chosen = preferred[:12]
        for idx, product in enumerate(chosen):
            # every chosen product gets views
            db.add(UserEvent(user_id=user.id, product_id=product.id, event_type="view", weight=EVENT_WEIGHTS["view"]))
            if idx % 2 == 0:
                db.add(UserEvent(user_id=user.id, product_id=product.id, event_type="wishlist", weight=EVENT_WEIGHTS["wishlist"]))
                if user.email == "demo@stylemate.ai":
                    db.add(WishlistItem(user_id=user.id, product_id=product.id))
            if idx % 3 == 0:
                db.add(UserEvent(user_id=user.id, product_id=product.id, event_type="cart", weight=EVENT_WEIGHTS["cart"]))
            if idx % 4 == 0:
                db.add(UserEvent(user_id=user.id, product_id=product.id, event_type="purchase", weight=EVENT_WEIGHTS["purchase"]))

        # Demo cart contains a couple of items so cart page is never empty.
        if user.email == "demo@stylemate.ai":
            for product in chosen[:2]:
                db.add(CartItem(user_id=user.id, product_id=product.id, size="M", quantity=1))

    # Create demo orders for collaborative filtering.
    for user in all_users:
        user_purchase_ids = [
            ev.product_id for ev in db.query(UserEvent)
            .filter(UserEvent.user_id == user.id, UserEvent.event_type == "purchase")
            .limit(5).all()
        ]
        if user_purchase_ids:
            products_bought = db.query(Product).filter(Product.id.in_(user_purchase_ids)).all()
            total = sum(p.price for p in products_bought)
            order = Order(user_id=user.id, total=total, status="Delivered")
            db.add(order)
            db.commit()
            for p in products_bought:
                db.add(OrderItem(order_id=order.id, product_id=p.id, size="M", quantity=1, price=p.price))

    db.commit()