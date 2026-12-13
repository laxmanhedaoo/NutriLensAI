# TechStack.md — NutriLens AI (Mobile-First PWA Demo)

## 1. Core Stack

- **Framework:** Next.js 15 (App Router) + TypeScript (`strict: true`) — single repository for mobile-first UI and backend API routes.
- **Styling & UI:** Tailwind CSS + shadcn/ui — mobile-first layout (`max-w-md mx-auto`), bottom sheets, and touch-friendly controls.
- **Validation:** Zod — validate API inputs, environment variables, and structured AI vision outputs.
- **Database:** PostgreSQL (installed and running locally).
- **ORM:** Prisma — schema management, migrations, and database access through Prisma Client.
- **Database Configuration:** Use `DATABASE_URL` in `.env.local`. No Docker or separate connection-pooling service.
- **Image Handling:** Browser-side compression using `browser-image-compression` before upload. Use temporary local storage for the demo.
- **AI Vision Provider:** Gemini or OpenAI Vision SDK behind a `FoodRecognitionProvider` interface, using structured JSON outputs.
- **Nutrition Reference:** Seeded Indian food dataset based on an IFCT / NIN subset, covering roti, dal, rice, sabzi, idli, dosa, poha, biryani, chaat, and snacks.

## 2. Folder Structure

```text
nutrilens-ai/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── analyze-meal/
│   │   │   └── meals/
│   │   └── page.tsx
│   ├── components/
│   │   ├── CameraCapture.tsx
│   │   ├── DishEditor.tsx
│   │   └── DailySummary.tsx
│   ├── domain/
│   │   ├── types.ts
│   │   ├── schemas.ts
│   │   └── calculator.ts
│   ├── services/
│   │   ├── MealAnalysisService.ts
│   │   └── DailyLogService.ts
│   ├── interfaces/
│   │   └── FoodRecognitionProvider.ts
│   └── providers/
│       └── VisionFoodProvider.ts
├── public/
├── .env.example
├── package.json
└── ...
```

## 3. Development Guidelines

- Keep the implementation simple and suitable for a 2-hour prototype.
- Use Prisma Client directly; avoid unnecessary repository abstractions.
- Keep nutrition calculations deterministic using the trusted nutrition dataset.
- AI should identify food items and estimate portions only.
- Keep API routes thin and business logic in services.
- Build one feature at a time.