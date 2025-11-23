# SplashSketchKids Backend

Node.js + Express + TypeScript backend API for SplashSketchKids.

## Features

- Multi-tenant architecture with complete data isolation
- Role-based access control (platform admin, tenant admin, teacher, parent, child)
- RESTful API with comprehensive endpoints
- PostgreSQL database with optimized queries
- JWT-based authentication
- File upload support for drawings and templates
- Rate limiting and security features

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- npm or yarn

### Installation

```bash
cd backend
npm install
```

### Configuration

Create a `.env` file:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials and secrets.

### Database Setup

```bash
# Create database
createdb splashsketch_kids

# Run migrations
psql -d splashsketch_kids -f database/init.sql

# Seed demo data
npm run build
node dist/utils/seedData.js
```

### Development

```bash
npm run dev
```

Server will start on http://localhost:5000

### Testing

```bash
npm test
```

## API Documentation

See main README.md for complete API documentation.

## Project Structure

```
backend/
├── src/
│   ├── config/        # Configuration files
│   ├── core/          # Core utilities (errors, middleware)
│   ├── controllers/   # Request handlers
│   ├── models/        # Data access layer
│   ├── routes/        # API routes
│   ├── services/      # Business logic
│   ├── utils/         # Helper functions
│   └── index.ts       # Entry point
├── database/          # SQL schemas
└── storage/           # File uploads
```
