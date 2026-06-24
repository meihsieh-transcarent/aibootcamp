# Transcarent Member Portal

Consumer-facing health portal for Transcarent plan members.

Built with React 18 + Vite + TypeScript. Uses the UCL design system (semantic CSS tokens). All data is local mock data — no backend or environment variables required.

## Getting started

```bash
npm install
npm run dev
```

Opens at [http://localhost:5174](http://localhost:5174).

## Pages

| Route | Description |
|---|---|
| `/` | Home — insurance card, deductible progress, recent claims, care navigator banner |
| `/coverage` | Benefits by category with progress bars |
| `/claims` | Personal claims history with expandable cost breakdown |
| `/find-care` | Provider search with specialty filters |
| `/account` | Profile, member ID card, support actions |
| `/care` | Chat with care navigator Sarah Mitchell |

## Stack

- React 18 + React Router v6
- TypeScript
- Vite
- CSS Modules
- UCL design tokens (`src/styles/tokens.css`)
- Mock data store (`src/store/memberData.ts`) — seeded for member James Hartwell (TC-100001)
