# Portfolio Calculator

A React + Vite project with Tailwind CSS.

## Tech Stack

- **React** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework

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

## Project Structure

```
portfolio-calculator/
├── src/
│   ├── App.jsx          # Main app component
│   ├── main.jsx         # App entry point
│   └── index.css        # Global styles with Tailwind imports
├── public/              # Static assets
├── postcss.config.js    # PostCSS configuration
└── vite.config.js       # Vite configuration
```

## Tailwind CSS

This project uses Tailwind CSS v4. Tailwind is imported in `src/index.css` using:

```css
@import "tailwindcss";
```

You can customize Tailwind by modifying the CSS file or creating a `tailwind.config.js` file if needed.
