import React from 'react';
import { BarChart3, Clock, CheckCircle2, Cpu, Zap, Activity } from 'lucide-react';

export default function GanttChart({
  ganttTimeline = [],
  processes = [],
  statistics = {},
  algorithm = 'FIFO',
  timeQuantum = 2
}) {
  // Susun blok berkelanjutan dari timeline eksekusi
  const compressedBlocks = [];
  if (ganttTimeline.length > 0) {
    let currentBlock = null;

    for (const item of ganttTimeline) {
      if (!currentBlock) {
        currentBlock = {
          pid: item.pid,
          name: item.name,
          startTick: item.tick - 1,
          endTick: item.tick,
          duration: 1
        };
      } else if (currentBlock.pid === item.pid) {
        currentBlock.endTick = item.tick;
        currentBlock.duration += 1;
      } else {
        compressedBlocks.push(currentBlock);
        currentBlock = {
          pid: item.pid,
          name: item.name,
          startTick: item.tick - 1,
          endTick: item.tick,
          duration: 1
        };
      }
    }
    if (currentBlock) {
      compressedBlocks.push(currentBlock);
    }
  }

  // Palet warna proses Neobrutalism yang konsisten berdasarkan PID
  const getProcessColor = (pid) => {
    const colors = [
      '#FFD84D', // Yellow
      '#A8F0C6', // Green
      '#A8D8FF', // Blue
      '#FF9BCB', // Pink
      '#C9B8FF', // Purple
      '#FFB86C'  // Orange
    ];
    if (!pid) return '#E2E8F0';
    return colors[pid % colors.length];
  };

  const completedProcesses = processes.filter(
    (p) => p.state === 'TERMINATED' && p.turnaroundTime !== null
  );

  return (
    <div className="neo-card" style={{ width: '100%' }}>
      <div className="neo-card-header">
        <h2 className="neo-card-title">
          <BarChart3 size={20} />
          <span>Gantt Chart & Evaluasi Penjadwalan CPU</span>
        </h2>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span className="neo-badge" style={{ backgroundColor: '#FFD84D' }}>
            Algoritma: {algorithm} {algorithm === 'RR' ? `(q=${timeQuantum})` : ''}
          </span>
          <span className="neo-badge" style={{ backgroundColor: '#A8F0C6' }}>
            Total Ticks: {ganttTimeline.length}
          </span>
        </div>
      </div>

      {/* Bagian 1: Bilah Horizontal Gantt Chart */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div
          style={{
            fontSize: '0.85rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            marginBottom: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          <Clock size={16} />
          <span>Timeline Eksekusi CPU (Gantt Chart Real-Time)</span>
        </div>

        {compressedBlocks.length > 0 ? (
          <div
            style={{
              overflowX: 'auto',
              paddingBottom: '0.75rem',
              border: '2.5px solid #171717',
              borderRadius: '6px',
              backgroundColor: '#FFFFFF',
              boxShadow: 'var(--shadow-sm)',
              padding: '1rem'
            }}
          >
            {/* Rangkaian Blok Gantt */}
            <div style={{ display: 'flex', alignItems: 'flex-start', minWidth: 'max-content' }}>
              {compressedBlocks.map((block, idx) => {
                const color = getProcessColor(block.pid);
                const blockWidth = Math.max(70, block.duration * 38);

                return (
                  <div
                    key={idx}
                    style={{
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start'
                    }}
                  >
                    {/* Kotak Proses Gantt */}
                    <div
                      style={{
                        width: `${blockWidth}px`,
                        height: '52px',
                        backgroundColor: color,
                        border: '2px solid #171717',
                        borderRight: idx === compressedBlocks.length - 1 ? '2px solid #171717' : 'none',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0.2rem',
                        transition: 'transform 0.15s ease',
                        cursor: 'default'
                      }}
                      title={`PID #${block.pid} (${block.name}): Ticks ${block.startTick} -> ${block.endTick} (${block.duration} ticks)`}
                    >
                      <span
                        style={{
                          fontWeight: 800,
                          fontSize: '0.85rem',
                          fontFamily: 'var(--font-mono)'
                        }}
                      >
                        #{block.pid}
                      </span>
                      <span
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          maxWidth: '90%'
                        }}
                      >
                        {block.name}
                      </span>
                    </div>

                    {/* Titik Waktu Garis Bawah */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        width: `${blockWidth}px`,
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        fontFamily: 'var(--font-mono)',
                        marginTop: '0.3rem',
                        padding: '0 2px'
                      }}
                    >
                      <span>{block.startTick}</span>
                      {idx === compressedBlocks.length - 1 && <span>{block.endTick}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div
            style={{
              padding: '1.5rem',
              textAlign: 'center',
              backgroundColor: '#FAF8F2',
              border: '2px dashed #171717',
              borderRadius: '6px'
            }}
          >
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Belum ada instruksi CPU yang dieksekusi. Klik <strong>NEXT STEP</strong> atau <strong>AUTO RUN</strong> untuk melihat visualisasi Gantt Chart.
            </p>
          </div>
        )}
      </div>

      {/* Bagian 2: Kartu Metrik Evaluasi Kinerja */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '0.85rem',
          marginBottom: '1.25rem'
        }}
      >
        <div
          style={{
            backgroundColor: '#FFD84D',
            border: '2px solid #171717',
            borderRadius: '6px',
            padding: '0.85rem',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', fontWeight: 800 }}>
            <Clock size={16} />
            <span>AVG WAITING TIME (AWT)</span>
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-mono)', marginTop: '0.25rem' }}>
            {statistics.avgWaitingTime || '0.00'} <span style={{ fontSize: '0.8rem' }}>ticks</span>
          </div>
          <span style={{ fontSize: '0.68rem', color: '#333' }}>
            Rata-rata waktu menunggu di antrean
          </span>
        </div>

        <div
          style={{
            backgroundColor: '#A8D8FF',
            border: '2px solid #171717',
            borderRadius: '6px',
            padding: '0.85rem',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', fontWeight: 800 }}>
            <Activity size={16} />
            <span>AVG TURNAROUND (ATT)</span>
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-mono)', marginTop: '0.25rem' }}>
            {statistics.avgTurnaroundTime || '0.00'} <span style={{ fontSize: '0.8rem' }}>ticks</span>
          </div>
          <span style={{ fontSize: '0.68rem', color: '#333' }}>
            Rata-rata waktu proses selesai (CT - AT)
          </span>
        </div>

        <div
          style={{
            backgroundColor: '#A8F0C6',
            border: '2px solid #171717',
            borderRadius: '6px',
            padding: '0.85rem',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', fontWeight: 800 }}>
            <Cpu size={16} />
            <span>CPU UTILIZATION</span>
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-mono)', marginTop: '0.25rem' }}>
            {statistics.cpuUtilization || '0.0'}%
          </div>
          <span style={{ fontSize: '0.68rem', color: '#333' }}>
            Persentase CPU sibuk bekerja
          </span>
        </div>

        <div
          style={{
            backgroundColor: '#C9B8FF',
            border: '2px solid #171717',
            borderRadius: '6px',
            padding: '0.85rem',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', fontWeight: 800 }}>
            <Zap size={16} />
            <span>THROUGHPUT</span>
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-mono)', marginTop: '0.25rem' }}>
            {statistics.throughput || '0.000'} <span style={{ fontSize: '0.75rem' }}>proc/tick</span>
          </div>
          <span style={{ fontSize: '0.68rem', color: '#333' }}>
            {statistics.completedCount || 0} proses selesai diproses
          </span>
        </div>
      </div>

      {/* Bagian 3: Tabel Perhitungan Detail Tiap Proses */}
      <div>
        <div
          style={{
            fontSize: '0.85rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            marginBottom: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          <CheckCircle2 size={16} />
          <span>Tabel Detail Metrik Per Proses (Rumus Sistem Operasi)</span>
        </div>

        <div className="table-responsive">
          <table className="neo-table" style={{ fontSize: '0.85rem' }}>
            <thead>
              <tr>
                <th>PID</th>
                <th>Process Name</th>
                <th>Prioritas</th>
                <th>Arrival (AT)</th>
                <th>Burst (BT)</th>
                <th>Completion (CT)</th>
                <th>Turnaround (TAT = CT - AT)</th>
                <th>Waiting (WT = TAT - BT)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {processes.map((p) => {
                const isDone = p.state === 'TERMINATED' && p.turnaroundTime !== null;
                const isLive = p.state === 'RUNNING';

                return (
                  <tr
                    key={p.pid}
                    style={{
                      backgroundColor: isDone ? '#F4FBF7' : isLive ? '#FEFCE8' : undefined
                    }}
                  >
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 800 }}>
                      #{p.pid}
                    </td>
                    <td style={{ fontWeight: 700 }}>{p.name}</td>
                    <td>
                      <span className="neo-badge" style={{ backgroundColor: '#ECE8DC', padding: '0.15rem 0.45rem', fontSize: '0.75rem' }}>
                        #{p.priority}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{p.arrivalTime ?? 0}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{p.burstTime}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      {isDone ? p.completionTime : '-'}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: isDone ? 800 : 400 }}>
                      {isDone ? `${p.turnaroundTime} ticks` : '-'}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: isDone ? 800 : 400 }}>
                      {isDone ? `${p.waitingTime} ticks` : '-'}
                    </td>
                    <td>
                      <span
                        className="neo-badge"
                        style={{
                          backgroundColor:
                            p.state === 'RUNNING'
                              ? 'var(--color-running)'
                              : p.state === 'TERMINATED'
                              ? 'var(--color-terminated)'
                              : p.state === 'READY'
                              ? 'var(--color-ready)'
                              : p.state === 'WAITING'
                              ? 'var(--color-waiting)'
                              : 'var(--color-new)',
                          padding: '0.15rem 0.45rem',
                          fontSize: '0.75rem'
                        }}
                      >
                        {p.state}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {processes.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '1rem', color: '#888' }}>
                    Belum ada proses yang terdaftar.
                  </td>
                </tr>
              )}
            </tbody>
            {completedProcesses.length > 0 && (
              <tfoot>
                <tr style={{ backgroundColor: '#FFFBEB', fontWeight: 800 }}>
                  <td colSpan={6} style={{ textAlign: 'right' }}>
                    RATA-RATA EVALUASI ({completedProcesses.length} Proses Selesai):
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: '#166534' }}>
                    ATT: {statistics.avgTurnaroundTime} ticks
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: '#854D0E' }}>
                    AWT: {statistics.avgWaitingTime} ticks
                  </td>
                  <td>-</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
