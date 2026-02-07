# Home Services Marketplace

## Overview
A full-stack home services marketplace application built with Express + React (Vite). Customers can request services (plumbing, electrical, etc.) and workers can accept and complete jobs. Includes AI chat, image generation, and audio features via OpenAI integration.

## Tech Stack
- **Backend**: Express 5, TypeScript, tsx
- **Frontend**: React 18, Vite, TailwindCSS, shadcn/ui (Radix UI)
- **Database**: PostgreSQL (Neon-backed via Replit), Drizzle ORM
- **Auth**: Replit Auth (passport + openid-client)
- **AI**: OpenAI integrations (chat, image, audio)
- **State Management**: TanStack React Query

## Project Structure
- `server/` - Express backend
  - `server/index.ts` - Entry point
  - `server/db.ts` - Database connection
  - `server/storage.ts` - Data access layer
  - `server/routes.ts` - API routes
  - `server/replit_integrations/` - Replit integrations (auth, chat, image, audio)
- `client/` - React frontend (Vite)
- `shared/` - Shared types and schema (Drizzle schema)
- `script/` - Build scripts

## Key Configuration
- Frontend bound to port 5000
- Database via DATABASE_URL env var
- AI features require AI_INTEGRATIONS_OPENAI_API_KEY env var (lazy-loaded, app works without it)

## Recent Changes
- 2026-02-07: Migrated from Replit Agent to Replit environment
  - Installed npm dependencies
  - Provisioned PostgreSQL database
  - Fixed OpenAI client initialization to use lazy loading (prevents crash when API key not set)
