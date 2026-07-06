# StyleMate AI — Professional Fashion E-commerce Recommendation System

StyleMate AI is a Myntra-inspired full-stack AI fashion e-commerce application. It is designed as a portfolio-level AI engineering project, not just a Streamlit demo or notebook.

## Tech Stack

### Frontend
- React
- Vite
- React Router
- Axios
- Professional CSS UI

### Backend
- FastAPI
- SQLite
- SQLAlchemy
- JWT-style authentication
- Pandas
- Scikit-learn

### Recommendation System
- Content-based filtering
- Collaborative-style behavior recommendations
- Hybrid recommendation ranking
- Trending products
- Customers also bought
- Complete the look
- Cart-based recommendations
- Cold-start recommendations
- Explainable recommendation reasons

## What Is Upgraded

This upgraded version includes:

- Premium Myntra-style home page
- Professional navbar with search
- Product catalog with smart filters
- Product cards with AI match badges
- Add to Bag
- Wishlist
- Cart
- Checkout/orders
- Product detail page
- Similar products
- Complete the look
- Customers also bought
- AI Picks page
- AI Engine analytics dashboard
- SQLite user behavior tracking
- Explainable recommendation sections

## Correct User Flow

```text
User signs up or logs in
↓
User views/searches/wishlists/adds to cart/orders
↓
Backend stores events in SQLite
↓
Recommendation engine scores products
↓
Frontend displays personalized AI recommendations
```

There is no manual user selection dropdown. The logged-in session decides the user.

## Run Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

Swagger API docs:

```text
http://127.0.0.1:8000/docs
```

## Run Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend:

```text
http://localhost:5173
```

## Demo Login

```text
Email: demo@stylemate.ai
Password: demo123
```

## Important

Use two terminals at the same time:

```text
Terminal 1: backend FastAPI on port 8000
Terminal 2: frontend React/Vite on port 5173
```

## If Old Data Causes Problems

Stop the backend, delete the database file, then restart:

```bash
cd backend
del stylemate.db
uvicorn app.main:app --reload
```

On Mac/Linux:

```bash
rm stylemate.db
uvicorn app.main:app --reload
```

## Portfolio Resume Line

Built a Myntra-inspired AI-powered fashion e-commerce application using React, FastAPI, SQLite, Pandas and Scikit-learn, implementing authentication, product catalog, search, filters, cart, wishlist, checkout, user behavior tracking, content-based filtering, collaborative filtering, hybrid recommendations, customers-also-bought suggestions, complete-the-look recommendations, cold-start handling and AI engine analytics dashboard.
