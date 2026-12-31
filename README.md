# GlowSkin

A responsive skincare discovery site built with React and Vite, with an optional FastAPI and MongoDB backend.

## Frontend

Install Node.js 20.19+ (or 22.12+), then run from `frontend`:

```bash
npm install
npm run dev
```

## Backend API

From `backend`, create a virtual environment, install dependencies, then start the API:

```bash
python -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API documentation is at `http://127.0.0.1:8000/docs`. Health check: `http://127.0.0.1:8000/api/health`.

MongoDB is optional for browsing products, articles and using the demo assistant. Without MongoDB, product/article endpoints read the sample JSON and routine saving returns a clear 503 response. To run MongoDB and the API together with Docker Compose from the project root, use `docker compose up --build`.

## API routes

- `GET /api/products` and `GET /api/products/{id}` — search/filter product catalog
- `GET /api/articles` — search/filter learning articles
- `GET /api/routines` and `POST /api/routines` — retrieve and save guest routines in MongoDB
- `POST /api/assistant/chat` — local demo assistant response
- `GET /api/health` — service status

Sample product and article records are in `backend/data`. This prototype does not include account authentication or personal medical advice. Routine records currently use a guest ID and should not be treated as private user storage.
