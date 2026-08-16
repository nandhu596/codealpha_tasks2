# Mini Social Media Platform (Full-Stack)

A complete, modern, responsive full-stack social media application built with Node.js, Express.js, MongoDB (Mongoose), and Vanilla HTML5/CSS3/JavaScript.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-green.svg)
![MongoDB](https://img.shields.io/badge/database-MongoDB-brightgreen.svg)

---

## 🌟 Key Features

1. **User Authentication & Security**:
   - Secure registration and login with `bcryptjs` password hashing.
   - JSON Web Token (JWT) stateless authorization.
   - Protected API routes and front-end session guards.

2. **Personalized Home Feed**:
   - Tabbed view: **Home Feed** (shows posts from you + users you follow) vs **Explore All** (shows all community posts).
   - Posts sorted newest first.

3. **Rich Post Creation & Management**:
   - Create text posts with optional image URLs and live image previews.
   - Author avatar, username link, and relative timestamps ("Just now", "5m ago", "2h ago").
   - Authors can delete their own posts.

4. **Dynamic Like System**:
   - Instant like/unlike toggle without full page reloads.
   - Pulse animation effects on hearts.
   - Prevents duplicate likes per user.

5. **Comment System**:
   - Expandable inline comment accordion.
   - Add comments and view real-time comment counts.
   - Authors can delete their own comments.

6. **Follow System**:
   - Follow and unfollow users across the platform.
   - Prevents users from self-following.
   - Recommended "Who to follow" sidebar widget.

7. **User Profiles & Customization**:
   - Public user profile page with header banner, avatar, bio, posts list, and count stats.
   - Interactive Followers & Following list modals.
   - Edit Profile page with live avatar preview.

8. **Zero-Config In-Memory MongoDB Fallback**:
   - Automatically connects to local MongoDB (`mongodb://127.0.0.1:27017/social_media_db`).
   - If local MongoDB service is not running, it automatically boots up an `in-memory` MongoDB server so the app runs out-of-the-box everywhere!

---

## 📁 Project Directory Structure

```text
social-media-app/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database connection with MongoMemoryServer fallback
│   ├── controllers/
│   │   ├── authController.js     # Register, Login, Logout, getMe
│   │   ├── userController.js     # Profiles, Edit, Follow/Unfollow, Suggestions
│   │   ├── postController.js     # Create, Feed, Single Post, Delete, Likes
│   │   └── commentController.js  # Add, List, Delete comments
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT token verification
│   ├── models/
│   │   ├── User.js               # Mongoose User Schema
│   │   ├── Post.js               # Mongoose Post Schema
│   │   └── Comment.js            # Mongoose Comment Schema
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth routes
│   │   ├── userRoutes.js         # /api/users routes
│   │   ├── postRoutes.js         # /api/posts routes
│   │   └── commentRoutes.js      # /api/comments routes
│   ├── utils/
│   │   └── seedData.js           # Database seeder with demo users & posts
│   ├── .env                      # Environment variables
│   ├── .env.example              # Sample environment config
│   ├── package.json              # Backend dependencies & npm scripts
│   └── server.js                 # Express server & static asset host
├── frontend/
│   ├── css/
│   │   └── style.css             # HSL color system, fluid grid & responsive styles
│   ├── js/
│   │   ├── api.js                # Fetch wrapper, JWT token manager, toast alerts
│   │   ├── auth.js               # Login and Registration form logic
│   │   ├── home.js               # Feed rendering, post creation, likes, comments
│   │   ├── profile.js            # Profile header, timeline, followers modals
│   │   └── edit-profile.js       # Profile edit form & live image preview
│   ├── index.html                # Login / Landing Page
│   ├── register.html             # Registration Page
│   ├── home.html                 # Main Feed & App Page
│   ├── profile.html              # User Profile Page
│   └── edit-profile.html         # Edit Profile Page
└── README.md
```

---

## ⚙️ Installation & Running Guide

### 1. Install Dependencies

Open your terminal, navigate to the `backend` directory, and run `npm install`:

```bash
cd backend
npm install
```

### 2. Environment Configuration

Check `backend/.env` (or copy from `backend/.env.example`):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/social_media_db
JWT_SECRET=super_secret_social_media_jwt_key_2026
NODE_ENV=development
```

### 3. Seed Sample Demo Data (Optional but Recommended!)

To populate the database with realistic sample users (`alex_developer`, `sarah_design`, `tech_insider`), posts, comments, and follow relationships:

```bash
npm run seed
```

### 4. Start the Application Server

Start the backend Express server:

```bash
npm start
```

For development mode with automatic server reloading:

```bash
npm run dev
```

### 5. Access the Web Application

Open your browser and navigate to:

👉 **`http://localhost:5000`**

---

## 🔑 Demo Account Credentials

If you ran `npm run seed`, you can instantly log in using any of these test accounts:

| Email | Password | Role |
| :--- | :--- | :--- |
| `alex@example.com` | `password123` | Full-stack Developer |
| `sarah@example.com` | `password123` | UI/UX Designer |
| `tech@example.com` | `password123` | Tech Blogger |

---

## 📡 REST API Reference

### Auth Endpoints (`/api/auth`)
- `POST /api/auth/register` - Create user account
- `POST /api/auth/login` - Authenticate user & receive JWT token
- `POST /api/auth/logout` - Logout user
- `GET  /api/auth/me` - Get current logged-in user details (Protected)

### User Endpoints (`/api/users`)
- `GET  /api/users/:id` - Get user profile details
- `PUT  /api/users/:id` - Update user bio, profileImage, username (Protected)
- `POST /api/users/:id/follow` - Follow a user (Protected)
- `DELETE /api/users/:id/follow` - Unfollow a user (Protected)
- `GET  /api/users/:id/followers` - List user followers
- `GET  /api/users/:id/following` - List users being followed
- `GET  /api/users/suggestions` - Get recommended users to follow

### Post Endpoints (`/api/posts`)
- `POST /api/posts` - Publish a new post (Protected)
- `GET  /api/posts?type=following|explore&user=:userId` - Get posts feed
- `GET  /api/posts/:id` - Get single post details
- `DELETE /api/posts/:id` - Delete post (Protected - Author only)
- `POST /api/posts/:id/like` - Like a post (Protected)
- `DELETE /api/posts/:id/like` - Unlike a post (Protected)

### Comment Endpoints (`/api/comments`)
- `POST /api/posts/:id/comments` - Add comment to post (Protected)
- `GET  /api/posts/:id/comments` - Get post comments
- `DELETE /api/comments/:id` - Delete comment (Protected - Author only)

---

## 🎨 UI/UX Features & Accessibility

- **Responsive Breakdown**: Fluid grid layout supporting mobile (320px+), tablet (768px+), and desktop (1200px+).
- **Toast Notifications**: Built-in, animated alert banners for instant feedback on user actions.
- **Skeleton / Spinners**: Micro loading states during data fetching.
- **XSS Protection**: HTML escaping applied to all user input before rendering.
