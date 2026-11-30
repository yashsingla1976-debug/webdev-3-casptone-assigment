# BlogSphere – Social Blogging Platform

> **Web Development Capstone Project #20**  
> A full-stack social blogging platform where users write posts, follow authors, and interact through nested comments and real-time likes.

---

## 🌟 Key Features

1. **User Authentication & Role Management:**
   - Secure registration and login using **JWT (JSON Web Tokens)** and **bcrypt** password hashing.
   - Distinct user roles:
     - **Reader**: Read posts, like, write nested comments, follow authors, manage profile.
     - **Author**: All Reader capabilities + write, edit, delete, draft/publish articles.
     - **Admin**: All Author capabilities + platform analytics dashboard, user governance (change roles, delete users), content moderation (feature/unfeature posts, delete any post).
   - Instant **1-Click Demo Login** buttons on the Login page for Admin, Authors, and Reader.

2. **Author Profiles:**
   - Dedicated author profiles displaying bio, avatar, and social/website links.
   - Real-time statistics: followers count, following count, and published stories count.
   - Dynamic **Follow / Unfollow** toggle with real-time counter updates.
   - Tabbed view for **Published Stories**, **Followers**, and **Following**.
   - Profile owners can access their private **Drafts** tab and edit their profile details.

3. **Post CRUD with Draft & Published States:**
   - Full Create, Read, Update, and Delete operations for articles.
   - Support for **Draft** and **Published** states.
   - Tag management (chip input with comma/enter support).
   - Curated high-resolution cover photo presets or custom image URLs.
   - Automatic read time calculation (based on word count).
   - Automatic excerpt/summary generation.
   - Live "Preview" mode while drafting articles.

4. **Follow System & Personalized Feed:**
   - Follow and unfollow any creator on the platform.
   - **For You Tab**: Personalized feed displaying articles published by followed authors (with graceful smart fallback to trending posts if a new user follows no one yet).
   - **Latest Posts Tab**: Chronological feed of all published articles.
   - **Trending Tab**: Articles ranked by views and community likes.

5. **Nested Comments & Likes:**
   - Infinite/multi-level threaded comment replies (reply directly to top-level comments or nested replies).
   - Real-time likes on articles and comments with instant heart animations.
   - Comment author, post author, or platform admin can delete comments (cascades to nested replies).

6. **MongoDB Text-Index Search:**
   - Fast full-text search indexing on `title`, `content`, and `tags` using MongoDB `$text` indexing and `$meta: "textScore"` relevance ranking.
   - Filter by topic tags (interactive tag clouds).
   - Sort search results by: *Newest First*, *Most Popular*, *Quick Reads*, or *Oldest First*.

7. **Live Notifications (Socket.IO):**
   - Bidirectional real-time notification engine using `socket.io` and `socket.io-client`.
   - Fires instant notifications when:
     - Someone likes your article.
     - Someone comments on your article.
     - Someone replies to your comment.
     - Someone follows your profile.
   - Interactive notification bell in the navigation bar with an animated unread badge counter.
   - Dropdown notification tray with direct links to posts, sender avatars, and "Mark all as read".
   - Floating real-time toast alert banners pop up dynamically when an interaction occurs.

---

## 🛠️ Tech Stack & Libraries

### **Backend:**
- **Express.js** – RESTful API and server framework
- **Mongoose & MongoDB** – Schema models, compound indexes, `$text` index, and virtuals
- **Socket.IO** – Real-time WebSocket event broadcaster and room management
- **JSONWebToken (`jsonwebtoken`)** – Stateless JWT authentication
- **Bcrypt.js (`bcryptjs`)** – Password hashing with salt rounds
- **Dotenv** – Environment variable management
- **CORS** – Cross-Origin Resource Sharing

### **Frontend:**
- **React (v19)** – Declarative component-based UI
- **React Router DOM (v7)** – Client-side routing with protected routes
- **Fetch API** – Native browser HTTP requests with token interception
- **Context API** – Global state management (`AuthContext`, `SocketContext`, `ToastContext`)
- **Socket.IO Client (`socket.io-client`)** – Real-time socket listener
- **Lucide React** – Modern iconography
- **Vite** – Blazing fast build tool and development server

---

## 📂 Database Collections & Schema Architecture

| Collection | Key Fields | Indexes & Notes |
| :--- | :--- | :--- |
| **`User`** | `name`, `email`, `password`, `role` (Reader, Author, Admin), `bio`, `avatar`, `website` | Unique email, pre-save bcrypt hash |
| **`Post`** | `title`, `content`, `summary`, `coverImage`, `author`, `tags`, `status` (draft/published), `likes`, `views`, `readTime`, `isFeatured` | **Text Index** on `{ title: 10, tags: 5, content: 1 }` |
| **`Comment`** | `post`, `author`, `content`, `parentComment` (null for root, ObjectId for reply), `likes` | Multi-level threaded hierarchy |
| **`Follow`** | `follower`, `following` | Compound unique index on `{ follower, following }` |
| **`Notification`** | `recipient`, `sender`, `type` (like, comment, follow), `post`, `comment`, `message`, `read` | Filtered index on recipient & read state |

---

## 🚀 Getting Started

### Production Deployment Environment Variables

For a split Vercel/Render deployment, set these variables in the respective dashboards:

- **Vercel (frontend):** `VITE_API_URL` = your Render backend URL ending in `/api` (for example, `https://<your-render-service>.onrender.com/api`).
- **Render (backend):** `CLIENT_URL` = the exact Vercel frontend origin (for example, `https://webdev-3-casptone-assigment-gll7.vercel.app`).
- **Render (backend):** Set `MONGODB_URI` to your MongoDB Atlas connection string and `JWT_SECRET` to a secure secret.

Redeploy the frontend after changing `VITE_API_URL` because Vite embeds it at build time. Confirm the backend is healthy at `<your-render-service-url>/api/health`.

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB** (Local MongoDB on `mongodb://127.0.0.1:27017` or free [MongoDB Atlas](https://www.mongodb.com/atlas) URI)

### 2. Configure Environment Variables
Inside `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/blogsphere
JWT_SECRET=blogsphere_super_secret_jwt_key_2026_dev
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```
*(If using MongoDB Atlas, replace `MONGODB_URI` with your connection string).*

### 3. Seed Sample Database (Recommended)
Populate realistic users, featured stories, comments, likes, and follow relationships:
```bash
npm run seed
# or: cd backend && npm run seed
```

### 4. Start the Application
You can run both backend and frontend servers in separate terminal tabs:

**Terminal 1 (Backend API & Socket):**
```bash
npm run server
# Starts backend at http://localhost:5000
```

**Terminal 2 (Frontend Client):**
```bash
npm run client
# Starts Vite React client at http://localhost:5173
```

---

## 🔑 Demo Test Accounts

The platform includes pre-configured accounts for instant evaluation:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@blogsphere.com` | `password123` | Platform analytics, user roles, moderation |
| **Author** | `sarah@blogsphere.com` | `password123` | Published React articles, draft articles |
| **Author** | `alex@blogsphere.com` | `password123` | Node.js & Socket.IO articles |
| **Author** | `priya@blogsphere.com` | `password123` | MongoDB & AI articles |
| **Reader** | `reader@blogsphere.com` | `password123` | Follows Sarah & Priya, comments on posts |

*Tip: You can click the **1-Click Demo Login** buttons on the Login page to test each role instantly!*

---

## 📡 API Endpoints Overview

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`
- **Posts**: `GET /api/posts` (search, tag, sort), `GET /api/posts/feed` (personalized), `POST /api/posts`, `GET /api/posts/:id`, `PUT /api/posts/:id`, `DELETE /api/posts/:id`, `POST /api/posts/:id/like`
- **Comments**: `GET /api/comments/post/:postId`, `POST /api/comments/post/:postId`, `POST /api/comments/:id/like`, `DELETE /api/comments/:id`
- **Follow**: `POST /api/follow/:authorId`, `GET /api/follow/:authorId/followers`, `GET /api/follow/:authorId/following`
- **Notifications**: `GET /api/notifications`, `GET /api/notifications/unread-count`, `PUT /api/notifications/read-all`, `PUT /api/notifications/:id/read`
- **Admin**: `GET /api/admin/stats`, `GET /api/admin/users`, `PUT /api/admin/users/:id/role`, `DELETE /api/admin/users/:id`, `PUT /api/admin/posts/:id/feature`
