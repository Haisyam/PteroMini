<div align="center">

# 🚀 PteroMini

**A Lightweight, Modern, and Agentic PM2 Web Panel for Node.js Applications**

[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=flat-square&logo=react)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Express.js](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=flat-square&logo=sqlite)](https://sqlite.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![PM2](https://img.shields.io/badge/PM2-Advanced-2B037A?style=flat-square&logo=pm2)](https://pm2.keymetrics.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

[Features](#-features) • [Installation](#-installation) • [Screenshots](#-screenshots) • [Architecture](#-architecture) • [Security](#-security)

</div>

---

## 📌 Overview

**PteroMini** is a powerful yet lightweight web-based administration panel designed to manage Node.js applications running on PM2. Inspired by industry-standard panels like Pterodactyl and Vercel, PteroMini provides a beautiful, responsive, and highly secure interface to manage your VPS projects without ever touching an SSH terminal.

Whether you're running Discord bots, WhatsApp bots, or full-stack web applications, PteroMini gives you complete control over your files, environments, and processes.

---

## ✨ Features

- 📊 **Beautiful Dashboard**: A modern, dark-themed UI built with React, TailwindCSS v4, and Lucide Icons.
- 🚀 **PM2 Process Management**: Start, stop, restart, and monitor your Node.js applications effortlessly.
- 📁 **Advanced File Manager**: 
  - Full CRUD operations (Create, Read, Update, Delete).
  - Bulk actions (Move, Delete, Select All).
  - Built-in text editor for modifying files (including `.env`).
  - File upload and ZIP extraction support.
- 💻 **Live Command Runner**: Execute terminal commands directly from the web panel with real-time output streaming.
- 📜 **Real-time Logs**: Stream PM2 application logs live to your browser using Server-Sent Events (SSE).
- 🔔 **Proactive Auto-Monitor**: Background worker that continuously monitors your PM2 processes and sends UI notifications if a process crashes or if memory usage exceeds 80%.
- 🔐 **Enterprise-Grade Security**: 
  - JWT-based authentication with "Remember Me" persistence.
  - Strict path traversal prevention (Sandboxed File Manager).
  - API Rate Limiting & Helmet Security Headers.
  - Granular Audit Logging (Tracking all user actions).

---

## 📸 Screenshots

*(You can add screenshots of your panel here by uploading them to your repository)*

| Dashboard Overview | Advanced File Manager |
|:---:|:---:|
| `<img src="https://placehold.co/600x400?text=Dashboard+UI" alt="Dashboard" width="100%">` | `<img src="https://placehold.co/600x400?text=File+Manager" alt="File Manager" width="100%">` |

| Live PM2 Logs | Bell Notifications |
|:---:|:---:|
| `<img src="https://placehold.co/600x400?text=Live+Logs" alt="Live Logs" width="100%">` | `<img src="https://placehold.co/600x400?text=Notifications" alt="Notifications" width="100%">` |

---

## 🛠️ Architecture & Tech Stack

PteroMini is built as a Monorepo containing a decoupled Frontend and Backend.

**Frontend (`/frontend`)**
- React (SPA)
- Vite for lightning-fast bundling
- TailwindCSS v4 for utility-first styling
- Zustand for lightweight state management
- Axios & React Router

**Backend (`/backend`)**
- Node.js & Express.js
- PM2 API Integration
- Better-SQLite3 for fast, embedded local database (WAL mode enabled)
- JSON Web Tokens (JWT) & bcrypt for authentication
- Pino Logger for structured logging

---

## 🚀 Installation & Setup

### 1. Prerequisites
Ensure you have the following installed on your VPS/Server:
- **Node.js** (v18.x or v20.x recommended)
- **NPM** or **Yarn**
- **PM2** (`npm install -g pm2`)

### 2. Clone the Repository
```bash
git clone https://github.com/Haisyam/PteroMini.git
cd PteroMini
```

### 3. Backend Setup
```bash
cd backend
npm install

# Setup Environment Variables
cp .env.example .env
# Edit .env and change the JWT_ACCESS_SECRET and ADMIN_EMAIL/PASSWORD

# Start the Backend via PM2
pm2 start src/server.js --name "pteromini-backend"
```

### 4. Frontend Setup
```bash
cd ../frontend
npm install

# Setup Environment Variables
cp .env.example .env
# Edit .env to point VITE_API_BASE_URL to your backend URL

# Build for Production
npm run build
```
*(You can serve the `frontend/dist` folder using Nginx, Apache, or PM2 static server)*

---

## 🔒 Security Posture

PteroMini was built with cybersecurity best practices in mind:
1. **Path Sandboxing**: The File Manager strictly resolves and validates all paths. Users cannot access files outside their designated project root (Prevents Directory Traversal `../../`).
2. **Credential Masking**: Audit logs automatically strip passwords and tokens before saving to the database.
3. **Persistent Auth Option**: By default, sessions end when the browser closes. "Remember Me" utilizes secure LocalStorage.
4. **CORS & Rate Limiting**: Global rate limiters prevent brute-force attacks, and CORS is strictly limited to the Frontend Origin.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! 
Feel free to check [issues page](https://github.com/Haisyam/PteroMini/issues).

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.

---
<div align="center">
  Made with ❤️ by HaisyamDev & Community.
</div>
