# Runner PM2 Panel - Frontend

Frontend dashboard React Vite untuk mengontrol backend Runner PM2.

## Tech Stack

- **React 19** + **Vite 8**
- **TailwindCSS v4**
- **React Router DOM** — Routing SPA
- **TanStack Query** — Server state management
- **Zustand** — UI & auth state
- **Axios** — API client
- **Monaco Editor** — File editor
- **Lucide React** — Icons
- **react-hook-form + Zod** — Form validation

## Setup

### 1. Install

```bash
cd frontend
npm install
```

### 2. Setup Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_APP_NAME="Runner PM2 Panel"
VITE_API_BASE_URL="http://localhost:5000"
```

> ⚠️ Jangan masukkan secret apapun di `.env` — semua `VITE_*` akan masuk ke bundle frontend.

### 3. Run Development

```bash
npm run dev
```

Frontend berjalan di `http://localhost:3000`

### 4. Build Production

```bash
npm run build
npm run preview
```

Output build di `dist/`.

## Koneksi ke Backend

1. Pastikan backend berjalan di `http://localhost:5000`
2. Backend `.env` harus memiliki `FRONTEND_ORIGIN=http://localhost:3000`
3. Frontend akan otomatis terhubung via API client di `src/lib/apiClient.js`

## Halaman

| Route | Deskripsi |
|-------|-----------|
| `/login` | Login admin |
| `/dashboard` | Dashboard overview |
| `/projects` | Daftar project |
| `/projects/new` | Buat project baru |
| `/projects/:slug` | Detail project (6 tab) |
| `/settings` | Settings panel |

## Fitur

- 🔐 **Auth** — Login/logout, protected routes, session check
- 📊 **Dashboard** — Stats summary, recent projects
- 📁 **Project Manager** — CRUD, search, filter status
- 📄 **File Manager** — Tree, breadcrumb, Monaco Editor, create/rename/delete/upload
- 📋 **Log Viewer** — Read-only, SSE streaming, pause/resume, copy
- 🛠️ **Command Panel** — Whitelist only (npm install, build, PM2 start/stop/restart/delete)
- 🔑 **Env Editor** — Masked secrets, reveal toggle (mock adapter, coming soon)
- ⚙️ **Settings** — Project rename, delete with confirm

## Security

- ❌ **Tidak ada secret di frontend** — hanya `VITE_API_BASE_URL` dan `VITE_APP_NAME`
- ❌ **Tidak ada token di localStorage** — token disimpan di memory (Zustand)
- ❌ **Tidak ada command bebas** — hanya commandKey whitelist
- ❌ **Tidak ada `dangerouslySetInnerHTML`** — log dirender plain text
- ❌ **Tidak ada path traversal** — validasi `../` di frontend
- ✅ **Confirm dialog** — semua aksi destruktif
- ✅ **Env secret masked** — by default
- ✅ **Error normalization** — tidak menampilkan stack trace backend
- ✅ **401 auto redirect** — ke login page

## Deployment

Deploy `dist/` ke:
- VPS + Nginx (static hosting)
- Cloudflare Pages
- Vercel (static mode, bukan Next.js)
- Netlify
