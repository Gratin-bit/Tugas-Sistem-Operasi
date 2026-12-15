import React from 'react';
import { Cpu } from 'lucide-react';

export default function CpuPanel({
  cpu,
  runningProcess,
  onRequestIO,
  onTerminateProcess
}) {
  const isRunning = cpu.status === 'RUNNING' && runningProcess;

  return (
    <div className="neo-card">
      <div className="neo-card-header">
        <h2 className="neo-card-title">
          <Cpu size={20} />
          <span>CPU Processing Unit</span>
        </h2>
        <span
          className="neo-badge"
          style={{
            backgroundColor: isRunning ? 'var(--color-running)' : 'var(--surface-muted)'
          }}
        >
          {isRunning ? 'CPU BUSY' : 'CPU IDLE'}
        </span>
      </div>

      <div
        className={`cpu-status-box ${isRunning ? 'cpu-active' : 'cpu-idle'}`}
        style={{
          boxShadow: isRunning ? '4px 4px 0px #171717' : '2px 2px 0px #171717'
        }}
      >
        <div className="cpu-header-info">
          <div>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                color: '#333'
              }}
            >
              Status Unit Pemrosesan
            </span>
            <div
              style={{
                fontSize: '1.4rem',
                fontWeight: 800,
                fontFamily: 'var(--font-mono)'
              }}
            >
              {isRunning ? 'EXECUTING INSTRUCTION' : 'STANDBY / IDLE'}
            </div>
          </div>

          <div
            className="neo-badge"
            style={{
              backgroundColor: '#FFFFFF',
              fontSize: '0.85rem',
              padding: '0.4rem 0.75rem'
            }}
          >
            Total CPU Cycles: {cpu.totalTicks}
          </div>
        </div>

        {isRunning ? (
          <div>
            <div
              style={{
                backgroundColor: '#FFFFFF',
                border: '2px solid #171717',
                borderRadius: '6px',
                padding: '0.85rem',
                marginBottom: '1rem',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '0.5rem'
                }}
              >
                <div>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase'
                    }}
                  >
                    Active Process
                  </span>
                  <div
                    style={{
                      fontSize: '1.15rem',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <span>{runningProcess.name}</span>
                    <span className="neo-badge badge-running">
                      PID: #{runningProcess.pid}
                    </span>
                  </div>
                </div>

                <div className="neo-badge badge-running" style={{ fontSize: '0.85rem' }}>
                  STATE: RUNNING
                </div>
              </div>

              {/* Progress Bar Burst */}
              <div style={{ marginTop: '0.5rem' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    marginBottom: '0.25rem'
                  }}
                >
                  <span>Progress Burst</span>
                  <span>
                    {runningProcess.burstTime - runningProcess.remainingBurst} /{' '}
                    {runningProcess.burstTime} Steps
                  </span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: '14px',
                    border: '2px solid #171717',
                    borderRadius: '4px',
                    backgroundColor: '#FFFFFF',
                    overflow: 'hidden'
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${
                        ((runningProcess.burstTime - runningProcess.remainingBurst) /
                          runningProcess.burstTime) *
                        100
                      }%`,
                      backgroundColor: 'var(--accent-yellow)',
                      borderRight: '2px solid #171717',
                      transition: 'width 0.25s ease'
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Meter Values */}
            <div className="cpu-meter">
              <div className="meter-item">
                <span className="meter-label">Program Counter (PC)</span>
                <span className="meter-val">0x0{runningProcess.pc}</span>
              </div>
              <div className="meter-item">
                <span className="meter-label">Remaining Burst</span>
                <span className="meter-val">{runningProcess.remainingBurst} Ticks</span>
              </div>
              <div className="meter-item">
                <span className="meter-label">Register R1</span>
                <span className="meter-val">{runningProcess.registers.r1}</span>
              </div>
              <div className="meter-item">
                <span className="meter-label">Accumulator (ACC)</span>
                <span className="meter-val">{runningProcess.registers.acc}</span>
              </div>
            </div>

            {/* Quick Actions untuk Running Process */}
            <div
              style={{
                display: 'flex',
                gap: '0.75rem',
                marginTop: '1rem',
                flexWrap: 'wrap'
              }}
            >
              <button
                type="button"
                className="neo-btn neo-btn-primary neo-btn-sm"
                onClick={() => onRequestIO(runningProcess.pid)}
                title="Alihkan proses ke WAITING untuk menunggu I/O"
              >
                REQUEST I/O (Lepas CPU)
              </button>

              <button
                type="button"
                className="neo-btn neo-btn-danger neo-btn-sm"
                onClick={() => onTerminateProcess(runningProcess.pid, 'MANUAL_CPU_TERMINATION')}
                title="Hentikan proses yang sedang berjalan"
              >
                TERMINATE PROCESS
              </button>
            </div>
          </div>
        ) : (
          <div
            style={{
              padding: '1.5rem',
              textAlign: 'center',
              backgroundColor: 'var(--surface-white)',
              border: '2px dashed #171717',
              borderRadius: '6px'
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '1.1rem',
                fontWeight: 700,
                color: 'var(--text-muted)'
              }}
            >
              CPU SEDANG IDLE (TIDAK ADA PROSES AKTIF)
            </div>
            <p
              style={{
                fontSize: '0.85rem',
                marginTop: '0.4rem',
                color: '#666'
              }}
            >
              Klik <strong>NEXT STEP</strong> untuk menjadwalkan proses dari antrean READY ke CPU.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
