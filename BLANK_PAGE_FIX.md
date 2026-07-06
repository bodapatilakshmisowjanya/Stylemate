# Blank page fix

If `localhost:5173` opens with a white blank page:

1. Open browser DevTools with F12.
2. Go to Console.
3. Run:

```js
localStorage.clear();
location.reload();
```

4. Restart frontend:

```bash
cd frontend
npm install
npm run dev
```

5. Restart backend:

```bash
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload
```

This version includes a React ErrorBoundary and safe localStorage parsing, so old browser data should not crash the app.
