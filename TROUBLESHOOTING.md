# Troubleshooting

## Backend command

Use this command from the `backend` folder:

```bash
uvicorn app.main:app --reload
```

Do not use `uvicorn app:app --reload` for this version because the FastAPI app is inside `app/main.py`.

## Reset database

```bash
cd backend
del stylemate_ai.db
uvicorn app.main:app --reload
```

PowerShell:

```bash
Remove-Item stylemate_ai.db
uvicorn app.main:app --reload
```

## Demo user

```text
demo@stylemate.ai
demo123
```

## Cart / wishlist not updating

1. Login first.
2. Keep backend and frontend running.
3. Press Ctrl + F5 in browser.
4. Check API docs:
   - `POST /cart`
   - `GET /cart`
   - `POST /wishlist`
   - `GET /wishlist`

## Check SQLite tables without sqlite3

From backend folder:

```bash
python -c "import sqlite3; con=sqlite3.connect('stylemate_ai.db'); print(con.execute(\"SELECT name FROM sqlite_master WHERE type='table'\").fetchall())"
```