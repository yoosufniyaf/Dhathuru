# Dhathuru

Split deployment version of the Dhathuru Maldives ride-hailing MVP.

## Structure

- `frontend/` — deploy to Vercel
- `backend/` — deploy to Koyeb

## Local development

Start the API:

```bash
cd backend
npm start
```

Serve `frontend/` with any static web server. `frontend/config.js` points to `http://localhost:4000` by default.

## Production

1. Deploy `backend/` to Koyeb.
2. Copy the Koyeb service URL into `frontend/config.js`.
3. Deploy `frontend/` to Vercel.
4. Set `FRONTEND_URL` on Koyeb to your final Vercel/custom domain URL to restrict CORS.
