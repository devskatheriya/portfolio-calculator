/**
 * Trading Table Component
 * Displays editable trading data in a table format
 */

import React from 'react';
import { formatCurrency, formatTradingDate } from '../utils/formatters';

export const TradingTable = ({ rows, onCellEdit }) => {
  if (!rows || !rows.length) return null;

  const editableFields = ['used', 'profit', 'takeOut'];

  return (
    <div className="bg-slate-800/30 backdrop-blur-md rounded-2xl p-6 border border-slate-700/50 shadow-2xl">
      <h2 className="text-xl font-semibold text-slate-200 mb-6 flex items-center gap-2">
        <span className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full"></span>
        Trading Journal
      </h2>
      <div className="overflow-x-auto rounded-xl border border-slate-700/50">
        <table className="w-full text-sm">
          <thead className="bg-slate-900/80 backdrop-blur-sm sticky top-0">
            <tr>
              <th className="px-4 py-3 text-left text-slate-300 font-semibold border-b border-slate-700/50">Day</th>
              <th className="px-4 py-3 text-left text-slate-300 font-semibold border-b border-slate-700/50">Date</th>
              <th className="px-4 py-3 text-right text-slate-300 font-semibold border-b border-slate-700/50">Used Capital</th>
              <th className="px-4 py-3 text-right text-slate-300 font-semibold border-b border-slate-700/50">Profit</th>
              <th className="px-4 py-3 text-right text-slate-300 font-semibold border-b border-slate-700/50">Take Home</th>
              <th className="px-4 py-3 text-right text-slate-300 font-semibold border-b border-slate-700/50">Final Capital</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr 
                key={row.day} 
                className="border-b border-slate-700/30 hover:bg-slate-700/20 transition-colors"
              >
                <td className="px-4 py-3 text-slate-300">{row.day}</td>
                <td className="px-4 py-3 text-slate-400 text-xs">{formatTradingDate(row.date)}</td>
                {editableFields.map((field) => (
                  <td key={field} className="px-4 py-3">
                    <input
                      type="number"
                      defaultValue={Math.floor(row[field])}
                      className="w-full px-3 py-2 bg-slate-900/50 text-white rounded-lg border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all text-right font-mono"
                      onBlur={(e) => onCellEdit(index, field, e.target.value)}
                    />
                  </td>
                ))}
                <td className="px-4 py-3 text-right text-emerald-400 font-semibold font-mono">
                  {formatCurrency(row.final)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
