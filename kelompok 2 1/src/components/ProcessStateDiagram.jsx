import React from 'react';
import { GitCommit, ArrowRight } from 'lucide-react';

export default function ProcessStateDiagram({ processes, runningPid, onSelectProcess }) {
  // Kelompokkan process berdasarkan state
  const stateBuckets = {
    NEW: processes.filter((p) => p.state === 'NEW'),
    READY: processes.filter((p) => p.state === 'READY'),
    RUNNING: processes.filter((p) => p.state === 'RUNNING'),
    WAITING: processes.filter((p) => p.state === 'WAITING'),
    TERMINATED: processes.filter((p) => p.state === 'TERMINATED')
  };

  const statesConfig = [
    {
      key: 'NEW',
      title: '1. NEW',
      desc: 'Process baru dibuat',
      color: 'var(--color-new)',
      count: stateBuckets.NEW.length,
      processes: stateBuckets.NEW
    },
    {
      key: 'READY',
      title: '2. READY',
      desc: 'Siap di antrean CPU',
      color: 'var(--color-ready)',
      count: stateBuckets.READY.length,
      processes: stateBuckets.READY
    },
    {
      key: 'RUNNING',
      title: '3. RUNNING',
      desc: 'Sedang dieksekusi CPU',
      color: 'var(--color-running)',
      count: stateBuckets.RUNNING.length,
      processes: stateBuckets.RUNNING
    },
    {
      key: 'WAITING',
      title: '4. WAITING',
      desc: 'Menunggu I/O / Event',
      color: 'var(--color-waiting)',
      count: stateBuckets.WAITING.length,
      processes: stateBuckets.WAITING
    },
    {
      key: 'TERMINATED',
      title: '5. TERMINATED',
      desc: 'Selesai / dihentikan',
      color: 'var(--color-terminated)',
      count: stateBuckets.TERMINATED.length,
      processes: stateBuckets.TERMINATED
    }
  ];

  return (
    <div className="neo-card">
      <div className="neo-card-header">
        <h2 className="neo-card-title">
          <GitCommit size={20} />
          <span>Diagram Process State (Siklus Hidup)</span>
        </h2>
        <span className="neo-badge" style={{ backgroundColor: '#FFD84D' }}>
          5 State Model
        </span>
      </div>

      <div className="state-diagram-container">
        {/* Node Grid untuk 5 State */}
        <div className="state-diagram-flow">
          {statesConfig.map((item) => {
            const hasProcesses = item.count > 0;
            const isCurrentlyRunningState = item.key === 'RUNNING' && item.count > 0;

            return (
              <div
                key={item.key}
                className={`state-node ${hasProcesses ? 'active-state' : ''}`}
                style={{
                  backgroundColor: item.color,
                  borderWidth: isCurrentlyRunningState ? '3px' : '2.5px',
                  boxShadow: isCurrentlyRunningState
                    ? '0 0 0 3px #171717, 5px 5px 0px #171717'
                    : 'var(--shadow-sm)'
                }}
              >
                <div style={{ width: '100%' }}>
                  <div className="state-node-title">{item.title}</div>
                  <div
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 600,
                      color: '#404040',
                      marginBottom: '0.35rem'
                    }}
                  >
                    {item.desc}
                  </div>
                  <div className="state-node-count">{item.count}</div>
                </div>

                {/* Daftar process pill di dalam node */}
                <div className="state-process-pills">
                  {item.processes.slice(0, 3).map((p) => (
                    <button
                      type="button"
                      key={p.pid}
                      className="state-pill"
                      onClick={() => onSelectProcess && onSelectProcess(p.pid)}
                      title={`Klik untuk melihat PCB PID ${p.pid} (${p.name})`}
                      style={{
                        cursor: 'pointer',
                        borderColor: '#171717',
                        backgroundColor: p.pid === runningPid ? '#171717' : '#FFFFFF',
                        color: p.pid === runningPid ? '#A8F0C6' : '#171717'
                      }}
                    >
                      #{p.pid}
                    </button>
                  ))}
                  {item.count > 3 && (
                    <span className="state-pill">+{item.count - 3}</span>
                  )}
                  {item.count === 0 && (
                    <span style={{ fontSize: '0.7rem', color: '#666', fontStyle: 'italic' }}>
                      (Kosong)
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Alur Panah & Penjelasan Transisi */}
        <div className="transition-legend">
          <div className="transition-item">
            <span className="neo-badge badge-new" style={{ padding: '0.1rem 0.35rem' }}>NEW</span>
            <ArrowRight size={14} />
            <span className="neo-badge badge-ready" style={{ padding: '0.1rem 0.35rem' }}>READY</span>
            <span>: Admitted / Disiapkan</span>
          </div>

          <div className="transition-item">
            <span className="neo-badge badge-ready" style={{ padding: '0.1rem 0.35rem' }}>READY</span>
            <ArrowRight size={14} />
            <span className="neo-badge badge-running" style={{ padding: '0.1rem 0.35rem' }}>RUNNING</span>
            <span>: Scheduler Dispatch</span>
          </div>

          <div className="transition-item">
            <span className="neo-badge badge-running" style={{ padding: '0.1rem 0.35rem' }}>RUNNING</span>
            <ArrowRight size={14} />
            <span className="neo-badge badge-ready" style={{ padding: '0.1rem 0.35rem' }}>READY</span>
            <span>: Time Slice Habis</span>
          </div>

          <div className="transition-item">
            <span className="neo-badge badge-running" style={{ padding: '0.1rem 0.35rem' }}>RUNNING</span>
            <ArrowRight size={14} />
            <span className="neo-badge badge-waiting" style={{ padding: '0.1rem 0.35rem' }}>WAITING</span>
            <span>: Minta I/O</span>
          </div>

          <div className="transition-item">
            <span className="neo-badge badge-waiting" style={{ padding: '0.1rem 0.35rem' }}>WAITING</span>
            <ArrowRight size={14} />
            <span className="neo-badge badge-ready" style={{ padding: '0.1rem 0.35rem' }}>READY</span>
            <span>: I/O Selesai</span>
          </div>

          <div className="transition-item">
            <span className="neo-badge badge-running" style={{ padding: '0.1rem 0.35rem' }}>RUNNING</span>
            <ArrowRight size={14} />
            <span className="neo-badge badge-terminated" style={{ padding: '0.1rem 0.35rem' }}>TERMINATED</span>
            <span>: Exit / Selesai</span>
          </div>
        </div>
      </div>
    </div>
  );
}
