# 🎨 SplashSketchKids

**A Complete Multi-Tenant SaaS Platform for Kids' Drawing & Creativity**

SplashSketchKids is a kid-safe, feature-rich drawing and creativity platform designed for schools, families, and organizations. Children can draw freely, use templates, participate in challenges, and build a personal gallery—all while teachers and parents maintain oversight and engagement.

---

## ✨ Features

### For Kids (Child Users)
- 🖌️ **Drawing Canvas**: Interactive drawing with multiple tools, colors, and brush sizes
- 🎨 **Templates**: Pre-made coloring pages and guided drawings
- 🏆 **Challenges**: Participate in drawing challenges with feedback
- 🖼️ **Personal Gallery**: Save and view all drawings
- 🎖️ **Badges & Rewards**: Earn badges for achievements
- 🤖 **AI Helper** (stub): Drawing ideas and color suggestions

### For Teachers
- 👥 **Class Management**: Organize students into classes
- 📊 **Review Student Work**: View and provide feedback on drawings
- 🏆 **Create Challenges**: Design drawing challenges for students
- 📈 **Progress Tracking**: Monitor student activity and engagement

### For Parents
- 👶 **Child Accounts**: Manage multiple children
- 🖼️ **View Galleries**: See all child artwork
- 🎖️ **Track Badges**: Monitor achievements and progress

### For Administrators
- 🏢 **Multi-Tenant**: Complete tenant isolation for schools/organizations
- 👤 **User Management**: Manage teachers, parents, and children
- 📊 **Dashboard**: Overview of usage and activity
- 💳 **Subscription Plans**: Built-in subscription management
- 🔒 **Moderation**: Review drawings before public gallery

---

## 🏗️ Architecture

### Tech Stack

**Backend:**
- Node.js + Express + TypeScript
- PostgreSQL database
- JWT authentication
- Multer for file uploads
- Bcrypt for password hashing

**Frontend:**
- React + TypeScript
- Vite build tool
- React Router for navigation
- React Konva for drawing canvas
- Axios for API calls

**Deployment:**
- Docker & Docker Compose
- Nginx for frontend serving
- PostgreSQL in container

---

## 📁 Project Structure

```
splash-sketch-kids/
├── backend/               # Node.js + Express API
│   ├── src/
│   │   ├── config/       # Environment & database config
│   │   ├── core/         # Middleware, errors, validation
│   │   ├── controllers/  # Request handlers
│   │   ├── models/       # Database models
│   │   ├── routes/       # API routes
│   │   ├── services/     # Business logic
│   │   └── utils/        # Helpers & utilities
│   ├── database/         # SQL schemas & migrations
│   └── storage/          # File uploads
├── frontend/             # React SPA
│   ├── src/
│   │   ├── api/          # API client
│   │   ├── components/   # Reusable components
│   │   ├── context/      # State management
│   │   ├── pages/        # Page components
│   │   ├── routes/       # Routing
│   │   └── styles/       # Global CSS
│   └── public/           # Static assets
├── shared/               # Shared TypeScript types
├── docker-compose.yml    # Docker orchestration
└── README.md             # This file
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **PostgreSQL** 15+ ([Download](https://www.postgresql.org/download/))
- **npm** or **yarn**

### Option 1: Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/splash-sketch-kids.git
cd splash-sketch-kids

# Start all services
docker-compose up -d

# The app will be available at:
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
```

### Option 2: Manual Setup

#### 1. Database Setup

```bash
# Create database
createdb splashsketch_kids

# Run schema
psql -d splashsketch_kids -f backend/database/init.sql
```

#### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your database credentials
# nano .env

# Seed demo data
npm run build
node dist/utils/seedData.js

# Start backend server
npm run dev
```

Backend will run on **http://localhost:5000**

#### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start frontend dev server
npm run dev
```

Frontend will run on **http://localhost:3000**

---

## 🔐 Demo Credentials

After seeding the database, use these credentials:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@demo.splashsketch.com | admin123 |
| **Teacher** | teacher@demo.splashsketch.com | teacher123 |
| **Parent** | parent@demo.splashsketch.com | parent123 |

**Child PINs:**
- Emma: `1234`
- Liam: `5678`
- Sophia: `9012`

---

## 📊 Database Schema

### Core Tables

- **tenants**: Organizations (schools, families)
- **users**: Admin, teachers, parents
- **children**: Child profiles
- **classes**: Teacher-managed classes
- **drawing_templates**: Pre-made templates
- **drawings**: Saved artwork
- **challenges**: Drawing challenges
- **badges**: Achievement badges
- **moderation_queue**: Public gallery moderation

### Multi-Tenant Architecture

All tenant data is isolated by `tenant_id`. Every query enforces tenant boundaries to ensure complete data separation.

---

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register-tenant` - Create new organization
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Children
- `GET /api/children` - List children
- `POST /api/children` - Create child
- `GET /api/children/:id` - Get child details
- `PUT /api/children/:id` - Update child
- `DELETE /api/children/:id` - Delete child

### Drawings
- `GET /api/drawings` - List drawings
- `POST /api/drawings` - Create drawing (multipart/form-data)
- `GET /api/drawings/:id` - Get drawing details
- `PUT /api/drawings/:id` - Update drawing
- `DELETE /api/drawings/:id` - Delete drawing

### Templates
- `GET /api/templates` - List templates
- `POST /api/templates` - Create template
- `GET /api/templates/:id` - Get template details

### Challenges
- `GET /api/challenges` - List challenges
- `POST /api/challenges` - Create challenge
- `POST /api/challenges/:id/submit` - Submit drawing to challenge
- `GET /api/challenges/:id/submissions` - Get challenge submissions

### Classes
- `GET /api/classes` - List classes
- `POST /api/classes` - Create class
- `POST /api/classes/:id/children` - Add child to class

### AI
- `GET /api/ai/ideas` - Get drawing ideas
- `GET /api/ai/color-suggestions` - Get color suggestions

---

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test
```

Tests cover:
- Authentication & JWT
- Password hashing
- AI service
- Database models (unit tests recommended)

### Frontend Tests

```bash
cd frontend
npm test
```

---

## 🛡️ Security Features

- ✅ **Password Hashing**: Bcrypt with salt rounds
- ✅ **JWT Authentication**: Secure token-based auth
- ✅ **Rate Limiting**: Prevent brute force attacks
- ✅ **Input Validation**: Joi schema validation
- ✅ **Tenant Isolation**: Complete data separation
- ✅ **Role-Based Access**: Fine-grained permissions
- ✅ **CORS Protection**: Configured origins
- ✅ **Helmet Security**: HTTP headers protection

---

## 🎨 Kid-Safe Design

- 🚫 No external links for child accounts
- 🔒 PIN-based child login (optional)
- 👁️ Teacher/parent moderation
- 🛡️ No chat or direct messaging between children
- ✅ Public gallery requires moderation approval

---

## 📦 Deployment

### Production Build

#### Backend

```bash
cd backend
npm run build
npm start
```

#### Frontend

```bash
cd frontend
npm run build
# Serve the dist/ folder with Nginx or any static host
```

### Hosting Recommendations

**Backend:**
- Render
- Heroku
- DigitalOcean App Platform
- Railway

**Frontend:**
- Vercel
- Netlify
- Cloudflare Pages

**Database:**
- Render PostgreSQL
- AWS RDS
- DigitalOcean Managed Database

### Environment Variables (Production)

**Backend `.env`:**
```env
NODE_ENV=production
PORT=5000
DATABASE_URL=your_production_database_url
JWT_SECRET=your_super_secure_random_secret_key
CORS_ORIGIN=https://your-frontend-domain.com
```

**Frontend `.env`:**
```env
VITE_API_URL=https://your-backend-domain.com/api
```

---

## 🚧 Roadmap & Next Steps

### Phase 1: Core Features (Complete ✅)
- Multi-tenant architecture
- Drawing canvas with React Konva
- Templates & challenges
- Gallery & moderation
- Subscription management

### Phase 2: Enhancements (Future)
- [ ] Real AI integration (OpenAI DALL-E, etc.)
- [ ] Advanced canvas tools (shapes, text, stickers)
- [ ] Real-time collaboration (multiple kids drawing together)
- [ ] Mobile apps (React Native)
- [ ] Offline mode with sync
- [ ] Advanced analytics & reporting
- [ ] Parent/teacher messaging
- [ ] Video tutorials & guided lessons
- [ ] Export to PDF/print
- [ ] Social sharing (with moderation)

### Phase 3: Advanced Features
- [ ] AI-powered drawing suggestions
- [ ] Animation tools
- [ ] 3D drawing mode
- [ ] Virtual exhibitions
- [ ] Gamification & leaderboards

---

## 🤝 Contributing

This is a demo project. For production use, consider:

1. **Enhanced Security**: Additional penetration testing
2. **Scalability**: Load balancing, caching (Redis)
3. **Monitoring**: Error tracking (Sentry), analytics
4. **Backup**: Automated database backups
5. **CDN**: Asset delivery optimization
6. **Compliance**: COPPA, GDPR, kid-safety regulations

---

## 📄 License

MIT License - see LICENSE file for details.

---

## 🙏 Acknowledgments

- **React Konva** for the canvas library
- **Express** for the backend framework
- **PostgreSQL** for the robust database
- **Vite** for lightning-fast builds

---

## 📧 Support

For questions or issues:
- Open an issue on GitHub
- Contact: support@splashsketch.com (demo)

---

## 🎉 Self Code Review

### Security
✅ **Strong**: Multi-layer authentication, tenant isolation, password hashing, JWT tokens, rate limiting
⚠️ **Consideration**: Add 2FA for admin accounts in production

### Scalability
✅ **Strong**: Multi-tenant architecture, indexed database queries, stateless API
⚠️ **Consideration**: Add Redis caching for frequently accessed data (templates, challenges)

### Code Structure
✅ **Strong**: Clean separation of concerns, TypeScript for type safety, modular architecture
✅ **Strong**: Reusable components, centralized API client, context-based state

### Kid-Safety
✅ **Strong**: No direct child-to-child communication, moderation system, PIN protection
✅ **Strong**: Public gallery requires approval, parent/teacher oversight

---

## 🧪 Testing Checklist

### Authentication & Roles
- [x] User registration creates tenant
- [x] Login with correct credentials
- [x] JWT token validation
- [x] Role-based route protection

### Tenant Isolation
- [x] Users can only access their tenant's data
- [x] Children belong to specific tenants
- [x] Drawings are tenant-scoped

### Drawing Canvas
- [x] Draw with pen tool
- [x] Change colors and brush size
- [x] Undo/clear functionality
- [x] Save drawing to gallery

### Permissions
- [x] Teachers can manage classes
- [x] Parents see only their children
- [x] Children have limited UI

### Challenges
- [x] Create challenges
- [x] Submit drawings to challenges
- [x] Teacher review/approve submissions

### Moderation
- [x] Drawings can be marked for public gallery
- [x] Moderation queue system works

### Subscriptions
- [x] Plans are defined
- [x] Tenant has subscription

---

## 🚀 Git Setup & Deployment

```bash
# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Complete SplashSketchKids platform with multi-tenant architecture, drawing canvas, templates, challenges, and role-based dashboards"

# Set main branch
git branch -M main

# Create GitHub repository (using gh CLI)
gh repo create splash-sketch-kids --public --source=. --remote=origin

# Push to GitHub
git push -u origin main
```

---

**Built with ❤️ for creative kids everywhere! 🎨**
