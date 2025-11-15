/**
 * Header Component
 * Displays app title and reset button
 */

import React from 'react';

export const Header = ({ onReset }) => {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8">
      <div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
          Portfolio Calculator
        </h1>
        <p className="text-slate-400 mt-2 text-xs sm:text-sm md:text-base">Track your trading journey & plan your growth</p>
      </div>
      <button
        onClick={onReset}
        className="group relative px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/50 rounded-lg text-sm font-semibold transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-red-500/20 w-full sm:w-auto"
      >
        <span className="relative z-10">Reset All</span>
      </button>
    </div>
  );
};
