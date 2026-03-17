# HydroElite Coaching - Frontend Deployment Guide

## Environment Variables

Create a `.env` file in the frontend root:

```bash
# Development
VITE_API_URL=http://localhost:5000/api

# Production (Render/Vercel)
VITE_API_URL=https://your-backend-url.com/api
```

## Build Commands

```bash
# Install dependencies
npm install

# Development
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

## Deployment Platforms

### Vercel (Recommended for Frontend)

1. Connect your GitHub repo to Vercel
2. Set environment variable: `VITE_API_URL`
3. Deploy!

### Render (Alternative)

1. Create a Static Site
2. Build Command: `npm run build`
3. Publish Directory: `dist`
4. Add environment variable: `VITE_API_URL`

## File Structure

```
frontend/src/
├── components/
│   ├── ErrorBoundary.jsx      # Production error handling
│   ├── PublicLayout.jsx       # Nav + Footer wrapper
│   └── AdminDashboard.jsx     # Admin interface
├── pages/
│   ├── Home.jsx               # Landing page
│   ├── PublicSessions.jsx     # Swimming sessions
│   ├── PublicShop.jsx         # Swim gear shop
│   └── PublicGalas.jsx        # Competitions
├── utils/
│   ├── api.js                 # API client
│   └── whatsapp.js            # WhatsApp link generator
├── App.jsx                    # Router configuration
├── main.jsx                   # Entry point
└── index.css                  # Tailwind styles
```

## WhatsApp Configuration

Coach number is hardcoded in `src/utils/whatsapp.js`:
- Number: `254718352708` (0718352708)

## Backend API Endpoints

The frontend expects these public endpoints:
- `GET /api/sessions` - List active sessions
- `GET /api/products` - List available products
- `GET /api/galas` - List active galas

## Mobile-First Design

All pages are optimized for:
- Mobile (375px+)
- Tablet (768px+)
- Desktop (1024px+)

## Error Handling

The app includes:
1. ErrorBoundary - Catches React errors
2. API error handling - Shows retry UI
3. Image fallbacks - Shows placeholder on error
