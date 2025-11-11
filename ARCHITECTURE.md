# Architecture Overview

## Data Flow

```
User Interaction
    ↓
Components (UI Layer)
    ↓
Custom Hook (Business Logic)
    ↓
Services (Data Layer)
    ↓
localStorage / API
```

## Layer Responsibilities

### 1. **Components** (`src/components/`)
**Purpose**: Presentational UI components
- Receive props from parent
- Handle user interactions
- Emit events/callbacks
- No business logic
- Examples: `Header`, `InputForm`, `Summary`, `CapitalChart`, `TradingTable`

### 2. **Hooks** (`src/hooks/`)
**Purpose**: Business logic and state management
- Encapsulate complex logic
- Manage component state
- Coordinate between services and components
- Reusable across components
- Example: `usePortfolioCalculator`

### 3. **Services** (`src/services/`)
**Purpose**: Data operations and external APIs
- Abstract data persistence
- Handle errors
- Provide consistent API
- Easy to swap implementations
- Example: `storageService` (localStorage operations)

### 4. **Utils** (`src/utils/`)
**Purpose**: Pure utility functions
- No side effects
- Pure functions
- Reusable helpers
- Examples: `dateUtils`, `formatters`

### 5. **Constants** (`src/constants/`)
**Purpose**: Configuration and constants
- Magic numbers/strings
- Configuration values
- Easy to maintain

## Benefits of This Structure

1. **Maintainability**: Easy to find and update code
2. **Testability**: Each layer can be tested independently
3. **Reusability**: Components and hooks can be reused
4. **Scalability**: Easy to add new features
5. **Separation of Concerns**: Clear boundaries between layers
6. **Team Collaboration**: Multiple developers can work on different layers

## Example: Adding a New Feature

### Scenario: Add export to CSV functionality

1. **Service Layer**: Add `exportService.js` in `services/`
   ```javascript
   export const exportToCSV = (data) => { ... }
   ```

2. **Hook Layer**: Add method to `usePortfolioCalculator`
   ```javascript
   const exportData = useCallback(() => {
     exportToCSV(result.actual.rows);
   }, [result]);
   ```

3. **Component Layer**: Add button in `Summary.jsx`
   ```jsx
   <button onClick={exportData}>Export CSV</button>
   ```

This keeps concerns separated and makes the codebase maintainable.

