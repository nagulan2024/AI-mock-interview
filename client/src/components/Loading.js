import React from 'react';

export default function Loading({ fullPage = true, message = 'Loading...' }) {
  return (
    <div style={{
      ...(fullPage && { minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }),
      gap: 16, padding: 40,
    }}>
      <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
      <p style={{ color: 'var(--muted)', fontFamily: 'var(--font-mono)', fontSize: 13 }}>{message}</p>
    </div>
  );
}
