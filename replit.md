# SmartBiz AI — Mobile App

An AI-powered business management app for entrepreneurs, SMEs, and enterprises. Built with Expo React Native.

## Architecture

- **Frontend**: Expo Router (React Native) on port 8081
- **Backend**: Express.js on port 5000
- **AI**: OpenAI via Replit AI Integrations (no API key needed)
- **Storage**: AsyncStorage for local persistence
- **State**: React Query for server state, useState for local state

## Features

1. **Home Dashboard** — KPI cards, chatbot activity stats, quick actions, AI recommendation of the day
2. **Chatbot AI** — OpenAI-powered chat interface + bot configuration (name, tone, channels)
3. **Content Generator** — AI-generated emails, social posts, and ad copy
4. **Analytics** — Revenue charts, acquisition channels, top products, chatbot performance
5. **Settings + Plans** — Company settings, notifications, security + Starter/Pro/Enterprise pricing

## Design System

- Dark theme: `#050810` primary, `#0D1117` surface, `#111827` cards
- Accent: `#00D4AA` (teal) and `#6C63FF` (violet)
- Fonts: SpaceGrotesk (headings), DM Sans (body)
- Liquid glass tab bar on iOS 26+

## API Routes

- `POST /api/chat` — AI chatbot response (uses gpt-5.1)
- `POST /api/generate` — Content generation (email/social/ads)

## Environment Variables

- `AI_INTEGRATIONS_OPENAI_API_KEY` — Auto-set by Replit integration
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — Auto-set by Replit integration
- `EXPO_PUBLIC_DOMAIN` — Auto-set by Expo dev server

## Running

- `npm run server:dev` — Start backend
- `npm run expo:dev` — Start frontend (Expo dev server)
