# Pomps

Progetto full-stack composto da un backend FastAPI e un frontend Next.js.

## Struttura

- `backend/` — API FastAPI (gestione immagini/costumi, contatti, admin, integrazione Instagram)
- `frontend/` — sito Next.js (App Router)

## Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate      # su Windows
pip install -r requirements.txt
copy .env.example .env     # poi compila i valori reali
uvicorn main:app --reload
```

L'API sarà disponibile su `http://localhost:8000`.

## Frontend

```bash
cd frontend
npm install
copy .env.local.example .env.local   # poi compila i valori reali
npm run dev
```

Il sito sarà disponibile su `http://localhost:3000`.

## Variabili d'ambiente

Vedi `backend/.env.example` e `frontend/.env.local.example` per l'elenco delle variabili richieste. I file `.env` reali non sono versionati.
