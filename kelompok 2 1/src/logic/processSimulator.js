/**
 * processSimulator.js
 * Modul logika simulasi utama untuk Sistem Operasi - Manajemen Process.
 * Dibuat untuk: Kelompok 2 - Mata Kuliah Sistem Operasi (Teknik Informatika - UNIS).
 *
 * Fitur materi yang diimplementasikan:
 * 1. Process State (NEW, READY, RUNNING, WAITING, TERMINATED)
 * 2. Process Control Block (PCB) komprehensif
 * 3. Context Switch (Save & Restore Registers, PC, Kernel Mode overhead)
 * 4. Multi-Algorithm CPU Scheduling:
 *    - FIFO / FCFS (First-In First-Out)
 *    - Round Robin (RR) dengan Time Quantum dinamis
 *    - Shortest Job First (SJF)
 *    - Priority Scheduling (Prioritas 1-5, 1 = Tertinggi)
 * 5. Visual Gantt Chart & Real-Time Performance Evaluation:
 *    - Arrival Time (AT), Burst Time (BT), Completion Time (CT)
 *    - Turnaround Time (TAT = CT - AT)
 *    - Waiting Time (WT = TAT - BT)
 *    - Average Waiting Time (AWT) & Average Turnaround Time (ATT)
 *    - CPU Utilization % & Throughput
 * 6. Skenario Preset Terpadu (Standard, SJF Convoy Test, Priority, I/O Bound)
 * 7. Ekspor & Impor Skenario (JSON)
 */

import { getCurrentTimestamp } from '../utils/formatTime.js';

// Status awal simulasi
export const INITIAL_STATE = {
  stepCount: 0,
  processes: [],
  readyQueue: [], // Antrean PID
  runningPid: null, // PID aktif di CPU
  previousPid: null, // PID sebelumnya (deteksi Context Switch)
  algorithm: 'FIFO', // 'FIFO' | 'RR' | 'SJF' | 'PRIORITY'
  timeQuantum: 2, // Default quantum untuk Round Robin
  currentQuantumTicks: 0, // Ticks yang telah dijalankan proses saat ini pada time slice
  contextSwitchData: {
    count: 0,
    lastSwitch: null,
    history: []
  },
  cpu: {
    status: 'IDLE', // 'IDLE' | 'RUNNING'
    currentPid: null,
    totalTicks: 0
  },
  ganttTimeline: [], // Array entri Gantt: { tick, pid, name, isContextSwitch }
  logs: [
    {
      id: 1,
      step: 0,
      time: getCurrentTimestamp(),
      type: 'INFO',
      message: 'Simulasi Sistem Operasi siap. Pilih algoritma atau klik "LOAD DEMO DATA".'
    }
  ],
  selectedPid: null,
  nextPidCounter: 1001,
  autoRunSpeedMs: 1200
};

/**
 * Menambahkan catatan log ke dalam riwayat event simulasi.
 */
function createLogEntry(step, message, type = 'INFO') {
  return {
    id: Date.now() + Math.random(),
    step,
    time: getCurrentTimestamp(),
    type,
    message
  };
}

/**
 * Memeriksa apakah ada proses yang dapat disimulasikan oleh CPU/Scheduler.
 */
export function canSimulateStep(state) {
  if (!state.processes || state.processes.length === 0) return false;

  const hasNew = state.processes.some((p) => p.state === 'NEW');
  const hasRunning = state.runningPid !== null;
  const hasReady = state.readyQueue && state.readyQueue.length > 0;

  return hasNew || hasRunning || hasReady;
}

/**
 * Menghitung ringkasan statistik dan metrik evaluasi algoritma CPU.
 */
export function getProcessStatistics(state) {
  const processes = state.processes || [];
  const completedProcesses = processes.filter(
    (p) => p.state === 'TERMINATED' && p.turnaroundTime !== null && p.turnaroundTime !== undefined
  );

  const totalWaitingTime = completedProcesses.reduce((acc, p) => acc + (p.waitingTime || 0), 0);
  const totalTurnaroundTime = completedProcesses.reduce((acc, p) => acc + (p.turnaroundTime || 0), 0);

  const avgWaitingTime = completedProcesses.length > 0
    ? (totalWaitingTime / completedProcesses.length).toFixed(2)
    : '0.00';
  const avgTurnaroundTime = completedProcesses.length > 0
    ? (totalTurnaroundTime / completedProcesses.length).toFixed(2)
    : '0.00';

  const totalTicks = state.cpu.totalTicks || 0;
  const busyTicks = state.ganttTimeline.filter((g) => g.pid !== null).length;
  const cpuUtilization = totalTicks > 0
    ? ((busyTicks / totalTicks) * 100).toFixed(1)
    : '0.0';
  const throughput = totalTicks > 0
    ? (completedProcesses.length / totalTicks).toFixed(3)
    : '0.000';

  return {
    total: processes.length,
    newCount: processes.filter((p) => p.state === 'NEW').length,
    readyCount: processes.filter((p) => p.state === 'READY').length,
    runningCount: processes.filter((p) => p.state === 'RUNNING').length,
    waitingCount: processes.filter((p) => p.state === 'WAITING').length,
    terminatedCount: processes.filter((p) => p.state === 'TERMINATED').length,
    contextSwitches: state.contextSwitchData.count,
    avgWaitingTime,
    avgTurnaroundTime,
    cpuUtilization,
    throughput,
    completedCount: completedProcesses.length
  };
}

/**
 * 1. CREATE PROCESS
 * Membuat Process baru dengan state awal NEW dan inisialisasi PCB lengkap.
 */
export function createProcess(state, { name, burstTime, priority = 3, parentPid = null }) {
  const pid = state.nextPidCounter;
  const cleanName = name && name.trim() ? name.trim() : `Process-${pid}`;
  const burst = parseInt(burstTime, 10);
  const validatedBurst = isNaN(burst) || burst < 1 ? 1 : burst;
  const numPriority = Math.max(1, Math.min(5, parseInt(priority, 10) || 3));

  const priorityLabels = {
    1: '1 (Paling Tinggi / Real-Time)',
    2: '2 (Tinggi / Sistem)',
    3: '3 (Normal / Aplikasi)',
    4: '4 (Rendah / Background)',
    5: '5 (Paling Rendah / Batch)'
  };

  // Struktur Process Control Block (PCB)
  const newPcb = {
    pid,
    name: cleanName,
    parentPid: parentPid ? Number(parentPid) : null,
    owner: 'student',
    state: 'NEW',
    pc: 0,
    burstTime: validatedBurst,
    remainingBurst: validatedBurst,
    cpuTicks: 0,
    registers: {
      r1: 0,
      r2: 0,
      acc: 0
    },
    ioStatus: 'NONE',
    memoryAllocated: `${32 + (pid % 5) * 16} KB`,
    priority: numPriority,
    priorityLabel: priorityLabels[numPriority],
    createdAtStep: state.stepCount,
    arrivalTime: state.cpu.totalTicks, // Arrival Time untuk kalkulasi Gantt
    startTime: null,
    completionTime: null,
    turnaroundTime: null,
    waitingTime: null,
    terminatedAtStep: null,
    terminationReason: null
  };

  const log = createLogEntry(
    state.stepCount,
    `[CREATE] PID #${pid} (${cleanName}) dibuat (Burst: ${validatedBurst}, Prioritas: ${numPriority}). State awal: NEW. PCB dialokasikan.`,
    'CREATE'
  );

  return {
    ...state,
    nextPidCounter: pid + 1,
    processes: [...state.processes, newPcb],
    selectedPid: state.selectedPid ?? pid,
    logs: [log, ...state.logs]
  };
}

/**
 * 2. PREPARE PROCESS (NEW -> READY)
 * Menyiapkan process baru agar masuk ke antrean READY sesuai algoritma scheduling.
 */
export function prepareProcess(state, pid) {
  const target = state.processes.find((p) => p.pid === pid);
  if (!target || target.state !== 'NEW') return state;

  const nextStepCount = state.stepCount + 1;

  const updatedProcesses = state.processes.map((p) => {
    if (p.pid === pid) {
      return { ...p, state: 'READY' };
    }
    return p;
  });

  const updatedReadyQueue = [...state.readyQueue, pid];
  const log = createLogEntry(
    nextStepCount,
    `[STATE: ADMIT] PID #${pid} (${target.name}) berpindah dari NEW ke READY. Masuk ke antrean penjadwalan (posisi #${updatedReadyQueue.length}).`,
    'STATE'
  );

  return {
    ...state,
    stepCount: nextStepCount,
    processes: updatedProcesses,
    readyQueue: updatedReadyQueue,
    logs: [log, ...state.logs]
  };
}

/**
 * Mendapatkan process READY berikutnya sesuai algoritma penjadwalan aktif.
 */
export function getNextReadyProcess(state) {
  if (!state.readyQueue || state.readyQueue.length === 0) return null;

  // 1. SJF (Shortest Job First) -> Pilih yang remaining burst terkecil
  if (state.algorithm === 'SJF') {
    let bestPid = state.readyQueue[0];
    let minBurst = Infinity;
    for (const pid of state.readyQueue) {
      const proc = state.processes.find((p) => p.pid === pid);
      if (proc && proc.remainingBurst < minBurst) {
        minBurst = proc.remainingBurst;
        bestPid = pid;
      }
    }
    return state.processes.find((p) => p.pid === bestPid) || null;
  }

  // 2. PRIORITY SCHEDULING -> Nilai angka 1 = Prioritas Tertinggi
  if (state.algorithm === 'PRIORITY') {
    let bestPid = state.readyQueue[0];
    let highestPri = Infinity;
    for (const pid of state.readyQueue) {
      const proc = state.processes.find((p) => p.pid === pid);
      const pri = typeof proc?.priority === 'number' ? proc.priority : 3;
      if (pri < highestPri) {
        highestPri = pri;
        bestPid = pid;
      }
    }
    return state.processes.find((p) => p.pid === bestPid) || null;
  }

  // 3. FIFO & ROUND ROBIN -> Mengambil proses terdepan (Head)
  const nextPid = state.readyQueue[0];
  return state.processes.find((p) => p.pid === nextPid) || null;
}

/**
 * 3. SCHEDULE NEXT PROCESS (READY -> RUNNING)
 * Mengambil process dari antrean READY sesuai algoritma aktif dan mengalokasikannya ke CPU.
 */
export function scheduleNextProcess(state) {
  if (!state.readyQueue || state.readyQueue.length === 0) return state;

  const nextProcess = getNextReadyProcess(state);
  if (!nextProcess) return state;

  const nextPid = nextProcess.pid;
  const remainingQueue = state.readyQueue.filter((pid) => pid !== nextPid);
  const nextStepCount = state.stepCount + 1;

  // Deteksi Context Switch jika PID berbeda dari proses sebelumnya
  const isContextSwitch = state.previousPid !== null && state.previousPid !== nextPid;
  let newContextSwitchData = { ...state.contextSwitchData };
  let switchLog = null;

  if (isContextSwitch) {
    const prevProcess = state.processes.find((p) => p.pid === state.previousPid);
    const newCount = state.contextSwitchData.count + 1;

    const switchRecord = {
      id: newCount,
      step: nextStepCount,
      fromPid: state.previousPid,
      fromName: prevProcess ? prevProcess.name : `PID #${state.previousPid}`,
      savedContext: {
        pc: prevProcess ? prevProcess.pc : 0,
        r1: prevProcess ? prevProcess.registers.r1 : 0,
        r2: prevProcess ? prevProcess.registers.r2 : 0
      },
      toPid: nextPid,
      toName: nextProcess.name,
      restoredContext: {
        pc: nextProcess.pc,
        r1: nextProcess.registers.r1,
        r2: nextProcess.registers.r2
      },
      time: getCurrentTimestamp()
    };

    newContextSwitchData = {
      count: newCount,
      lastSwitch: switchRecord,
      history: [switchRecord, ...state.contextSwitchData.history.slice(0, 19)]
    };

    switchLog = createLogEntry(
      nextStepCount,
      `[CONTEXT SWITCH #${newCount}] CPU beralih dari PID #${state.previousPid} ke PID #${nextPid}. Context lama disimpan ke PCB, context baru dipulihkan.`,
      'SWITCH'
    );
  }

  // Update State proses yang dialokasikan ke RUNNING
  const updatedProcesses = state.processes.map((p) => {
    if (p.pid === nextPid) {
      return {
        ...p,
        state: 'RUNNING',
        startTime: p.startTime === null ? state.cpu.totalTicks : p.startTime
      };
    }
    return p;
  });

  const algoLabels = {
    FIFO: 'FIFO (First In First Out)',
    RR: `Round Robin (Quantum = ${state.timeQuantum})`,
    SJF: `SJF (Shortest Job First - Sisa: ${nextProcess.remainingBurst} ticks)`,
    PRIORITY: `Priority Scheduling (Prioritas #${nextProcess.priority})`
  };

  const dispatchLog = createLogEntry(
    nextStepCount,
    `[DISPATCH (${state.algorithm})] PID #${nextPid} (${nextProcess.name}) dialokasikan ke CPU via ${algoLabels[state.algorithm] || state.algorithm}.`,
    'DISPATCH'
  );

  const logsToAdd = switchLog ? [switchLog, dispatchLog] : [dispatchLog];

  return {
    ...state,
    stepCount: nextStepCount,
    processes: updatedProcesses,
    readyQueue: remainingQueue,
    runningPid: nextPid,
    previousPid: nextPid,
    currentQuantumTicks: 0, // Reset counter time quantum untuk proses baru
    contextSwitchData: newContextSwitchData,
    cpu: {
      status: 'RUNNING',
      currentPid: nextPid,
      totalTicks: state.cpu.totalTicks
    },
    logs: [...logsToAdd, ...state.logs]
  };
}

/**
 * 3.5 PREEMPT RUNNING PROCESS FOR PRIORITY (Preemptive Priority Scheduling)
 * Terjadi ketika proses di antrean READY memiliki prioritas lebih tinggi (angka lebih kecil)
 * dibanding proses yang sedang RUNNING di CPU.
 */
export function preemptRunningProcessForPriority(state, higherPid) {
  const currentPid = state.runningPid;
  const prevProcess = state.processes.find((p) => p.pid === currentPid);
  const nextProcess = state.processes.find((p) => p.pid === higherPid);
  if (!prevProcess || !nextProcess) return state;

  const nextStepCount = state.stepCount + 1;
  const newCount = state.contextSwitchData.count + 1;

  // Catat Context Switch
  const switchRecord = {
    id: newCount,
    step: nextStepCount,
    fromPid: currentPid,
    fromName: prevProcess.name,
    savedContext: {
      pc: prevProcess.pc,
      r1: prevProcess.registers.r1,
      r2: prevProcess.registers.r2
    },
    toPid: higherPid,
    toName: nextProcess.name,
    restoredContext: {
      pc: nextProcess.pc,
      r1: nextProcess.registers.r1,
      r2: nextProcess.registers.r2
    },
    time: getCurrentTimestamp()
  };

  const newContextSwitchData = {
    count: newCount,
    lastSwitch: switchRecord,
    history: [switchRecord, ...state.contextSwitchData.history.slice(0, 19)]
  };

  // Update State:
  // Proses lama (prioritas lebih rendah) kembali ke antrean READY
  // Proses baru (prioritas lebih tinggi) menjadi RUNNING
  const updatedProcesses = state.processes.map((p) => {
    if (p.pid === currentPid) {
      return { ...p, state: 'READY' };
    }
    if (p.pid === higherPid) {
      return {
        ...p,
        state: 'RUNNING',
        startTime: p.startTime === null ? state.cpu.totalTicks : p.startTime
      };
    }
    return p;
  });

  // Susun ulang antrean READY: buang higherPid, masukkan currentPid
  const remainingQueue = state.readyQueue.filter((pid) => pid !== higherPid);
  const updatedReadyQueue = [...remainingQueue, currentPid];

  const preemptLog = createLogEntry(
    nextStepCount,
    `[PRIORITY PREEMPTION] PID #${higherPid} (${nextProcess.name}, Prioritas #${nextProcess.priority}) merebut CPU dari PID #${currentPid} (${prevProcess.name}, Prioritas #${prevProcess.priority}). Context Switch terjadi!`,
    'SWITCH'
  );

  return {
    ...state,
    stepCount: nextStepCount,
    processes: updatedProcesses,
    readyQueue: updatedReadyQueue,
    runningPid: higherPid,
    previousPid: higherPid,
    currentQuantumTicks: 0,
    contextSwitchData: newContextSwitchData,
    cpu: {
      status: 'RUNNING',
      currentPid: higherPid,
      totalTicks: state.cpu.totalTicks
    },
    logs: [preemptLog, ...state.logs]
  };
}

/**
 * 4. EXECUTE CPU TICK
 * Menjalankan 1 unit siklus CPU untuk process yang sedang RUNNING.
 */
export function executeCpuTick(state) {
  if (state.runningPid === null) return state;

  const currentPid = state.runningPid;
  const currentProcess = state.processes.find((p) => p.pid === currentPid);
  if (!currentProcess) return state;

  const nextStepCount = state.stepCount + 1;
  const newPc = currentProcess.pc + 1;
  const newRemaining = currentProcess.remainingBurst - 1;
  const newTicks = currentProcess.cpuTicks + 1;
  const newTotalTicks = state.cpu.totalTicks + 1;
  const newR1 = newPc * 2;
  const newR2 = Math.max(0, newRemaining);
  const newAcc = newPc * 10 + 5;
  const newQuantumTicks = state.currentQuantumTicks + 1;

  // Catat blok ke Gantt Chart Timeline
  const ganttEntry = {
    tick: newTotalTicks,
    step: nextStepCount,
    pid: currentPid,
    name: currentProcess.name,
    time: getCurrentTimestamp()
  };
  const updatedGantt = [...state.ganttTimeline, ganttEntry];

  // KASUS A: Process Selesai (TERMINATED)
  if (newRemaining <= 0) {
    const arrival = currentProcess.arrivalTime ?? 0;
    const turnaround = Math.max(1, newTotalTicks - arrival);
    const waiting = Math.max(0, turnaround - currentProcess.burstTime);

    const updatedProcesses = state.processes.map((p) => {
      if (p.pid === currentPid) {
        return {
          ...p,
          pc: newPc,
          remainingBurst: 0,
          cpuTicks: newTicks,
          registers: { r1: newR1, r2: 0, acc: newAcc },
          state: 'TERMINATED',
          completionTime: newTotalTicks,
          turnaroundTime: turnaround,
          waitingTime: waiting,
          terminationReason: 'COMPLETED',
          terminatedAtStep: nextStepCount
        };
      }
      return p;
    });

    const completionLog = createLogEntry(
      nextStepCount,
      `[TERMINATED] PID #${currentPid} (${currentProcess.name}) selesai (TAT: ${turnaround} ticks, WT: ${waiting} ticks). Resource CPU dilepaskan.`,
      'TERMINATE'
    );

    return {
      ...state,
      stepCount: nextStepCount,
      processes: updatedProcesses,
      runningPid: null,
      currentQuantumTicks: 0,
      cpu: {
        status: 'IDLE',
        currentPid: null,
        totalTicks: newTotalTicks
      },
      ganttTimeline: updatedGantt,
      logs: [completionLog, ...state.logs]
    };
  }

  // KASUS B: ROUND ROBIN Time Quantum Habis -> Preemption kembali ke Tail Ready Queue
  if (state.algorithm === 'RR' && newQuantumTicks >= state.timeQuantum) {
    const updatedProcesses = state.processes.map((p) => {
      if (p.pid === currentPid) {
        return {
          ...p,
          pc: newPc,
          remainingBurst: newRemaining,
          cpuTicks: newTicks,
          registers: { r1: newR1, r2: newR2, acc: newAcc },
          state: 'READY'
        };
      }
      return p;
    });

    const updatedReadyQueue = [...state.readyQueue, currentPid];

    const preemptLog = createLogEntry(
      nextStepCount,
      `[ROUND ROBIN PREEMPTION] Time Quantum (${state.timeQuantum} ticks) untuk PID #${currentPid} (${currentProcess.name}) habis. Dikembalikan ke antrean READY (Sisa: ${newRemaining} ticks).`,
      'TICK'
    );

    return {
      ...state,
      stepCount: nextStepCount,
      processes: updatedProcesses,
      readyQueue: updatedReadyQueue,
      runningPid: null,
      currentQuantumTicks: 0,
      cpu: {
        status: 'IDLE',
        currentPid: null,
        totalTicks: newTotalTicks
      },
      ganttTimeline: updatedGantt,
      logs: [preemptLog, ...state.logs]
    };
  }

  // KASUS C: Process belum selesai dan belum terkena preemption
  // Tetap berada di CPU untuk siklus berikutnya
  const updatedProcesses = state.processes.map((p) => {
    if (p.pid === currentPid) {
      return {
        ...p,
        pc: newPc,
        remainingBurst: newRemaining,
        cpuTicks: newTicks,
        registers: { r1: newR1, r2: newR2, acc: newAcc }
      };
    }
    return p;
  });

  const tickLog = createLogEntry(
    nextStepCount,
    `[CPU TICK] PID #${currentPid} (${currentProcess.name}) mengeksekusi 1 tick CPU (PC: 0x0${newPc}, Sisa: ${newRemaining} ticks).`,
    'TICK'
  );

  return {
    ...state,
    stepCount: nextStepCount,
    processes: updatedProcesses,
    currentQuantumTicks: newQuantumTicks,
    cpu: {
      status: 'RUNNING',
      currentPid,
      totalTicks: newTotalTicks
    },
    ganttTimeline: updatedGantt,
    logs: [tickLog, ...state.logs]
  };
}

/**
 * 5. REQUEST I/O (RUNNING -> WAITING)
 * Process yang sedang RUNNING meminta layanan perangkat I/O dan melepaskan CPU.
 */
export function requestIO(state, targetPid = null) {
  const pidToBlock = targetPid || state.runningPid;
  if (!pidToBlock) return state;

  const target = state.processes.find((p) => p.pid === pidToBlock);
  if (!target || target.state !== 'RUNNING') return state;

  const nextStepCount = state.stepCount + 1;

  const updatedProcesses = state.processes.map((p) => {
    if (p.pid === pidToBlock) {
      return {
        ...p,
        state: 'WAITING',
        ioStatus: 'WAITING_DEVICE'
      };
    }
    return p;
  });

  const log = createLogEntry(
    nextStepCount,
    `[I/O REQUEST] PID #${pidToBlock} (${target.name}) meminta layanan I/O. Berpindah ke WAITING. CPU menjadi IDLE.`,
    'IO'
  );

  return {
    ...state,
    stepCount: nextStepCount,
    processes: updatedProcesses,
    runningPid: null,
    currentQuantumTicks: 0,
    cpu: {
      status: 'IDLE',
      currentPid: null,
      totalTicks: state.cpu.totalTicks
    },
    logs: [log, ...state.logs]
  };
}

/**
 * 6. COMPLETE I/O (WAITING -> READY)
 * Operasi I/O selesai, process dikembalikan ke antrean READY.
 */
export function completeIO(state, pid) {
  const target = state.processes.find((p) => p.pid === pid);
  if (!target || target.state !== 'WAITING') return state;

  const nextStepCount = state.stepCount + 1;

  const updatedProcesses = state.processes.map((p) => {
    if (p.pid === pid) {
      return {
        ...p,
        state: 'READY',
        ioStatus: 'NONE'
      };
    }
    return p;
  });

  const updatedReadyQueue = [...state.readyQueue, pid];

  const log = createLogEntry(
    nextStepCount,
    `[I/O COMPLETE] Operasi I/O PID #${pid} (${target.name}) selesai. Berpindah dari WAITING ke READY (posisi #${updatedReadyQueue.length}).`,
    'IO'
  );

  return {
    ...state,
    stepCount: nextStepCount,
    processes: updatedProcesses,
    readyQueue: updatedReadyQueue,
    logs: [log, ...state.logs]
  };
}

/**
 * 7. TERMINATE PROCESS
 * Menghentikan process secara manual atau paksa.
 */
export function terminateProcess(state, pid, reason = 'MANUAL_TERMINATION') {
  const target = state.processes.find((p) => p.pid === pid);
  if (!target || target.state === 'TERMINATED') return state;

  const nextStepCount = state.stepCount + 1;
  const isRunning = state.runningPid === pid;

  const arrival = target.arrivalTime ?? 0;
  const turnaround = Math.max(1, state.cpu.totalTicks - arrival);
  const waiting = Math.max(0, turnaround - target.burstTime);

  const updatedProcesses = state.processes.map((p) => {
    if (p.pid === pid) {
      return {
        ...p,
        state: 'TERMINATED',
        completionTime: state.cpu.totalTicks,
        turnaroundTime: turnaround,
        waitingTime: waiting,
        terminationReason: reason,
        terminatedAtStep: nextStepCount
      };
    }
    return p;
  });

  const updatedReadyQueue = state.readyQueue.filter((qPid) => qPid !== pid);

  const log = createLogEntry(
    nextStepCount,
    `[TERMINATE] PID #${pid} (${target.name}) dihentikan (${reason === 'MANUAL_TERMINATION' ? 'Manual oleh Pengguna' : reason}). Resource dilepaskan.`,
    'TERMINATE'
  );

  return {
    ...state,
    stepCount: nextStepCount,
    processes: updatedProcesses,
    readyQueue: updatedReadyQueue,
    runningPid: isRunning ? null : state.runningPid,
    currentQuantumTicks: isRunning ? 0 : state.currentQuantumTicks,
    cpu: isRunning
      ? { status: 'IDLE', currentPid: null, totalTicks: state.cpu.totalTicks }
      : state.cpu,
    logs: [log, ...state.logs]
  };
}

/**
 * 8. GANTI ALGORITMA PENJADWALAN
 */
export function setSchedulingAlgorithm(state, algorithm) {
  const validAlgorithms = ['FIFO', 'RR', 'SJF', 'PRIORITY'];
  if (!validAlgorithms.includes(algorithm)) return state;

  const algoNames = {
    FIFO: 'First-In First-Out (FCFS)',
    RR: `Round Robin (Quantum = ${state.timeQuantum} Ticks)`,
    SJF: 'Shortest Job First (SJF)',
    PRIORITY: 'Priority Scheduling (Prioritas 1-5)'
  };

  const log = createLogEntry(
    state.stepCount,
    `[ALGORITHM CHANGED] Algoritma penjadwalan CPU diubah menjadi: ${algoNames[algorithm]}.`,
    'CONFIG'
  );

  return {
    ...state,
    algorithm,
    currentQuantumTicks: 0,
    logs: [log, ...state.logs]
  };
}

/**
 * 9. UBAH TIME QUANTUM (UNTUK ROUND ROBIN)
 */
export function setTimeQuantum(state, quantum) {
  const q = Math.max(1, Math.min(10, parseInt(quantum, 10) || 2));
  const log = createLogEntry(
    state.stepCount,
    `[QUANTUM CHANGED] Time Quantum Round Robin diubah menjadi ${q} ticks.`,
    'CONFIG'
  );

  return {
    ...state,
    timeQuantum: q,
    currentQuantumTicks: 0,
    logs: [log, ...state.logs]
  };
}

/**
 * 10. NEXT STEP (Mesin Eksekusi Bertahap Utama)
 * Menjalankan satu tahapan logika simulasi secara berurutan:
 * Tahap 1: Jika ada process NEW -> siapkan process (NEW -> READY).
 * Tahap 2: Jika ada process RUNNING di CPU -> jalankan 1 CPU Tick.
 * Tahap 3: Jika CPU IDLE dan ada antrean READY -> pilih process via Scheduler.
 * Tahap 4: Proteksi Idle — mencegah spam duplicate log jika tidak ada aksi.
 */
export function nextStep(state) {
  // Tahap 1: Ada process NEW yang perlu disiapkan?
  const pendingNew = state.processes.find((p) => p.state === 'NEW');
  if (pendingNew) {
    return prepareProcess(state, pendingNew.pid);
  }

  // Tahap 1.5: Pengecekan Preemptive Priority Scheduling
  // Jika algoritma adalah PRIORITY, dan ada proses di READY dengan prioritas lebih tinggi (angka lebih kecil)
  // dibanding proses yang sedang RUNNING di CPU, lakukan PREEMPTION!
  if (state.algorithm === 'PRIORITY' && state.runningPid !== null && state.readyQueue && state.readyQueue.length > 0) {
    const runningProc = state.processes.find((p) => p.pid === state.runningPid);
    if (runningProc) {
      const bestReady = getNextReadyProcess(state);
      if (bestReady && bestReady.priority < runningProc.priority) {
        return preemptRunningProcessForPriority(state, bestReady.pid);
      }
    }
  }

  // Tahap 2: Ada process yang sedang RUNNING di CPU?
  if (state.runningPid !== null) {
    return executeCpuTick(state);
  }

  // Tahap 3: Apakah CPU IDLE dan ada antrean READY?
  if (state.readyQueue && state.readyQueue.length > 0) {
    return scheduleNextProcess(state);
  }

  // Tahap 4: Kondisi diam (Idle / Selesai / Menunggu I/O)
  const lastLogMessage = state.logs.length > 0 ? state.logs[0].message : '';

  const waitingProcesses = state.processes.filter((p) => p.state === 'WAITING');
  if (waitingProcesses.length > 0) {
    if (lastLogMessage.includes('menunggu I/O')) {
      return state;
    }
    const log = createLogEntry(
      state.stepCount,
      `[INFO] CPU IDLE. ${waitingProcesses.length} proses sedang WAITING menunggu I/O. Klik tombol "Done I/O" pada tabel untuk melanjutkan ke READY.`,
      'INFO'
    );
    return {
      ...state,
      logs: [log, ...state.logs]
    };
  }

  const activeProcesses = state.processes.filter((p) => p.state !== 'TERMINATED');
  if (activeProcesses.length === 0 && state.processes.length > 0) {
    if (lastLogMessage.includes('Semua proses telah selesai')) {
      return state;
    }
    const log = createLogEntry(
      state.stepCount,
      `[INFO] Seluruh proses (${state.processes.length}) telah selesai (TERMINATED). Periksa visualisasi Gantt Chart untuk rekap evaluasi kinerja CPU!`,
      'INFO'
    );
    return {
      ...state,
      logs: [log, ...state.logs]
    };
  }

  if (lastLogMessage.includes('Belum ada proses')) {
    return state;
  }
  const log = createLogEntry(
    state.stepCount,
    '[INFO] Belum ada proses di dalam sistem. Klik "+ CREATE PROCESS" atau "LOAD DEMO DATA" untuk memulai simulasi.',
    'INFO'
  );
  return {
    ...state,
    logs: [log, ...state.logs]
  };
}

/**
 * 11. LOAD PRESET SCENARIO
 * Memuat skenario pembelajaran siap pakai.
 */
export function loadPresetScenario(state = INITIAL_STATE, presetKey = 'standard') {
  let currentState = {
    ...INITIAL_STATE,
    algorithm: state?.algorithm || 'FIFO',
    timeQuantum: state?.timeQuantum || 2,
    autoRunSpeedMs: state?.autoRunSpeedMs || 1200,
    stepCount: 0,
    nextPidCounter: 1001,
    logs: []
  };

  let scenarioName = '';
  let processList = [];

  switch (presetKey) {
    case 'sjf_benchmark':
      scenarioName = 'SJF Benchmark (Short vs Long Jobs)';
      currentState.algorithm = 'SJF';
      processList = [
        { name: 'Video 4K Render', burstTime: 6, priority: 4 },
        { name: 'Text Editor (Notepad)', burstTime: 1, priority: 2 },
        { name: 'Terminal Shell', burstTime: 2, priority: 3 },
        { name: 'Image Compression', burstTime: 4, priority: 3 }
      ];
      break;

    case 'priority_workload':
      scenarioName = 'Priority Workload (Sistem vs User)';
      currentState.algorithm = 'PRIORITY';
      processList = [
        { name: 'Kernel Watchdog', burstTime: 2, priority: 1 },
        { name: 'Audio Daemon', burstTime: 3, priority: 2 },
        { name: 'Web Browser', burstTime: 4, priority: 3 },
        { name: 'Cloud Sync Backup', burstTime: 5, priority: 5 }
      ];
      break;

    case 'round_robin_demo':
      scenarioName = 'Round Robin Time-Sharing (Quantum = 2)';
      currentState.algorithm = 'RR';
      currentState.timeQuantum = 2;
      processList = [
        { name: 'Process Alpha', burstTime: 5, priority: 3 },
        { name: 'Process Beta', burstTime: 4, priority: 3 },
        { name: 'Process Gamma', burstTime: 3, priority: 3 }
      ];
      break;

    case 'standard':
    default:
      scenarioName = 'Standard Multitasking (FIFO)';
      processList = [
        { name: 'Browser (Chrome)', burstTime: 3, priority: 3 },
        { name: 'VS Code Editor', burstTime: 2, priority: 2 },
        { name: 'Music Player (Spotify)', burstTime: 2, priority: 4 }
      ];
      break;
  }

  for (const proc of processList) {
    currentState = createProcess(currentState, proc);
  }

  const welcomeLog = createLogEntry(
    0,
    `[SKENARIO: ${scenarioName}] ${processList.length} proses berhasil dimuat. Algoritma aktif: ${currentState.algorithm}. Klik "NEXT STEP" atau "AUTO RUN"!`,
    'SUCCESS'
  );

  return {
    ...currentState,
    logs: [welcomeLog, ...currentState.logs]
  };
}

/**
 * 12. LOAD DEMO DATA (Kompatibel mundur)
 */
export function loadDemoData(state = INITIAL_STATE) {
  return loadPresetScenario(state, 'standard');
}

/**
 * 13. RESET SIMULATION
 */
export function resetSimulation() {
  return {
    ...INITIAL_STATE,
    logs: [
      createLogEntry(
        0,
        '[RESET] Simulasi telah dikembalikan ke kondisi awal. Seluruh proses dan timeline dibersihkan.',
        'INFO'
      )
    ]
  };
}

/**
 * 14. EXPORT & IMPORT JSON
 */
export function exportSimulationToJson(state) {
  return JSON.stringify(
    {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      algorithm: state.algorithm,
      timeQuantum: state.timeQuantum,
      cpuTicks: state.cpu.totalTicks,
      processes: state.processes,
      ganttTimeline: state.ganttTimeline,
      contextSwitches: state.contextSwitchData,
      logs: state.logs
    },
    null,
    2
  );
}

export function importSimulationFromJson(state, jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (!data.processes || !Array.isArray(data.processes)) {
      throw new Error('Format JSON tidak valid: Properti "processes" tidak ditemukan.');
    }

    const log = createLogEntry(
      state.stepCount,
      `[IMPORT] Skenario simulasi berhasil diimpor (${data.processes.length} proses). Algoritma: ${data.algorithm || 'FIFO'}.`,
      'SUCCESS'
    );

    return {
      ...INITIAL_STATE,
      algorithm: data.algorithm || state.algorithm || 'FIFO',
      timeQuantum: data.timeQuantum || state.timeQuantum || 2,
      processes: data.processes,
      ganttTimeline: data.ganttTimeline || [],
      contextSwitchData: data.contextSwitchData || INITIAL_STATE.contextSwitchData,
      logs: [log, ...(data.logs || [])]
    };
  } catch (err) {
    const errorLog = createLogEntry(
      state.stepCount,
      `[IMPORT ERROR] Gagal mengimpor file: ${err.message}`,
      'TERMINATE'
    );
    return {
      ...state,
      logs: [errorLog, ...state.logs]
    };
  }
}
