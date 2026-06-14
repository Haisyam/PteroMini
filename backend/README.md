# Runner PM2 Backend

Backend control panel untuk mengelola project Node.js di VPS menggunakan PM2.

## Fitur

- 🔐 **Auth Admin** — Login/logout dengan JWT (access + refresh token)
- 📁 **Project Manager** — CRUD project dengan auto-generate ecosystem config
- 📄 **File Manager** — List, read, write, upload, rename, delete file dengan safe path resolver
- 🛠️ **Command Runner** — npm install & npm run build (whitelist only, no raw commands)
- 🚀 **PM2 Control** — Start, stop, restart, delete PM2 processes
- 📊 **PM2 Logs** — Baca logs + SSE realtime streaming
- 📝 **Audit Log** — Semua aksi sensitif tercatat
- 🛡️ **Security** — Helmet, CORS, rate limiting, path traversal protection

## Prerequisite

- Node.js 18+ (LTS)
- PM2 terinstall global: `npm install -g pm2`

## Setup

### 1. Clone & Install

```bash
cd backend
npm install
```

### 2. Setup Environment

```bash
cp .env.example .env
```

Edit `.env` dan ubah minimal:

```env
JWT_ACCESS_SECRET=<random-64-chars>
JWT_REFRESH_SECRET=<random-64-chars-different>
ADMIN_EMAIL=your@email.com
ADMIN_PASSWORD=your-strong-password
FRONTEND_ORIGIN=http://your-frontend-url.com
```

Generate secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3. Migrate Database

```bash
npm run migrate
```

### 4. Seed Admin

```bash
npm run seed
```

### 5. Run Development

```bash
npm run dev
```

Server berjalan di `http://127.0.0.1:5000`

### 6. Run Production (PM2)

```bash
pm2 start ecosystem.config.js
```

## Test

```bash
npm test
```

## Daftar Endpoint

### Health
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| GET | `/health` | ❌ | Health check |

### Auth
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| POST | `/api/v1/auth/login` | ❌ | Login admin |
| POST | `/api/v1/auth/logout` | ✅ | Logout |
| GET | `/api/v1/auth/me` | ✅ | Info user saat ini |

### Projects
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| GET | `/api/v1/projects` | ✅ | List semua project |
| POST | `/api/v1/projects` | ✅ | Buat project baru |
| GET | `/api/v1/projects/:slug` | ✅ | Detail project |
| PATCH | `/api/v1/projects/:slug` | ✅ | Update project |
| DELETE | `/api/v1/projects/:slug` | ✅ | Hapus project |

### File Manager
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| GET | `/api/v1/projects/:slug/files` | ✅ | List files |
| GET | `/api/v1/projects/:slug/files/read` | ✅ | Baca file |
| PUT | `/api/v1/projects/:slug/files/write` | ✅ | Tulis file |
| POST | `/api/v1/projects/:slug/files/upload` | ✅ | Upload file |
| POST | `/api/v1/projects/:slug/files/mkdir` | ✅ | Buat folder |
| PATCH | `/api/v1/projects/:slug/files/rename` | ✅ | Rename file/folder |
| DELETE | `/api/v1/projects/:slug/files/delete` | ✅ | Hapus file/folder |

### Commands
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| POST | `/api/v1/projects/:slug/commands/install` | ✅ | npm install |
| POST | `/api/v1/projects/:slug/commands/build` | ✅ | npm run build |

### PM2
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| POST | `/api/v1/projects/:slug/commands/start` | ✅ | PM2 start |
| POST | `/api/v1/projects/:slug/commands/stop` | ✅ | PM2 stop |
| POST | `/api/v1/projects/:slug/commands/restart` | ✅ | PM2 restart |
| POST | `/api/v1/projects/:slug/commands/delete-process` | ✅ | PM2 delete |
| GET | `/api/v1/pm2/processes` | ✅ | List semua PM2 processes |
| GET | `/api/v1/projects/:slug/pm2/status` | ✅ | Status PM2 project |
| GET | `/api/v1/projects/:slug/pm2/logs` | ✅ | Logs PM2 project |

### Audit
| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| GET | `/api/v1/audit` | ✅ | List audit logs |

## Response Format

### Success
```json
{
  "success": true,
  "message": "OK",
  "data": {}
}
```

### Error
```json
{
  "success": false,
  "message": "Error description",
  "errors": []
}
```

## Catatan Security

- ❌ **Tidak ada endpoint terminal bebas** — semua command melalui whitelist
- ❌ **Tidak ada raw command execution** — hanya `npm install` dan `npm run build`
- ❌ **Tidak menggunakan `shell: true`** — semua spawn menggunakan array args
- ❌ **Tidak menggunakan `sudo`**
- ✅ **Safe path resolver** — semua file operation divalidasi agar tidak keluar dari project root
- ✅ **File sensitif diblokir** — `.env`, `.pem`, `.key`, `id_rsa`, `node_modules`, `.git`
- ✅ **Rate limiting** — login (5/15min), commands (10/min), upload (20/10min), global (300/15min)
- ✅ **Helmet** — security headers
- ✅ **CORS** — hanya mengizinkan `FRONTEND_ORIGIN`
- ✅ **Audit log** — semua aksi sensitif dicatat
- ✅ **Error production** — tidak menampilkan stack trace atau path server
- ✅ **Password hashing** — bcrypt dengan 12 salt rounds
- ✅ **JWT** — access token (15m) + refresh token (7d)

## Deployment Hardening

```bash
# Buat user khusus
sudo adduser runner
sudo chown -R runner:runner /var/www/runner.com

# Jalankan backend dengan user runner, bukan root
su - runner
cd /var/www/runner.com/backend
pm2 start ecosystem.config.js

# Port backend listen di 127.0.0.1 (gunakan Nginx reverse proxy)
```
