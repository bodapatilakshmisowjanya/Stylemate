# StyleMate AI — Professional Fashion E-commerce Recommendation System

StyleMate AI is a Myntra-inspired full-stack fashion e-commerce application with an AI recommendation engine.

This version is designed as a professional AI Engineer portfolio project, not a simple demo dashboard.

## Features

### E-commerce features
- React-based fashion storefront
- Product catalog
- Product search
- Gender, category, price and sorting filters
- Product detail page
- Size selection
- Add to Bag
- Wishlist
- Cart price summary
- Checkout and orders
- Login and signup

### AI recommendation features
- Trending Now
- Recommended For You
- Similar Products
- Customers Also Bought
- Complete The Look
- Complete Your Bag
- Cold-start recommendations
- Search-based AI suggestions
- AI engine analytics dashboard

### Recommendation algorithms
1. **Content-based filtering**
   - Uses product metadata:
     - title
     - brand
     - gender
     - category
     - subcategory
     - color
     - tags
   - Uses TF-IDF and cosine similarity.

2. **Collaborative filtering style**
   - Uses user behavior:
     - views
     - wishlist
     - cart
     - purchases
     - search
   - Uses user-event co-interaction and order co-occurrence.

3. **Hybrid recommendation**
   - Combines content similarity, user behavior, popularity, rating, discount and user preference.

## Tech Stack

### Frontend
- React
- Vite
- React Router
- Axios
- CSS

### Backend
- FastAPI
- SQLite
- SQLAlchemy
- Pandas
- Scikit-learn
- signed token authentication

## Folder Structure

```text
stylemate_ai_professional/
  backend/
    app/
      main.py
      models.py
      database.py
      auth.py
      recommender.py
      seed.py
      schemas.py
      data/products_seed.json
    requirements.txt

  frontend/
    src/
      components/
      context/
      pages/
      api/
      App.jsx
      main.jsx
      styles.css
    package.json
```

## How to Run

Open the project folder in VS Code.

### 1. Run Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API docs:

```text
http://127.0.0.1:8000/docs
```

### 2. Run Frontend

Open another VS Code terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://127.0.0.1:5173
```

## Demo Login

```text
Email: demo@stylemate.ai
Password: demo123
```

## How the app works

```text
User logs in
  ↓
User views products / searches / adds to wishlist / adds to cart / buys
  ↓
Backend stores user behavior in SQLite
  ↓
Recommendation engine reads products + user_events + orders
  ↓
Frontend shows personalized recommendations automatically
```

No manual user selection is used.

## SQLite Database

The database file is created automatically:

```text
backend/stylemate_ai.db
```

Tables:
- users
- products
- user_events
- cart_items
- wishlist_items
- orders
- order_items

Delete this file and restart backend to reset demo data.

## API Endpoints

Important endpoints:

```text
POST /auth/login
POST /auth/signup
GET /products
GET /products/public/{product_id}
POST /cart
GET /cart
POST /wishlist
GET /wishlist
POST /orders
GET /recommendations/personalized
GET /recommendations/trending
GET /recommendations/similar/{product_id}
GET /recommendations/customers-also-bought/{product_id}
GET /recommendations/complete-look/{product_id}
GET /recommendations/cart
GET /analytics/overview
```

## Resume Line

Built a Myntra-inspired AI-powered fashion e-commerce application using React, FastAPI, SQLite, SQLAlchemy, Pandas and Scikit-learn, implementing login, product catalog, search, filters, cart, wishlist, checkout, user behavior tracking, content-based filtering, collaborative filtering, hybrid recommendations, customers-also-bought suggestions, complete-the-look recommendations and AI analytics dashboard.

## Screenshots to Take

For GitHub:
- Home page
- Product listing page
- Product detail page
- Cart page
- Wishlist page
- AI Picks page
- AI Engine analytics page
- FastAPI docs page

## Common Fixes

### Add to Bag not working
- Make sure you are logged in.
- Make sure backend is running at `http://127.0.0.1:8000`.
- Open browser DevTools Console and check errors.
- Press `Ctrl + F5`.

### Wishlist not working
- Login first.
- Try from product detail page and product card.
- Check `/wishlist` after clicking.
- Restart backend if database is corrupted.

### Recommendations not showing
- Login with demo user.
- Browse 2-3 products.
- Add products to wishlist/cart.
- Go to AI Picks.
- Delete `backend/stylemate_ai.db` and restart backend to reset seed data.