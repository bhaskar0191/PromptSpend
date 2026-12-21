# PromptSpend

PromptSpend is a full-stack AI spend analyzer with authentication, workload tracking,
cost calculations, model recommendations, reports, and lead capture.

## Requirements

- Windows
- Python 3.11+
- Node.js 20+
- MySQL 8+

## Backend setup

1. Create MySQL database `PromptSpend`.
2. Configure `backend/.env`:

```env
DB_USER=root
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=3306
DB_NAME=PromptSpend
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
JWT_SECRET_KEY=replace_with_a_long_random_secret
```

3. Install and start:

```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000`.

## Render deployment

Create or update the Web Service using [render.yaml](render.yaml). Set these
environment variables in Render:

- `DATABASE_URL`: an externally reachable SQLAlchemy database URL
- `JWT_SECRET_KEY`: a strong persistent secret
- `CORS_ORIGINS`: comma-separated production frontend URLs
- `OPENAI_API_KEY`: optional; required only for LLM parsing

The Web Service must use `backend` as its Root Directory and this Start Command:

```sh
python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

## Frontend setup

```powershell
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

## Usage

1. Register or sign in.
2. Enter provider, model, monthly requests, and token usage.
3. Add company, role, and monthly AI spend band.
4. View cost breakdown and model recommendation.
5. Reports, workloads, and lead details are saved in MySQL.

The frontend is protected with authentication context. Keep `VITE_API_BASE_URL` set
to the backend URL in `frontend/.env`.

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) - system diagram, data flow, stack rationale,
  LLM controls, and scaling recommendations.
