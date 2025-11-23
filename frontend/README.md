# SplashSketchKids Frontend

React + TypeScript frontend for SplashSketchKids drawing platform.

## Features

- Role-specific dashboards (Admin, Teacher, Parent, Child)
- Drawing canvas with React Konva
- Template browser
- Gallery view
- Challenges system
- Kid-friendly UI

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
cd frontend
npm install
```

### Configuration

Create a `.env` file:

```bash
cp .env.example .env
```

### Development

```bash
npm run dev
```

Frontend will start on http://localhost:3000

### Build

```bash
npm run build
```

## Project Structure

```
frontend/
├── src/
│   ├── api/           # API client functions
│   ├── components/    # Reusable components
│   ├── context/       # React context providers
│   ├── pages/         # Page components
│   ├── routes/        # Routing configuration
│   ├── styles/        # Global styles
│   └── main.tsx       # Entry point
└── public/            # Static assets
```
