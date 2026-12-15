import React from 'react';
import { FileText } from 'lucide-react';

export default function PcbPanel({
  selectedProcess,
  readyQueue,
  runningPid,
  algorithm = 'FIFO',
  timeQuantum = 2
}) {
  if (!selectedProcess) {
    return (
      <div className="neo-card">
        <div className="neo-card-header">
          <h2 className="neo-card-title">
            <FileText size={20} />
            <span>Process Control Block (PCB)</span>
          </h2>
          <span className="neo-badge" style={{ backgroundColor: '#ECE8DC' }}>
            Belum Dipilih
          </span>
        </div>
        <div
          style={{
            padding: '2rem 1rem',
            textAlign: 'center',
            backgroundColor: '#FAF8F2',
            border: '2px dashed #171717',
            borderRadius: '6px'
          }}
        >
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Pilih salah satu process dari tabel di atas untuk memeriksa struktur data <strong>PCB (Process Control Block)</strong> miliknya.
          </p>
        </div>
      </div>
    );
  }

  // Cari posisi di antrean READY jika ada
  const queueIndex = readyQueue.indexOf(selectedProcess.pid);
  let queuePositionText = 'Tidak dalam antrean READY';
  if (selectedProcess.pid === runningPid) {
    queuePositionText = 'Sedang Berjalan di CPU (Active)';
  } else if (queueIndex !== -1) {
    queuePositionText = `Posisi #${queueIndex + 1} di Antrean FIFO`;
  } else if (selectedProcess.state === 'WAITING') {
    queuePositionText = 'Menunggu I/O Device';
  } else if (selectedProcess.state === 'TERMINATED') {
    queuePositionText = 'Process Selesai (Terminated)';
  } else if (selectedProcess.state === 'NEW') {
    queuePositionText = 'Menunggu Persiapan (New)';
  }

  return (
    <div className="neo-card">
      <div className="neo-card-header">
        <h2 className="neo-card-title">
          <FileText size={20} />
          <span>Process Control Block (PCB)</span>
        </h2>
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          <span className="neo-badge" style={{ backgroundColor: '#FFD84D' }}>
            PID: #{selectedProcess.pid}
          </span>
          <span
            className="neo-badge"
            style={{
              backgroundColor:
                selectedProcess.state === 'RUNNING'
                  ? 'var(--color-running)'
                  : selectedProcess.state === 'READY'
                  ? 'var(--color-ready)'
                  : selectedProcess.state === 'WAITING'
                  ? 'var(--color-waiting)'
                  : selectedProcess.state === 'TERMINATED'
                  ? 'var(--color-terminated)'
                  : 'var(--color-new)'
            }}
          >
            {selectedProcess.state}
          </span>
        </div>
      </div>

      <div style={{ marginBottom: '0.85rem' }}>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          PCB adalah struktur data kernel yang menyimpan seluruh informasi identitas, status, register CPU, dan resource dari sebuah proses.
        </p>
      </div>

      {/* Grid 6 Bagian PCB */}
      <div className="pcb-grid">
        {/* 1. IDENTITY */}
        <div className="pcb-section">
          <div className="pcb-section-title">1. IDENTITAS PROCESS</div>
          <div className="pcb-row">
            <span className="pcb-key">PID</span>
            <span className="pcb-val">#{selectedProcess.pid}</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Process Name</span>
            <span className="pcb-val">{selectedProcess.name}</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Parent PID</span>
            <span className="pcb-val">{selectedProcess.parentPid ? `#${selectedProcess.parentPid}` : 'None'}</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Owner / User</span>
            <span className="pcb-val">{selectedProcess.owner}</span>
          </div>
        </div>

        {/* 2. STATE */}
        <div className="pcb-section">
          <div className="pcb-section-title">2. STATUS & COUNTER</div>
          <div className="pcb-row">
            <span className="pcb-key">Current State</span>
            <span className="pcb-val">{selectedProcess.state}</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Program Counter (PC)</span>
            <span className="pcb-val">0x0{selectedProcess.pc}</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Priority</span>
            <span className="pcb-val">
              #{selectedProcess.priority} ({selectedProcess.priorityLabel || 'Normal'})
            </span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Status Eksekusi</span>
            <span className="pcb-val">
              {selectedProcess.remainingBurst === 0 ? 'Completed' : 'Active'}
            </span>
          </div>
        </div>

        {/* 3. CPU CONTEXT */}
        <div className="pcb-section">
          <div className="pcb-section-title">3. CPU CONTEXT & REGISTERS</div>
          <div className="pcb-row">
            <span className="pcb-key">Register R1</span>
            <span className="pcb-val">{selectedProcess.registers.r1}</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Register R2</span>
            <span className="pcb-val">{selectedProcess.registers.r2}</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Accumulator (ACC)</span>
            <span className="pcb-val">{selectedProcess.registers.acc}</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Burst Time Total</span>
            <span className="pcb-val">{selectedProcess.burstTime} Ticks</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Sisa Burst</span>
            <span className="pcb-val">{selectedProcess.remainingBurst} Ticks</span>
          </div>
        </div>

        {/* 4. RESOURCE & I/O */}
        <div className="pcb-section">
          <div className="pcb-section-title">4. RESOURCE & I/O</div>
          <div className="pcb-row">
            <span className="pcb-key">Alokasi Memori</span>
            <span className="pcb-val">{selectedProcess.memoryAllocated}</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">I/O Status</span>
            <span className="pcb-val">{selectedProcess.ioStatus}</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Open File Descriptors</span>
            <span className="pcb-val">stdin, stdout</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Device I/O</span>
            <span className="pcb-val">{selectedProcess.state === 'WAITING' ? 'Disk / Net (Pending)' : 'None'}</span>
          </div>
        </div>

        {/* 5. SCHEDULING */}
        <div className="pcb-section">
          <div className="pcb-section-title">5. PENJADWALAN (SCHEDULING)</div>
          <div className="pcb-row">
            <span className="pcb-key">Posisi Antrean</span>
            <span className="pcb-val">{queuePositionText}</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">CPU Ticks Digunakan</span>
            <span className="pcb-val">{selectedProcess.cpuTicks} Ticks</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Scheduler Algoritma</span>
            <span className="pcb-val">
              {algorithm === 'RR'
                ? `Round Robin (q=${timeQuantum})`
                : algorithm === 'PRIORITY'
                ? 'Priority Scheduling (Preemptive)'
                : algorithm === 'SJF'
                ? 'SJF (Shortest Job First)'
                : 'FIFO (First-In First-Out)'}
            </span>
          </div>
        </div>

        {/* 6. ACCOUNTING */}
        <div className="pcb-section">
          <div className="pcb-section-title">6. AKUNTANSI & HISTORY</div>
          <div className="pcb-row">
            <span className="pcb-key">Dibuat Pada</span>
            <span className="pcb-val">Langkah #{selectedProcess.createdAtStep}</span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Dihentikan Pada</span>
            <span className="pcb-val">
              {selectedProcess.terminatedAtStep !== null
                ? `Langkah #${selectedProcess.terminatedAtStep}`
                : '-'}
            </span>
          </div>
          <div className="pcb-row">
            <span className="pcb-key">Alasan Terminasi</span>
            <span className="pcb-val">{selectedProcess.terminationReason || '-'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
