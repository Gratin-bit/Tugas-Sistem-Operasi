import React, { useRef } from 'react';
import {
  StepForward,
  Play,
  Pause,
  RotateCcw,
  PlusCircle,
  Database,
  Gauge,
  Sliders,
  Download,
  Upload,
  Cpu
} from 'lucide-react';

export default function SimulationControls({
  isAutoRunning,
  simulationStatus,
  canStep,
  onNextStep,
  onStartAutoRun,
  onPauseAutoRun,
  onResetSimulation,
  onOpenCreateModal,
  onLoadDemoData,
  speedMs,
  onChangeSpeed,
  stepCount,
  algorithm = 'FIFO',
  onChangeAlgorithm,
  timeQuantum = 2,
  onChangeQuantum,
  onLoadScenario,
  onExportJson,
  onImportJson
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string' && onImportJson) {
        onImportJson(content);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {/* Baris Kontrol Utama */}
      <div className="controls-card">
        <div className="controls-actions">
          {/* Tombol Step Forward */}
          <button
            type="button"
            className="neo-btn neo-btn-primary"
            onClick={onNextStep}
            disabled={isAutoRunning}
            title={
              isAutoRunning
                ? 'Hentikan AUTO RUN terlebih dahulu untuk melakukan langkah manual'
                : 'Jalankan satu langkah simulasi (NEXT STEP)'
            }
          >
            <StepForward size={18} strokeWidth={2.5} />
            <span>NEXT STEP</span>
          </button>

          {/* Tombol Auto Run */}
          {!isAutoRunning ? (
            <button
              type="button"
              className="neo-btn neo-btn-success"
              onClick={onStartAutoRun}
              disabled={!canStep}
              title={
                !canStep
                  ? 'Tidak ada proses yang bisa dijadwalkan. Buat proses atau muat demo.'
                  : 'Jalankan simulasi secara otomatis'
              }
            >
              <Play size={18} strokeWidth={2.5} />
              <span>AUTO RUN</span>
            </button>
          ) : (
            <button
              type="button"
              className="neo-btn neo-btn-danger"
              onClick={onPauseAutoRun}
              title="Jeda simulasi otomatis (PAUSE)"
            >
              <Pause size={18} strokeWidth={2.5} />
              <span>PAUSE</span>
            </button>
          )}

          {/* Tombol Reset */}
          <button
            type="button"
            className="neo-btn neo-btn-white"
            onClick={onResetSimulation}
            title="Reset simulasi ke kondisi awal"
          >
            <RotateCcw size={18} strokeWidth={2.5} />
            <span>RESET</span>
          </button>

          {/* Tombol Create Process */}
          <button
            type="button"
            className="neo-btn neo-btn-purple"
            onClick={onOpenCreateModal}
            title="Buat proses baru (+ CREATE PROCESS)"
          >
            <PlusCircle size={18} strokeWidth={2.5} />
            <span>+ CREATE</span>
          </button>

          {/* Tombol Load Demo Data */}
          <button
            type="button"
            className="neo-btn neo-btn-info"
            onClick={onLoadDemoData}
            disabled={isAutoRunning}
            title="Muat data contoh proses simulasi"
          >
            <Database size={18} strokeWidth={2.5} />
            <span>DEMO FIFO</span>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {/* Speed Selector */}
          <div className="controls-speed">
            <Gauge size={16} />
            <span>Speed:</span>
            <select
              className="neo-select"
              value={speedMs}
              onChange={(e) => onChangeSpeed(Number(e.target.value))}
              disabled={isAutoRunning}
              style={{
                padding: '0.2rem 0.5rem',
                fontSize: '0.8rem',
                border: '1.5px solid #171717',
                backgroundColor: '#FFFFFF'
              }}
            >
              <option value={1800}>0.5x (1.8s)</option>
              <option value={1200}>1x (1.2s)</option>
              <option value={700}>2x (0.7s)</option>
            </select>
          </div>

          {/* Status Simulasi Badge */}
          <div
            className="neo-badge"
            style={{
              backgroundColor:
                simulationStatus === 'RUNNING'
                  ? 'var(--color-running)'
                  : simulationStatus === 'COMPLETED'
                  ? 'var(--color-terminated)'
                  : '#FFFFFF',
              padding: '0.45rem 0.75rem',
              fontSize: '0.82rem',
              fontWeight: 800
            }}
          >
            STATUS: {simulationStatus}
          </div>

          {/* Counter Langkah */}
          <div
            className="neo-badge"
            style={{
              backgroundColor: '#FFFFFF',
              padding: '0.45rem 0.75rem',
              fontSize: '0.82rem'
            }}
          >
            Langkah: #{stepCount}
          </div>
        </div>
      </div>

      {/* Baris Kedua: Pemilih Algoritma CPU, Quantum, Skenario & JSON */}
      <div
        className="neo-card"
        style={{
          padding: '0.75rem 1rem',
          backgroundColor: '#FFFDF7',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}
      >
        {/* Kontrol Algoritma */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 800, fontSize: '0.85rem' }}>
            <Cpu size={16} />
            <span>ALGORITMA SCHEDULER:</span>
          </div>

          <select
            className="neo-select"
            value={algorithm}
            onChange={(e) => onChangeAlgorithm && onChangeAlgorithm(e.target.value)}
            disabled={isAutoRunning}
            style={{
              fontWeight: 700,
              padding: '0.3rem 0.6rem',
              fontSize: '0.85rem',
              backgroundColor: '#FFFFFF'
            }}
          >
            <option value="FIFO">FIFO / FCFS (First-In First-Out)</option>
            <option value="RR">Round Robin (Time Sharing)</option>
            <option value="SJF">SJF (Shortest Job First)</option>
            <option value="PRIORITY">Priority Scheduling (Prioritas 1-5)</option>
          </select>

          {/* Input Quantum khusus Round Robin */}
          {algorithm === 'RR' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Time Quantum (q):</span>
              <input
                type="number"
                min="1"
                max="10"
                value={timeQuantum}
                onChange={(e) => onChangeQuantum && onChangeQuantum(e.target.value)}
                disabled={isAutoRunning}
                className="neo-input"
                style={{
                  width: '60px',
                  padding: '0.2rem 0.4rem',
                  fontSize: '0.85rem',
                  fontWeight: 800,
                  textAlign: 'center'
                }}
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ticks</span>
            </div>
          )}
        </div>

        {/* Quick Skenario & Import/Export */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Sliders size={15} />
            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Skenario:</span>
            <select
              className="neo-select"
              onChange={(e) => {
                if (e.target.value && onLoadScenario) {
                  onLoadScenario(e.target.value);
                  e.target.value = '';
                }
              }}
              defaultValue=""
              disabled={isAutoRunning}
              style={{
                fontSize: '0.8rem',
                padding: '0.25rem 0.5rem',
                backgroundColor: '#FFFFFF'
              }}
            >
              <option value="" disabled>Pilih Contoh Kasus...</option>
              <option value="standard">1. Standard Demo (FIFO)</option>
              <option value="round_robin_demo">2. Round Robin Time-Sharing</option>
              <option value="sjf_benchmark">3. SJF Short vs Long Burst</option>
              <option value="priority_workload">4. Priority Workload (Kernel vs User)</option>
            </select>
          </div>

          {/* Export JSON */}
          <button
            type="button"
            className="neo-btn neo-btn-white neo-btn-sm"
            onClick={onExportJson}
            title="Unduh seluruh state dan log ke file JSON"
          >
            <Download size={14} />
            <span>EXPORT JSON</span>
          </button>

          {/* Import JSON */}
          <button
            type="button"
            className="neo-btn neo-btn-white neo-btn-sm"
            onClick={() => fileInputRef.current?.click()}
            title="Muat state simulasi dari file JSON"
          >
            <Upload size={14} />
            <span>IMPORT JSON</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            style={{ display: 'none' }}
          />
        </div>
      </div>
    </div>
  );
}
