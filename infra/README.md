# Infrastructure helpers

Docker Compose provisions PostgreSQL 16, Redis 7, the FastAPI ingest service, NestJS API, and Next.js PWA. The API container runs `prisma db push` followed by the idempotent Prisma seed before booting.
