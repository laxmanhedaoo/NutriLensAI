# NutriLens AI

AI-powered Food & Nutrition Intelligence.

Understand what's on your plate, estimate its nutritional value, and make better food decisions.

## Project Overview

NutriLens AI helps users track their meals by uploading a food photograph. It identifies Indian food items, estimates portions, and calculates nutritional values.

## Key Features

- Upload or capture a meal photo.
- Identify individual Indian food items.
- Estimate portion sizes.
- Calculate calories, protein, carbohydrates, fat, and fibre.
- Review and correct food items and portions.
- View daily nutrition summaries.

## Technology Stack

- Next.js 15
- TypeScript
- Tailwind CSS
- shadcn/ui
- PostgreSQL
- Prisma
- Gemini or OpenAI Vision

## Prerequisites

- Node.js
- npm
- PostgreSQL installed and running locally
- AI provider API key

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create `.env.local`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/nutrilens"
AI_API_KEY="your-api-key"
```

Use the appropriate environment variable for the selected AI provider.

### 3. Set up the database

```bash
npx prisma migrate dev
npx prisma db seed
```

### 4. Start the application

```bash
npm run dev
```

Open http://localhost:3000.

## Project Documentation

- `Product.md` — Product requirements and MVP scope.
- `TechStack.md` — Technologies and project structure.
- `Design.md` — UI/UX guidelines.
- `Database.md` — Database design.
- `GuardRails.md` — Security, safety, and project constraints.
- `CLAUDE.md` — Instructions for AI coding agents.

## Important

- Nutrition values are calculated using a trusted reference dataset.
- AI identifies food and estimates portions; it does not generate nutrition values.
- All nutritional values are estimates, not exact measurements.
- This is a prototype MVP built for learning and demonstration.