import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header.jsx';
import StatisticsCards from './components/StatisticsCards.jsx';
import SimulationControls from './components/SimulationControls.jsx';
import ProcessStateDiagram from './components/ProcessStateDiagram.jsx';
import CpuPanel from './components/CpuPanel.jsx';
import ReadyQueueStrip from './components/ReadyQueueStrip.jsx';
import GanttChart from './components/GanttChart.jsx';
import ContextSwitchPanel from './components/ContextSwitchPanel.jsx';
import ProcessTable from './components/ProcessTable.jsx';
import PcbPanel from './components/PcbPanel.jsx';
import ProcessFormModal from './components/ProcessFormModal.jsx';
import EventLog from './components/EventLog.jsx';
import LearningGuide from './components/LearningGuide.jsx';

import {
  INITIAL_STATE,
  nextStep,
  createProcess,
  requestIO,
  completeIO,
  terminateProcess,
  loadDemoData,
  loadPresetScenario,
  resetSimulation,
  setSchedulingAlgorithm,
  setTimeQuantum,
  getProcessStatistics,
  canSimulateStep,
  exportSimulationToJson,
  importSimulationFromJson
} from './logic/processSimulator.js';

export default function App() {
  const [simState, setSimState] = useState(INITIAL_STATE);
  const [isAutoRunning, setIsAutoRunning] = useState(false);
  const [speedMs, setSpeedMs] = useState(1200);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  const autoRunTimerRef = useRef(null);

  // Status simulasi untuk badge
  const canStep = canSimulateStep(simState);
  const activeProcesses = simState.processes.filter((p) => p.state !== 'TERMINATED');
  let simulationStatus = 'MANUAL';
  if (simState.processes.length > 0 && activeProcesses.length === 0) {
    simulationStatus = 'COMPLETED';
  } else if (isAutoRunning) {
    simulationStatus = 'RUNNING';
  }

  // Auto Run Interval Effect dengan proteksi Idle Loop
  useEffect(() => {
    if (!isAutoRunning) {
      if (autoRunTimerRef.current) {
        clearInterval(autoRunTimerRef.current);
        autoRunTimerRef.current = null;
      }
      return;
    }

    autoRunTimerRef.current = setInterval(() => {
      setSimState((prevState) => {
        // Guard: Jika tidak ada proses yang bisa dijadwalkan, hentikan timer
        if (!canSimulateStep(prevState)) {
          setIsAutoRunning(false);
          return prevState;
        }
        return nextStep(prevState);
      });
    }, speedMs);

    return () => {
      if (autoRunTimerRef.current) {
        clearInterval(autoRunTimerRef.current);
        autoRunTimerRef.current = null;
      }
    };
  }, [isAutoRunning, speedMs]);

  // Handlers untuk Aksi Simulasi
  const handleNextStep = () => {
    setSimState((prev) => nextStep(prev));
  };

  const handleStartAutoRun = () => {
    if (canSimulateStep(simState)) {
      setIsAutoRunning(true);
    }
  };

  const handlePauseAutoRun = () => {
    setIsAutoRunning(false);
    if (autoRunTimerRef.current) {
      clearInterval(autoRunTimerRef.current);
      autoRunTimerRef.current = null;
    }
  };

  const handleResetSimulation = () => {
    setIsAutoRunning(false);
    if (autoRunTimerRef.current) {
      clearInterval(autoRunTimerRef.current);
      autoRunTimerRef.current = null;
    }
    setSimState(resetSimulation());
  };

  const handleCreateProcess = (formData) => {
    setSimState((prev) => createProcess(prev, formData));
  };

  const handleLoadDemoData = () => {
    setIsAutoRunning(false);
    if (autoRunTimerRef.current) {
      clearInterval(autoRunTimerRef.current);
      autoRunTimerRef.current = null;
    }
    setSimState((prev) => loadDemoData(prev));
  };

  const handleLoadScenario = (scenarioKey) => {
    setIsAutoRunning(false);
    if (autoRunTimerRef.current) {
      clearInterval(autoRunTimerRef.current);
      autoRunTimerRef.current = null;
    }
    setSimState((prev) => loadPresetScenario(prev, scenarioKey));
  };

  const handleChangeAlgorithm = (algo) => {
    setSimState((prev) => setSchedulingAlgorithm(prev, algo));
  };

  const handleChangeQuantum = (q) => {
    setSimState((prev) => setTimeQuantum(prev, q));
  };

  const handleRequestIO = (pid) => {
    setSimState((prev) => requestIO(prev, pid));
  };

  const handleCompleteIO = (pid) => {
    setSimState((prev) => completeIO(prev, pid));
  };

  const handleTerminateProcess = (pid, reason = 'MANUAL_TERMINATION') => {
    setSimState((prev) => terminateProcess(prev, pid, reason));
  };

  const handleSelectProcess = (pid) => {
    setSimState((prev) => ({
      ...prev,
      selectedPid: pid
    }));
  };

  const handleClearLog = () => {
    setSimState((prev) => ({
      ...prev,
      logs: []
    }));
  };

  const handleExportJson = () => {
    const jsonStr = exportSimulationToJson(simState);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `os-simulasi-kelompok2-${simState.algorithm.toLowerCase()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (jsonString) => {
    setIsAutoRunning(false);
    if (autoRunTimerRef.current) {
      clearInterval(autoRunTimerRef.current);
      autoRunTimerRef.current = null;
    }
    setSimState((prev) => importSimulationFromJson(prev, jsonString));
  };

  // Kalkulasi data statistik & turunan
  const statistics = getProcessStatistics(simState);
  const runningProcess = simState.processes.find(
    (p) => p.pid === simState.runningPid
  );
  const selectedProcess = simState.processes.find(
    (p) => p.pid === simState.selectedPid
  );

  return (
    <div className="app-container">
      {/* ========================================================
          BAGIAN 1 — HEADER (Identitas, Kelompok 2, & Top Navbar)
          ======================================================== */}
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Banner informasi jika pengguna berada di sub-tab selain Dashboard Utama */}
      {activeTab !== 'dashboard' && (
        <div
          style={{
            backgroundColor: '#FFD84D',
            border: '2.5px solid #171717',
            boxShadow: '4px 4px 0px #171717',
            borderRadius: '6px',
            padding: '0.75rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem'
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
            Anda sedang melihat tampilan fokus: <strong>{activeTab.toUpperCase()}</strong>.
          </div>
          <button
            type="button"
            className="neo-btn neo-btn-white neo-btn-sm"
            onClick={() => setActiveTab('dashboard')}
          >
            TAMPILKAN DASHBOARD LENGKAP
          </button>
        </div>
      )}

      {/* ========================================================
          BAGIAN 2 — STATISTICS CARDS (7 Kartu Horizontal)
          ======================================================== */}
      <StatisticsCards stats={statistics} />

      {/* ========================================================
          BAGIAN 3 — SIMULATION CONTROL BAR (Algoritma, Step, Demo, Export)
          ======================================================== */}
      <SimulationControls
        isAutoRunning={isAutoRunning}
        simulationStatus={simulationStatus}
        canStep={canStep}
        onNextStep={handleNextStep}
        onStartAutoRun={handleStartAutoRun}
        onPauseAutoRun={handlePauseAutoRun}
        onResetSimulation={handleResetSimulation}
        onOpenCreateModal={() => setIsCreateModalOpen(true)}
        onLoadDemoData={handleLoadDemoData}
        speedMs={speedMs}
        onChangeSpeed={setSpeedMs}
        stepCount={simState.stepCount}
        algorithm={simState.algorithm}
        onChangeAlgorithm={handleChangeAlgorithm}
        timeQuantum={simState.timeQuantum}
        onChangeQuantum={handleChangeQuantum}
        onLoadScenario={handleLoadScenario}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
      />

      {/* ========================================================
          BAGIAN 4 — ANTREAN READY STRIP
          ======================================================== */}
      {(activeTab === 'dashboard' || activeTab === 'system') && (
        <ReadyQueueStrip
          readyQueue={simState.readyQueue}
          processes={simState.processes}
          onSelectProcess={handleSelectProcess}
        />
      )}

      {/* ========================================================
          BAGIAN 5 — PROCESS STATE DIAGRAM & CPU PROCESSING UNIT
          ======================================================== */}
      {(activeTab === 'dashboard' || activeTab === 'system') && (
        <div className="dashboard-grid">
          <ProcessStateDiagram
            processes={simState.processes}
            runningPid={simState.runningPid}
            onSelectProcess={handleSelectProcess}
          />

          <CpuPanel
            cpu={simState.cpu}
            runningProcess={runningProcess}
            onRequestIO={handleRequestIO}
            onTerminateProcess={handleTerminateProcess}
          />
        </div>
      )}

      {/* ========================================================
          BAGIAN 6 — VISUAL GANTT CHART & EVALUATION METRICS
          ======================================================== */}
      {(activeTab === 'dashboard' || activeTab === 'gantt' || activeTab === 'system') && (
        <GanttChart
          ganttTimeline={simState.ganttTimeline}
          processes={simState.processes}
          statistics={statistics}
          algorithm={simState.algorithm}
          timeQuantum={simState.timeQuantum}
        />
      )}

      {/* ========================================================
          BAGIAN 7 — CONTEXT SWITCH SIMULATOR (Panel Besar Lebar Penuh)
          ======================================================== */}
      {(activeTab === 'dashboard' || activeTab === 'system' || activeTab === 'history') && (
        <ContextSwitchPanel
          contextSwitchData={simState.contextSwitchData}
        />
      )}

      {/* ========================================================
          BAGIAN 8 — TABEL PROCESS & PROCESS CONTROL BLOCK (PCB)
          ======================================================== */}
      {(activeTab === 'dashboard' || activeTab === 'user') && (
        <div className="dashboard-grid">
          <ProcessTable
            processes={simState.processes}
            selectedPid={simState.selectedPid}
            runningPid={simState.runningPid}
            onSelectProcess={handleSelectProcess}
            onRequestIO={handleRequestIO}
            onCompleteIO={handleCompleteIO}
            onTerminateProcess={handleTerminateProcess}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onLoadDemoData={handleLoadDemoData}
          />

          <PcbPanel
            selectedProcess={selectedProcess}
            readyQueue={simState.readyQueue}
            runningPid={simState.runningPid}
            algorithm={simState.algorithm}
            timeQuantum={simState.timeQuantum}
          />
        </div>
      )}

      {/* ========================================================
          BAGIAN 9 — SIMULATION EVENT LOG (Panel Lebar Penuh)
          ======================================================== */}
      {(activeTab === 'dashboard' || activeTab === 'history') && (
        <EventLog
          logs={simState.logs}
          onClearLog={handleClearLog}
        />
      )}

      {/* ========================================================
          BAGIAN 10 — PANDUAN BELAJAR TEORI SISTEM OPERASI (5 Kartu)
          ======================================================== */}
      {(activeTab === 'dashboard' || activeTab === 'about') && (
        <LearningGuide />
      )}

      {/* Modal Pembuatan Process Baru */}
      <ProcessFormModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateProcess={handleCreateProcess}
        existingProcesses={simState.processes}
      />

      {/* ========================================================
          BAGIAN 11 — FOOTER (Identitas Kelompok 2 & Mata Kuliah)
          ======================================================== */}
      <footer className="app-footer">
        <div>
          <strong>PROCESS MANAGEMENT SIMULATOR</strong> • KELOMPOK 2 • SISTEM OPERASI
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          Simulasi edukasi interaktif Teknik Informatika — Process State, PCB, Multi-Algorithm (FIFO, Round Robin, SJF, Priority), Gantt Chart & Context Switch
        </div>
      </footer>
    </div>
  );
}
