import React, { useState } from 'react';
import { PlusCircle, X } from 'lucide-react';

export default function ProcessFormModal({
  isOpen,
  onClose,
  onCreateProcess,
  existingProcesses
}) {
  const [name, setName] = useState('');
  const [burstTime, setBurstTime] = useState('3');
  const [priority, setPriority] = useState('3');
  const [parentPid, setParentPid] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    const cleanName = name.trim();
    if (!cleanName) {
      setErrorMessage('Nama process tidak boleh kosong.');
      return;
    }

    const burst = parseInt(burstTime, 10);
    if (isNaN(burst) || burst <= 0) {
      setErrorMessage('CPU Burst harus berupa bilangan bulat positif (minimal 1).');
      return;
    }

    setErrorMessage('');
    onCreateProcess({
      name: cleanName,
      burstTime: burst,
      priority: parseInt(priority, 10) || 3,
      parentPid: parentPid ? parentPid : null
    });

    // Reset form
    setName('');
    setBurstTime('3');
    setPriority('3');
    setParentPid('');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-box"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-header">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              fontWeight: 800,
              fontSize: '1rem',
              textTransform: 'uppercase'
            }}
          >
            <PlusCircle size={20} strokeWidth={2.5} />
            <span>Create New Process</span>
          </div>
          <button
            type="button"
            className="neo-btn neo-btn-sm"
            onClick={onClose}
            style={{ padding: '0.2rem 0.5rem', minWidth: 'unset' }}
            aria-label="Tutup form"
          >
            <X size={16} strokeWidth={3} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {errorMessage && (
              <div
                style={{
                  backgroundColor: '#FF9BCB',
                  border: '2px solid #171717',
                  borderRadius: '4px',
                  padding: '0.5rem 0.75rem',
                  fontSize: '0.82rem',
                  fontWeight: 700
                }}
              >
                {errorMessage}
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="process-name">
                Process Name
              </label>
              <input
                id="process-name"
                type="text"
                className="neo-input"
                placeholder="Contoh: Web Server / Compiler / Game"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="cpu-burst">
                CPU Burst Time (Unit Ticks)
              </label>
              <input
                id="cpu-burst"
                type="number"
                min="1"
                max="20"
                className="neo-input"
                value={burstTime}
                onChange={(e) => setBurstTime(e.target.value)}
                required
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Jumlah siklus CPU yang dibutuhkan hingga proses selesai.
              </span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="process-priority">
                Prioritas Penjadwalan (1-5, 1 = Paling Prioritas)
              </label>
              <select
                id="process-priority"
                className="neo-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="1">1 - Paling Tinggi (Real-Time Task)</option>
                <option value="2">2 - Tinggi (System Task)</option>
                <option value="3">3 - Normal (Standard User App)</option>
                <option value="4">4 - Rendah (Background Sync)</option>
                <option value="5">5 - Paling Rendah (Batch Processing)</option>
              </select>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Digunakan saat algoritma <strong>Priority Scheduling</strong> aktif.
              </span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="parent-process">
                Parent Process (Opsional)
              </label>
              <select
                id="parent-process"
                className="neo-select"
                value={parentPid}
                onChange={(e) => setParentPid(e.target.value)}
              >
                <option value="">None (Root Process)</option>
                {existingProcesses
                  .filter((p) => p.state !== 'TERMINATED')
                  .map((p) => (
                    <option key={p.pid} value={p.pid}>
                      #{p.pid} - {p.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="neo-btn neo-btn-white"
              onClick={onClose}
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="neo-btn neo-btn-primary"
            >
              CREATE PROCESS
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
