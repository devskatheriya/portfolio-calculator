import React, { useRef } from 'react';
import { Row } from './ui';

export const BackupActions = ({ onExport, onImport, onSignOut }) => {
  const fileRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await onImport(await file.text());
    } catch (err) {
      alert(err.message || 'Invalid backup file');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <>
      <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleFile} className="hidden" />
      {onExport && <Row label="Export backup" onClick={onExport} />}
      <Row label="Import backup" onClick={() => fileRef.current?.click()} />
      {onSignOut && <Row label="Sign out" onClick={onSignOut} />}
    </>
  );
};
