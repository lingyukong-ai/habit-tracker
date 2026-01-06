# Habit Tracker PWA

A modern, glassmorphism-styled Progressive Web App for tracking daily habits and building positive routines.

## Features

- 🎯 **Binary & Countable Habits** - Track yes/no habits or count-based goals
- 📅 **Daily & Weekly Scheduling** - Flexible frequency options
- 🔥 **Streak Tracking** - Stay motivated with streak counts
- 📊 **Statistics** - View your completion rates and patterns
- 🌙 **Dark/Light Mode** - Beautiful glassmorphism design in both themes
- 📱 **PWA** - Install as an app on any device
- 💾 **Offline First** - All data stored locally with IndexedDB
- 🔔 **Daily Reminders** - Get notified about pending habits

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v4
- **Storage**: IndexedDB (via idb)
- **PWA**: vite-plugin-pwa with Workbox
- **Icons**: Lucide React

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── ui/          # Reusable UI components
│   ├── habits/      # Habit-specific components
│   ├── layout/      # Layout components
│   └── stats/       # Statistics components
├── pages/           # Page components
├── hooks/           # Custom React hooks
├── lib/             # Core utilities (db, storage)
├── context/         # React Context providers
├── styles/          # Global CSS
├── types/           # TypeScript types
└── utils/           # Utility functions
```

## PWA Installation

1. Open the app in Chrome, Edge, or Safari
2. Click the install button in the address bar
3. Or use "Add to Home Screen" on mobile

## License

MIT
