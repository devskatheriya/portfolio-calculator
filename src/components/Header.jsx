import React, { useEffect, useRef, useState } from 'react';

export const Header = ({
  user,
  syncMeta,
  onSignOut,
  onExportBackup,
  onImportBackup,
  onLogTrade,
  hasActivePlan = false,
}) => {
  const fileInputRef = useRef(null);
  const menuRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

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
    <header className="flex items-center justify-between gap-3 mb-5 sm:mb-6">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-white">
            Portfolio <span className="text-emerald-400">Calculator</span>
          </h1>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
              syncMeta?.hasPendingWrites
                ? 'bg-amber-500/10 text-amber-300 border-amber-500/25'
                : syncMeta?.fromCache
                ? 'bg-slate-800/80 text-slate-300 border-slate-700'
                : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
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
            {syncMeta?.hasPendingWrites ? 'Syncing…' : syncMeta?.fromCache ? 'Offline' : 'Synced'}
          </span>
        </div>
        <p className="text-slate-400 mt-0.5 text-xs sm:text-sm hidden sm:block">
          Track your trading plans, journal, and growth across devices
        </p>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {hasActivePlan && onLogTrade && (
          <button
            type="button"
            onClick={onLogTrade}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm shadow-lg shadow-emerald-500/15 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
            </svg>
            Log Trade
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleFileChange}
          className="hidden"
        />

        {user && (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2.5 p-1.5 sm:pr-3 rounded-xl bg-slate-900/70 hover:bg-slate-800/90 border border-slate-700/60 transition-colors cursor-pointer"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-8 h-8 rounded-lg border border-slate-600/80 object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-300">
                  {(user.displayName || user.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <div className="hidden md:block text-left">
                <div className="text-xs font-medium text-slate-200 leading-tight max-w-[130px] truncate">
                  {user.displayName || 'Trader'}
                </div>
                <div className="text-[11px] text-slate-400 leading-tight max-w-[130px] truncate">
                  {user.email}
                </div>
              </div>
              <svg
                className={`w-4 h-4 text-slate-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
              </svg>
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 rounded-xl bg-[#0d1424] border border-slate-600/80 ring-1 ring-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.85)] py-1.5 z-50"
              >
                <div className="px-3.5 py-2 border-b border-slate-800 md:hidden">
                  <div className="text-xs font-medium text-slate-200 truncate">
                    {user.displayName || 'Trader'}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onExportBackup();
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs sm:text-sm text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 transition-colors"
                >
                  <svg className="w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
                  </svg>
                  Export JSON Backup
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    fileInputRef.current?.click();
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs sm:text-sm text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 transition-colors"
                >
                  <svg className="w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M17 8l-5-5-5 5M12 3v12" />
                  </svg>
                  Import JSON Backup
                </button>

                <div className="my-1 border-t border-slate-800" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onSignOut();
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs sm:text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2.5 transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
                  </svg>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
