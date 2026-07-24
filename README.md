# Wiqar Ahmed — Portfolio Website

React frontend + Express/MySQL API. Projects are stored in MySQL and managed
through a built-in admin panel at `/admin`.

## Structure

```
├── client/   React app (Vite) — Home, Projects, About, Admin pages
└── server/   Express API + MySQL — projects CRUD, image uploads, admin auth
```

## First-time setup

1. **Configure MySQL** — copy `server/.env.example` to `server/.env` and set
   `DB_PASSWORD` to your MySQL root password. Also change `ADMIN_PASSWORD`
   (default is `admin123`). The server creates the `portfolio` database and
   tables automatically, and seeds it with your CV projects.

2. **Install dependencies** (needs Node.js):
   ```
   cd server && npm install
   cd ../client && npm install
   ```

3. **Add your photo** — save a square-ish photo of yourself as
   `client/public/profile.jpg`. (The site shows a "WA" fallback until you do.)

## Running in development

Two terminals:

```
# Terminal 1 — API on :5000
cd server && npm run dev

# Terminal 2 — React dev server on :5173 (proxies /api to :5000)
cd client && npm run dev
```

Open http://localhost:5173

## Running in production (single server)

```
cd client && npm run build
cd ../server && npm start
```

The Express server serves the built React app and the API together at
http://localhost:5000

## Managing projects

Go to `/admin`, log in with your `ADMIN_PASSWORD`, and add/edit/delete
projects — title, description, tech tags, GitHub/live links, an uploaded
image, and a "featured" flag (featured projects appear on the home page).

## Deploying

Any Node host works (Railway, Render, a VPS). Set the `.env` variables to
point at your hosted MySQL database, run `npm run build` in `client`, then
`npm start` in `server`.
