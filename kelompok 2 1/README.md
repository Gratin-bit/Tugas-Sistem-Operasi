# PROCESS MANAGEMENT SIMULATOR
**Kelompok 2 — Tugas Mata Kuliah Sistem Operasi**  
*Program Studi Teknik Informatika*

---

## 1. Deskripsi & Tujuan Aplikasi
**Process Management Simulator** adalah aplikasi web interaktif berbasis visual yang dirancang untuk membantu mahasiswa Teknik Informatika memahami konsep fundamental manajemen proses pada Sistem Operasi. Melalui antarmuka bergaya **Neobrutalism** yang tegas dan modern, pengguna dapat mengamati siklus hidup proses, perpindahan state, struktur data PCB, penjadwalan CPU FIFO, serta mekanisme Context Switch secara langsung langkah demi langkah tanpa harus membaca kode tingkat rendah kernel.

> **PENTING / DISCLAIMER:**  
> Aplikasi ini merupakan alat bantu pembelajaran (simulasi edukasi). Seluruh PID, register CPU, alokasi memori, instruksi burst, dan perangkat I/O yang ditampilkan adalah **data simulasi** dan tidak berinteraksi langsung dengan proses kernel sistem operasi fisik komputer pengguna.

---

## 2. Materi Sistem Operasi yang Dipelajari

### A. Materi Utama:
1. **Process State (5-State Model):**
   - `NEW`: Proses baru saja dibuat dan struktur PCB dialokasikan.
   - `READY`: Proses siap dieksekusi dan menunggu giliran di antrean FIFO.
   - `RUNNING`: Proses sedang dialokasikan ke CPU untuk mengeksekusi instruksi.
   - `WAITING`: Proses diblokir menunggu penyelesaian operasi I/O atau event eksternal.
   - `TERMINATED`: Proses telah menyelesaikan seluruh CPU burst atau dihentikan secara manual.
2. **Process Control Block (PCB):**
   - Struktur data vital penyimpan identitas (`PID`, `Process Name`, `Parent PID`), state, Program Counter (`PC`), register CPU (`R1`, `R2`, `ACC`), alokasi memori, status I/O, antrean scheduling, dan akuntansi proses.
3. **Context Switch Simulator:**
   - Visualisasi mekanisme kernel ketika CPU beralih dari satu proses ke proses lain: menyimpan context lama ke PCB, mode kernel OS, dan memulihkan context baru ke register CPU dengan mencatat overhead waktu.

### B. Materi Pendukung:
4. **Process Creation & Termination:** Pembuatan proses baru dengan validasi dan terminasi pelepasan sumber daya.
5. **CPU Scheduling (FIFO dengan Time-Slice = 1 Tick):** Pengambilan proses terdepan dari antrean Ready (*First In, First Out*).
6. **Ready Queue Rail (FIFO):** Representasi visual posisi Head ke Tail antrean proses.
7. **Simulasi I/O Device:** Permintaan I/O (`REQUEST I/O`) dan pemulihan antrean saat selesai (`COMPLETE I/O`).

---

## 3. Fitur-Fitur Utama Aplikasi

- **Desain UI/UX Neobrutalism & Micro-animations:**
  - Tipografi tebal (*Space Grotesk* dan *JetBrains Mono*).
  - Border hitam tegas (2.5px solid `#171717`), bayangan keras (*hard shadow* `4px 4px 0 #171717`).
  - Animasi detak CPU (*cpuPulse keyframe*), transisi hover kartu, dan scrollbar Neobrutalist kustom.
  - Palet warna kontras yang ramah mata (`#F5F2EA`, `#FFD84D`, `#A8F0C6`, `#A8D8FF`, `#FF9BCB`, `#C9B8FF`).
- **Multi-Algorithm CPU Scheduler (FIFO, Round Robin, SJF, Priority):**
  - **FIFO / FCFS:** Eksekusi berurutan berdasarkan urutan kedatangan di antrean Ready.
  - **Round Robin (RR):** Time-sharing interaktif dengan input dinamis **Time Quantum ($q$)**.
  - **Shortest Job First (SJF):** Memilih proses dengan sisa CPU burst paling sedikit untuk meminimalkan waktu tunggu.
  - **Priority Scheduling:** Menjadwalkan proses berdasar level prioritas (1 = Real-Time/Tertinggi hingga 5 = Batch).
- **Gantt Chart Real-Time & Kalkulator Metrik Kinerja:**
  - Visualisasi timeline horizontal proses CPU tick demi tick dengan pengelompokan blok otomatis.
  - Perhitungan metrik standar perkuliahan OS:
    - **Arrival Time ($AT$)**, **Burst Time ($BT$)**, **Completion Time ($CT$)**
    - **Turnaround Time ($TAT = CT - AT$)**
    - **Waiting Time ($WT = TAT - BT$)**
    - **Average Waiting Time (AWT)** & **Average Turnaround Time (ATT)**
    - **CPU Utilization (%)** & **Throughput (processes/tick)**
- **Diagram 5 Process State Interaktif:**
  - Menampilkan jumlah proses dan kartu mini proses di setiap node state.
  - Alur panah transisi state yang mudah dipahami.
- **CPU Processing Unit Panel:**
  - Indikator `STANDBY / IDLE` vs `EXECUTING INSTRUCTION / BUSY` dengan efek glowing pulse.
  - Bilah kemajuan burst (*Progress Bar*), Program Counter, dan register CPU (R1, R2, ACC) langsung.
  - Tombol cepat *Request I/O* dan *Terminate* langsung dari CPU.
- **Antrean READY Rail:**
  - Representasi visual urutan antrean proses dari Head ke Tail.
- **Context Switch Inspector:**
  - Visualisasi 3 kolom: *Previous Process (Save Context)* $\rightarrow$ *OS Kernel Mode* $\rightarrow$ *Next Process (Restore Context)*.
  - Riwayat lengkap pergantian CPU dengan nomor langkah dan perbandingan Program Counter.
- **Process Table & PCB Inspector:**
  - Tabel interaktif dengan kolom Prioritas, aksi *Lihat PCB*, *Req I/O*, *Done I/O*, dan *Terminate*.
  - Inspeksi 6 bagian PCB teknis lengkap.
- **Simulation Controls & Preset Scenarios:**
  - `NEXT STEP`, `AUTO RUN`, `PAUSE`, `RESET SIMULATION`.
  - Pilihan kecepatan simulasi: 0.5x (1.8s), 1x (1.2s), 2x (0.7s).
  - 4 Skenario siap pakai: *Standard Multitasking*, *Round Robin Demo*, *SJF Benchmark*, *Priority Workload*.
  - **Ekspor & Impor JSON:** Menyimpan seluruh skenario proses dan memuatnya kembali kapan saja.
- **Event Log Terperinci:**
  - Catatan kronologis dilengkapi *badge* aksi, nomor langkah, dan waktu lokal.
- **Panduan Belajar Singkat (Materi Kuliah):**
  - Ringkasan materi perkuliahan untuk mempermudah sesi tanya jawab presentasi.

---

## 4. Cara Kerja Algoritma Simulasi (`processSimulator.js`)

Algoritma dieksekusi secara terstruktur setiap kali `NEXT STEP` atau interval `AUTO RUN` dipanggil:

```
                  ┌───────────────────────────────┐
                  │          NEXT STEP            │
                  └──────────────┬────────────────┘
                                 │
                 Ada proses dengan state NEW?
                     ├── YES ──> [NEW -> READY] (Masuk Antrean FIFO)
                     │
                     └── NO
                          │
                 Ada proses RUNNING di CPU?
                     ├── YES ──> Eksekusi 1 CPU Tick:
                     │           - PC bertambah, Remaining Burst berkurang
                     │           - Jika Sisa == 0: [RUNNING -> TERMINATED] (CPU IDLE)
                     │           - Jika Sisa > 0: [RUNNING -> READY] (Kembali ke Tail FIFO)
                     │
                     └── NO
                          │
                 Ada proses di Antrean READY?
                     ├── YES ──> [READY -> RUNNING]:
                     │           - Scheduler mengambil proses terdepan (FIFO)
                     │           - Jika PID berbeda dari sebelumnya:
                     │             HITUNG CONTEXT SWITCH & SIMPAN/PULIHKAN REGISTER
                     │
                     └── NO
                          │
                          └── CPU IDLE (Menunggu proses baru atau I/O selesai)
```

---

## 5. Struktur Folder Project

```
kelompok-2-1/
│
├── index.html                   # HTML entry point, Google Fonts, & metadata
├── package.json                 # Konfigurasi dependensi dan skrip proyek
├── vite.config.js               # Konfigurasi Vite dev server
├── README.md                    # Dokumentasi lengkap proyek
│
├── src/
│   ├── main.jsx                 # Entry point React DOM
│   ├── App.jsx                  # Komponen induk perakit antarmuka & state simulator
│   ├── styles.css               # Desain sistem Neobrutalism tokens, utilitas, & responsivitas
│   │
│   ├── components/              # Komponen modular antarmuka
│   │   ├── Header.jsx           # Header identitas aplikasi & kelompok
│   │   ├── StatisticsCards.jsx  # Kartu ringkasan statistik proses
│   │   ├── SimulationControls.jsx # Panel kontrol Next Step, Auto Run, Speed, Reset
│   │   ├── ProcessStateDiagram.jsx # Visualisasi 5 Process State
│   │   ├── CpuPanel.jsx         # Panel status CPU, registers, & burst progress
│   │   ├── ReadyQueueStrip.jsx  # Strip visual antrean FIFO Ready Queue
│   │   ├── ContextSwitchPanel.jsx # Simulator Context Switch 3-kolom & log riwayat
│   │   ├── ProcessTable.jsx     # Tabel daftar proses dan aksi tombol
│   │   ├── PcbPanel.jsx         # Inspektor Process Control Block (PCB) 6-bagian
│   │   ├── ProcessFormModal.jsx # Modal pembuatan proses baru dengan validasi
│   │   ├── EventLog.jsx         # Panel catatan riwayat event simulasi
│   │   └── LearningGuide.jsx    # Panduan teori presentasi kuliah
│   │
│   ├── logic/
│   │   └── processSimulator.js  # Modul inti mesin simulasi algoritma Sistem Operasi
│   │
│   └── utils/
│       └── formatTime.js        # Utilitas format waktu & langkah
```

---

## 6. Persyaratan Sistem
- **Node.js**: Versi `18.x` atau lebih baru (`v24.x` direkomendasikan).
- **NPM**: Versi `9.x` atau lebih baru.
- Peramban web modern (Google Chrome, Microsoft Edge, Mozilla Firefox, Safari).

---

## 7. Instalasi & Menjalankan Aplikasi

### Langkah 1: Buka Terminal pada Direktori Proyek
```bash
cd "c:\kelompok 2 1"
```

### Langkah 2: Instal Dependensi
```bash
npm install
```
*(Atau pada Windows PowerShell jika skrip dibatasi: `cmd /c npm install`)*

### Langkah 3: Jalankan Server Pengembangan (Dev Server)
```bash
npm run dev
```
*(Atau `cmd /c npm run dev`)*

Buka peramban pada alamat lokal yang tertera:
```
http://localhost:5188/
```

### Langkah 4: Membangun Versi Produksi (Build)
Untuk memeriksa validitas kode atau menghasilkan bundel produksi teroptimasi:
```bash
npm run build
```
Hasil build akan tersimpan di dalam folder `dist/`.

---

## 8. Panduan Langkah Menguji Simulasi (Skenario Presentasi)

Berikut adalah panduan 6 skenario praktis yang dapat didemonstrasikan saat presentasi:

1. **Skenario 1: Memuat Data Contoh (Demo Mode)**
   - Klik tombol **`LOAD DEMO DATA`**.
   - Tiga proses akan dibuat: *Browser* (Burst 3), *VS Code* (Burst 2), dan *Music Player* (Burst 2) dalam state `NEW`.
2. **Skenario 2: Mengamati Admitted State (NEW $\rightarrow$ READY)**
   - Klik **`NEXT STEP`** 3 kali berturut-turut.
   - Amati setiap proses berpindah dari `NEW` ke antrean `READY` satu per satu.
3. **Skenario 3: Penjadwalan & Context Switch**
   - Klik **`NEXT STEP`** beberapa kali.
   - Perhatikan bahwa proses pertama dieksekusi di CPU, time-slice habis, kembali ke akhir antrean, lalu CPU dialokasikan ke proses kedua.
   - Amati panel **Context Switch Simulator** memperlihatkan register yang disimpan dan dipulihkan, serta penghitung *Context Switch* bertambah.
4. **Skenario 4: Simulasi I/O (RUNNING $\rightarrow$ WAITING $\rightarrow$ READY)**
   - Ketika ada proses yang sedang `RUNNING` di CPU, klik tombol **`Req I/O`** pada tabel atau CPU panel.
   - Proses akan berpindah ke state `WAITING` dan CPU seketika menjadi `IDLE`.
   - Klik tombol **`Done I/O`** pada proses yang sedang menunggu; proses akan kembali ke bagian akhir antrean `READY`.
5. **Skenario 5: Terminasi Proses (Selesai Normal & Manual)**
   - Biarkan proses mengeksekusi sisa burst hingga `Remaining Burst = 0`. Proses akan berpindah ke state `TERMINATED`.
   - Anda juga dapat menekan tombol **`Terminate`** kapan saja untuk menghentikan proses secara manual.
6. **Skenario 6: Auto Run & Reset**
   - Klik **`AUTO RUN`** untuk melihat proses berjalan otomatis sesuai kecepatan yang dipilih.
   - Klik **`PAUSE`** untuk menjeda.
   - Klik **`RESET SIMULATION`** untuk mengembalikan seluruh sistem ke kondisi awal bersih.

---

## 9. Anggota Kelompok
**Kelompok 2 — Kelas Sistem Operasi Teknik Informatika**
- Aplikasi: *Process Management Simulator*
- Tema Desain: *Neobrutalism Interactive Dashboard*
- Arsitektur: *React + Vite + Pure CSS + Single Module Simulator Logic*
