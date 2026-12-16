import React, { useRef } from 'react';

export const Header = ({
  user,
  syncMeta,
  onSignOut,
  onExportBackup,
  onImportBackup,
}) => {
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await onImportBackup(text);
    } catch (err) {
      alert(err.message || 'Invalid backup file');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-5 sm:mb-6">
      <div>
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
            Portfolio Calculator
          </h1>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
              syncMeta?.hasPendingWrites
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                : syncMeta?.fromCache
                ? 'bg-slate-700/60 text-slate-300 border-slate-600'
                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                syncMeta?.hasPendingWrites
                  ? 'bg-amber-400 animate-pulse'
                  : syncMeta?.fromCache
                  ? 'bg-slate-400'
                  : 'bg-emerald-400'
              }`}
            />
            {syncMeta?.hasPendingWrites ? 'Syncing…' : syncMeta?.fromCache ? 'Offline Cache' : 'Synced'}
          </span>
        </div>
        <p className="text-slate-400 mt-1 text-xs sm:text-sm">
          Track your trading plans, journal, and growth across devices
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full lg:w-auto justify-between lg:justify-end">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExportBackup}
            className="px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/70 text-xs sm:text-sm font-medium transition-colors"
            title="Export all plans as JSON"
          >
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/70 text-xs sm:text-sm font-medium transition-colors"
            title="Import plans from JSON backup"
          >
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {user && (
          <div className="flex items-center gap-2.5 pl-2 border-l border-slate-700/60">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User'}
                className="w-8 h-8 rounded-full border border-slate-600"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-xs font-bold text-cyan-300">
                {(user.displayName || user.email || 'U')[0].toUpperCase()}
              </div>
            )}
            <div className="hidden sm:block text-left">
              <div className="text-xs font-medium text-slate-200 leading-tight max-w-[140px] truncate">
                {user.displayName || 'Trader'}
              </div>
              <div className="text-[11px] text-slate-400 leading-tight max-w-[140px] truncate">
                {user.email}
              </div>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 text-xs font-semibold transition-colors"
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
