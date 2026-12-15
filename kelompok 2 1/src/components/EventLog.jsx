import React from 'react';
import { Terminal, Trash2 } from 'lucide-react';

export default function EventLog({ logs, onClearLog }) {
  const getLogBadge = (type) => {
    switch (type) {
      case 'CREATE':
        return { label: 'CREATE', bg: 'var(--color-new)' };
      case 'STATE':
        return { label: 'STATE', bg: 'var(--color-ready)' };
      case 'SCHEDULE':
        return { label: 'DISPATCH', bg: 'var(--color-running)' };
      case 'TICK':
        return { label: 'CPU TICK', bg: '#FFD84D' };
      case 'IO':
        return { label: 'I/O EVENT', bg: 'var(--color-waiting)' };
      case 'SWITCH':
        return { label: 'CONTEXT SW', bg: '#C9B8FF' };
      case 'TERMINATE':
        return { label: 'TERMINATED', bg: 'var(--color-terminated)' };
      default:
        return { label: 'SYSTEM', bg: '#ECE8DC' };
    }
  };

  return (
    <div className="neo-card">
      <div className="neo-card-header">
        <h2 className="neo-card-title">
          <Terminal size={20} />
          <span>Simulation Event Log</span>
        </h2>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span className="neo-badge" style={{ backgroundColor: '#ECE8DC' }}>
            {logs.length} Catatan
          </span>
          <button
            type="button"
            className="neo-btn neo-btn-sm"
            onClick={onClearLog}
            title="Hapus tampilan riwayat log (tidak mereset simulasi)"
          >
            <Trash2 size={14} /> CLEAR LOG
          </button>
        </div>
      </div>

      <div className="log-container">
        {logs.length > 0 ? (
          logs.map((log) => {
            const badge = getLogBadge(log.type);

            return (
              <div key={log.id} className="log-entry">
                <span className="log-time">[{log.time}]</span>
                <span
                  className="neo-badge"
                  style={{
                    backgroundColor: badge.bg,
                    padding: '0.1rem 0.4rem',
                    fontSize: '0.7rem'
                  }}
                >
                  {badge.label}
                </span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--text-muted)'
                  }}
                >
                  Langkah #{log.step}
                </span>
                <span style={{ flex: 1, wordBreak: 'break-word' }}>
                  {log.message}
                </span>
              </div>
            );
          })
        ) : (
          <div
            style={{
              padding: '1.5rem',
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: '0.85rem',
              fontStyle: 'italic'
            }}
          >
            Log kosong. Jalankan langkah simulasi untuk melihat aktivitas event.
          </div>
        )}
      </div>
    </div>
  );
}
