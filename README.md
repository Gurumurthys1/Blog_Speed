# Blogspeed - MERN Stack

AI-powered blog platform for instant SEO + AEO growth.

## 🚀 Tech Stack

- **Frontend**: React 18, Vite, TailwindCSS, React Router
- **Backend**: Node.js 22, Express.js, MongoDB
- **Authentication**: JWT with HTTP-only cookies
- **UI**: Lucide Icons, React Hot Toast

## 📋 Prerequisites

- Node.js 22 or higher
- MongoDB Atlas account (or local MongoDB)
- Git

## ⚙️ Setup Instructions

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install all dependencies (client + server)
npm run install-all
```

### 2. Configure Environment Variables

**Server** (`server/.env`):
```bash
cd server
cp .env.example .env
```

Update `server/.env` with your MongoDB connection string:
```
MONGODB_URI=mongodb+srv://gurumurthys252005_db_user:<YOUR_PASSWORD>@lawconnect.42fo5fk.mongodb.net/blogspeed?retryWrites=true&w=majority&appName=LawConnect
JWT_SECRET=your_generated_secret_here
```

Generate a secure JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3. Run the Application

```bash
# Run both client and server concurrently
npm run dev
```

The application will be available at:
- **Client**: http://localhost:3000
- **Server**: http://localhost:5000

## 📁 Project Structure

```
Blogspeed/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── context/       # React Context (Auth)
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # Entry point
│   └── package.json
│
├── server/                # Express backend
│   ├── models/           # Mongoose models
│   ├── routes/           # API routes
│   ├── middleware/       # Auth middleware
│   ├── server.js         # Server entry point
│   └── package.json
│
└── package.json          # Root package.json
```

## ✅ Day 1 Checklist

- [x] MERN stack setup
- [x] MongoDB connection
- [x] User authentication (signup/login)
- [x] JWT-based authorization
- [x] Onboarding system (4-step form)
- [x] Protected routes
- [x] Dashboard page
- [x] Responsive UI with TailwindCSS

## 🔑 Key Features Implemented

### Authentication
- Secure signup and login
- JWT tokens with HTTP-only cookies
- Password hashing with bcrypt
- Protected routes

### Onboarding System
1. **Step 1**: Basic company information
2. **Step 2**: Branding and content preferences
3. **Step 3**: Additional materials and important dates
4. **Step 4**: AI-generated FAQ questions

### Database Models
- User model with authentication
- OnboardingData model (comprehensive company info)
- Blog model (ready for content management)

## 🎯 Next Steps (Day 2+)

- Integrate AI for blog generation
- Implement SEO keyword research
- Build blog editor
- Add scheduling functionality
- Create blog page builder
- Implement analytics

## 🛠️ Available Scripts

```bash
npm run dev          # Run both client and server
npm run client       # Run only client
npm run server       # Run only server
npm run install-all  # Install all dependencies
npm run build        # Build client for production
```

## 🔐 Security Features

- HTTP-only cookies
- JWT expiration
- Password hashing
- CORS protection
- Rate limiting
- Helmet.js security headers

## 📝 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Onboarding
- `GET /api/onboarding` - Get onboarding data
- `POST /api/onboarding` - Save/update onboarding data
- `POST /api/onboarding/generate-faq` - Generate FAQ questions

### Blogs
- `GET /api/blogs` - Get all user blogs
- `POST /api/blogs` - Create new blog
- `GET /api/blogs/:id` - Get single blog
- `PUT /api/blogs/:id` - Update blog
- `DELETE /api/blogs/:id` - Delete blog

---

**Happy Blogging! 🚀**
