import React from 'react';
import { ArrowLeftRight, Save, RotateCw, History } from 'lucide-react';

export default function ContextSwitchPanel({ contextSwitchData }) {
  const { count, lastSwitch, history } = contextSwitchData;

  return (
    <div className="neo-card">
      <div className="neo-card-header">
        <h2 className="neo-card-title">
          <ArrowLeftRight size={20} />
          <span>Context Switch Simulator</span>
        </h2>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span className="neo-badge" style={{ backgroundColor: '#FFD84D', fontSize: '0.85rem' }}>
            Total Switch: {count}
          </span>
        </div>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <strong>Context Switch</strong> adalah mekanisme di mana sistem operasi menyimpan status (context) proses yang sedang berjalan ke dalam PCB-nya dan memulihkan status proses berikutnya yang akan dieksekusi oleh CPU.
        </p>
      </div>

      {lastSwitch ? (
        <div>
          {/* Visualisasi 3 Kolom */}
          <div className="cs-visualizer">
            {/* 1. Previous Process (Save Context) */}
            <div className="cs-process-card" style={{ backgroundColor: '#FAF8F2' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  marginBottom: '0.35rem'
                }}
              >
                <Save size={14} />
                <span>Previous Process (Simpan Context)</span>
              </div>

              <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                {lastSwitch.fromName}
              </div>
              <div className="neo-badge badge-ready" style={{ margin: '0.35rem 0' }}>
                PID: #{lastSwitch.fromPid}
              </div>

              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid #171717',
                  borderRadius: '4px',
                  padding: '0.5rem',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.2rem'
                }}
              >
                <div>PC Disimpan: 0x0{lastSwitch.savedContext.pc}</div>
                <div>Reg R1: {lastSwitch.savedContext.r1}</div>
                <div>Reg R2: {lastSwitch.savedContext.r2}</div>
              </div>
            </div>

            {/* 2. OS Scheduler & Kernel Mode */}
            <div className="cs-kernel-card">
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  textTransform: 'uppercase'
                }}
              >
                OS KERNEL MODE
              </div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.2rem 0' }}>
                Save PCB(#{lastSwitch.fromPid})
                <br />
                ↓
                <br />
                Restore PCB(#{lastSwitch.toPid})
              </div>
              <div
                style={{
                  fontSize: '0.65rem',
                  backgroundColor: '#FFFFFF',
                  padding: '0.2rem 0.4rem',
                  border: '1px solid #171717',
                  borderRadius: '3px',
                  fontWeight: 700
                }}
              >
                Overhead CPU Terjadi!
              </div>
            </div>

            {/* 3. Next Process (Restore Context) */}
            <div className="cs-process-card" style={{ backgroundColor: '#FAF8F2' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  marginBottom: '0.35rem'
                }}
              >
                <RotateCw size={14} />
                <span>Next Process (Pulihkan Context)</span>
              </div>

              <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                {lastSwitch.toName}
              </div>
              <div className="neo-badge badge-running" style={{ margin: '0.35rem 0' }}>
                PID: #{lastSwitch.toPid}
              </div>

              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid #171717',
                  borderRadius: '4px',
                  padding: '0.5rem',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.2rem'
                }}
              >
                <div>PC Dipulihkan: 0x0{lastSwitch.restoredContext.pc}</div>
                <div>Reg R1: {lastSwitch.restoredContext.r1}</div>
                <div>Reg R2: {lastSwitch.restoredContext.r2}</div>
              </div>
            </div>
          </div>

          {/* Riwayat Context Switch */}
          {history.length > 0 && (
            <div style={{ marginTop: '1.25rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.85rem',
                  fontWeight: 800,
                  marginBottom: '0.5rem'
                }}
              >
                <History size={16} />
                <span>Riwayat Perpindahan CPU Terakhir</span>
              </div>

              <div className="table-responsive" style={{ maxHeight: '160px' }}>
                <table className="neo-table" style={{ fontSize: '0.78rem' }}>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Langkah / Waktu</th>
                      <th>Dari (Previous)</th>
                      <th>Ke (Next)</th>
                      <th>PC Disimpan</th>
                      <th>PC Dipulihkan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.slice(0, 5).map((item) => (
                      <tr key={item.id}>
                        <td style={{ fontWeight: 800 }}>#{item.id}</td>
                        <td>
                          Langkah {item.step} ({item.time})
                        </td>
                        <td>
                          <span className="neo-badge badge-ready">
                            PID #{item.fromPid}
                          </span>
                        </td>
                        <td>
                          <span className="neo-badge badge-running">
                            PID #{item.toPid}
                          </span>
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)' }}>
                          0x0{item.savedContext.pc}
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)' }}>
                          0x0{item.restoredContext.pc}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          style={{
            padding: '2rem 1rem',
            textAlign: 'center',
            backgroundColor: '#FAF8F2',
            border: '2px dashed #171717',
            borderRadius: '6px'
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.95rem',
              fontWeight: 700,
              color: 'var(--text-muted)'
            }}
          >
            Belum ada context switch.
          </div>
          <p style={{ fontSize: '0.82rem', marginTop: '0.4rem', color: '#666' }}>
            Jalankan minimal dua process untuk mengamati perpindahan CPU dari satu process ke process lain.
          </p>
        </div>
      )}
    </div>
  );
}
