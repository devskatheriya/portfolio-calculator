# Portfolio Calculator

A React + Vite project with Tailwind CSS for portfolio calculation and trading journal.

## Project Structure

This project follows a clean architecture pattern with separation of concerns:

```
src/
├── components/          # UI Components (Presentation Layer)
│   ├── Header.jsx       # App header with reset button
│   ├── InputForm.jsx    # Form inputs for parameters
│   ├── Summary.jsx      # Summary statistics display
│   ├── CapitalChart.jsx # Chart visualization component
│   ├── TradingTable.jsx # Editable trading data table
│   └── index.js         # Barrel export for components
│
├── hooks/               # Custom React Hooks (Business Logic)
│   └── usePortfolioCalculator.js  # Main portfolio calculation logic
│
├── services/            # Data Services (Data Layer)
│   └── storageService.js  # localStorage operations
│
├── utils/               # Utility Functions
│   ├── dateUtils.js     # Date and trading day calculations
│   └── formatters.js    # Number and currency formatting
│
├── constants/           # Application Constants
│   └── index.js         # Constants and configuration
│
├── App.jsx              # Main App component (Orchestrator)
├── main.jsx             # Application entry point
└── index.css            # Global styles with Tailwind
```

## Architecture Pattern

### **Separation of Concerns**

1. **Services Layer** (`services/`)
   - Handles all data persistence (localStorage)
   - Abstracted data operations
   - Easy to swap with API calls later

2. **Utils Layer** (`utils/`)
   - Pure functions
   - No side effects
   - Reusable across the application

3. **Hooks Layer** (`hooks/`)
   - Business logic encapsulation
   - State management
   - Reusable logic that can be shared

4. **Components Layer** (`components/`)
   - Presentational components
   - Focused on UI rendering
   - Receive props, emit events

5. **Constants** (`constants/`)
   - Configuration values
   - Magic numbers and strings
   - Easy to maintain and update

## Key Features

- **Clean Architecture**: Separated concerns for maintainability
- **Reusable Components**: Modular UI components
- **Custom Hooks**: Encapsulated business logic
- **Type Safety**: Well-documented functions with JSDoc
- **Local Storage**: Persistent data storage
- **Responsive Design**: Tailwind CSS for modern UI

## Getting Started

### Install Dependencies

```bash
npm install
```

### Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Tech Stack

- **React** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Recharts** - Charting library

## Code Patterns

### Component Pattern
- Functional components with hooks
- Props-based communication
- Single responsibility principle

### Service Pattern
- Abstracted data operations
- Error handling
- Consistent API

### Hook Pattern
- Encapsulated business logic
- Reusable state management
- Side effect handling

## Adding New Features

1. **New UI Component**: Add to `components/` and export from `index.js`
2. **New Utility**: Add to `utils/` with proper JSDoc
3. **New Service**: Add to `services/` following the existing pattern
4. **New Hook**: Add to `hooks/` for reusable logic

## Tailwind CSS

This project uses Tailwind CSS v4. Tailwind is imported in `src/index.css` using:

```css
@import "tailwindcss";
```

You can customize Tailwind by modifying the CSS file or creating a `tailwind.config.js` file if needed.
