import React from 'react';
import {
  List,
  Eye,
  PauseCircle,
  PlayCircle,
  XCircle,
  PlusCircle,
  Database
} from 'lucide-react';

export default function ProcessTable({
  processes,
  selectedPid,
  runningPid,
  onSelectProcess,
  onRequestIO,
  onCompleteIO,
  onTerminateProcess,
  onOpenCreateModal,
  onLoadDemoData
}) {
  const getStateBadgeClass = (state) => {
    switch (state) {
      case 'NEW':
        return 'badge-new';
      case 'READY':
        return 'badge-ready';
      case 'RUNNING':
        return 'badge-running';
      case 'WAITING':
        return 'badge-waiting';
      case 'TERMINATED':
        return 'badge-terminated';
      default:
        return '';
    }
  };

  return (
    <div className="neo-card">
      <div className="neo-card-header">
        <h2 className="neo-card-title">
          <List size={20} />
          <span>Tabel Process (Process Table)</span>
        </h2>
        <span className="neo-badge" style={{ backgroundColor: '#FFFFFF' }}>
          Total: {processes.length} Process
        </span>
      </div>

      {processes.length > 0 ? (
        <div className="table-responsive">
          <table className="neo-table">
            <thead>
              <tr>
                <th>PID</th>
                <th>Process Name</th>
                <th>Prioritas</th>
                <th>State</th>
                <th>CPU Burst</th>
                <th>Remaining</th>
                <th>Program Counter</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {processes.map((p) => {
                const isSelected = p.pid === selectedPid;
                const isRunning = p.pid === runningPid;

                return (
                  <tr
                    key={p.pid}
                    className={isSelected ? 'selected-row' : ''}
                    style={{
                      borderLeft: isRunning ? '5px solid #171717' : 'none',
                      backgroundColor: isRunning ? '#E7FAF0' : undefined
                    }}
                  >
                    <td style={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                      #{p.pid}
                    </td>

                    <td style={{ fontWeight: 700 }}>
                      <span
                        onClick={() => onSelectProcess(p.pid)}
                        style={{ cursor: 'pointer', textDecoration: 'underline' }}
                        title="Klik untuk memilih PCB"
                      >
                        {p.name}
                      </span>
                      {p.parentPid && (
                        <div
                          style={{
                            fontSize: '0.7rem',
                            color: 'var(--text-muted)',
                            fontFamily: 'var(--font-mono)'
                          }}
                        >
                          Parent: #{p.parentPid}
                        </div>
                      )}
                    </td>

                    <td>
                      <span className="neo-badge" style={{ backgroundColor: '#ECE8DC', padding: '0.15rem 0.45rem', fontSize: '0.75rem' }}>
                        #{p.priority || 3}
                      </span>
                    </td>

                    <td>
                      <span className={`neo-badge ${getStateBadgeClass(p.state)}`}>
                        {p.state}
                      </span>
                    </td>

                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      {p.burstTime} Ticks
                    </td>

                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 800 }}>
                      {p.remainingBurst} Ticks
                    </td>

                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      0x0{p.pc}
                    </td>

                    <td>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.4rem',
                          flexWrap: 'wrap'
                        }}
                      >
                        {/* Tombol Lihat PCB */}
                        <button
                          type="button"
                          className="neo-btn neo-btn-sm"
                          onClick={() => onSelectProcess(p.pid)}
                          title="Lihat detail PCB proses ini"
                          style={{
                            backgroundColor: isSelected ? '#FFD84D' : '#FFFFFF'
                          }}
                        >
                          <Eye size={14} /> PCB
                        </button>

                        {/* Tombol Request I/O (Hanya jika RUNNING) */}
                        <button
                          type="button"
                          className="neo-btn neo-btn-primary neo-btn-sm"
                          onClick={() => onRequestIO(p.pid)}
                          disabled={p.state !== 'RUNNING'}
                          title={
                            p.state === 'RUNNING'
                              ? 'Alihkan ke state WAITING untuk menunggu I/O'
                              : 'Hanya dapat dipanggil saat proses RUNNING'
                          }
                        >
                          <PauseCircle size={14} /> Req I/O
                        </button>

                        {/* Tombol Complete I/O (Hanya jika WAITING) */}
                        <button
                          type="button"
                          className="neo-btn neo-btn-success neo-btn-sm"
                          onClick={() => onCompleteIO(p.pid)}
                          disabled={p.state !== 'WAITING'}
                          title={
                            p.state === 'WAITING'
                              ? 'Selesaikan operasi I/O dan kembalikan ke READY'
                              : 'Hanya dapat dipanggil saat proses WAITING'
                          }
                        >
                          <PlayCircle size={14} /> Done I/O
                        </button>

                        {/* Tombol Terminate Process */}
                        <button
                          type="button"
                          className="neo-btn neo-btn-danger neo-btn-sm"
                          onClick={() => onTerminateProcess(p.pid, 'MANUAL_TERMINATION')}
                          disabled={p.state === 'TERMINATED'}
                          title={
                            p.state === 'TERMINATED'
                              ? 'Proses sudah TERMINATED'
                              : 'Hentikan proses secara manual'
                          }
                        >
                          <XCircle size={14} /> Terminate
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          style={{
            padding: '2.5rem 1rem',
            textAlign: 'center',
            backgroundColor: '#FAF8F2',
            border: '2px dashed #171717',
            borderRadius: '6px'
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.1rem',
              fontWeight: 800
            }}
          >
            Belum ada process.
          </div>
          <p
            style={{
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              marginTop: '0.35rem',
              marginBottom: '1.25rem'
            }}
          >
            Mulai simulasi dengan membuat process pertama atau muat data simulasi contoh.
          </p>

          <div
            style={{
              display: 'flex',
              gap: '0.75rem',
              justifyContent: 'center',
              flexWrap: 'wrap'
            }}
          >
            <button
              type="button"
              className="neo-btn neo-btn-purple"
              onClick={onOpenCreateModal}
            >
              <PlusCircle size={16} /> Create your first process
            </button>
            <button
              type="button"
              className="neo-btn neo-btn-info"
              onClick={onLoadDemoData}
            >
              <Database size={16} /> Load Demo Data
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
