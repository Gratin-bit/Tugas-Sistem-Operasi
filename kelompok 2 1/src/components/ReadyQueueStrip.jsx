import React from 'react';
import { ListOrdered, ArrowRight } from 'lucide-react';

export default function ReadyQueueStrip({ readyQueue, processes, onSelectProcess }) {
  const queueProcesses = readyQueue.map((pid) => {
    const proc = processes.find((p) => p.pid === pid);
    return proc || { pid, name: `PID ${pid}` };
  });

  return (
    <div className="queue-strip">
      <div className="queue-label">
        <ListOrdered size={18} />
        <span>Antrean READY (FIFO):</span>
      </div>

      {queueProcesses.length > 0 ? (
        <div className="queue-items">
          <span
            className="neo-badge"
            style={{ backgroundColor: '#FFD84D', fontSize: '0.72rem' }}
          >
            HEAD (Depan)
          </span>

          {queueProcesses.map((p, idx) => (
            <React.Fragment key={p.pid}>
              <div
                className="queue-node"
                onClick={() => onSelectProcess && onSelectProcess(p.pid)}
                style={{ cursor: 'pointer' }}
                title={`Posisi #${idx + 1} - Klik untuk melihat PCB`}
              >
                #{p.pid} {p.name}
              </div>
              {idx < queueProcesses.length - 1 && (
                <ArrowRight size={14} strokeWidth={2.5} />
              )}
            </React.Fragment>
          ))}

          <span
            className="neo-badge"
            style={{ backgroundColor: '#ECE8DC', fontSize: '0.72rem' }}
          >
            TAIL (Belakang)
          </span>
        </div>
      ) : (
        <div
          style={{
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
            fontStyle: 'italic',
            padding: '0.2rem 0'
          }}
        >
          Antrean READY kosong. Tidak ada process yang menunggu giliran CPU saat ini.
        </div>
      )}
    </div>
  );
}
