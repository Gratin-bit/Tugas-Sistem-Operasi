# Process Management Simulator

Aplikasi web interaktif untuk memvisualisasikan manajemen proses dan penjadwalan CPU pada mata kuliah Sistem Operasi. Proyek ini mensimulasikan siklus hidup proses, Process Control Block (PCB), context switch, Gantt chart, serta perhitungan waiting time dan turnaround time secara real-time.

Dibangun sebagai media pembelajaran untuk membantu mahasiswa memahami cara kerja algoritma **FCFS, SJF, Priority Scheduling, dan Round Robin** tanpa harus menghitung manual di tabel.

## Fitur Utama

- Pembuatan proses baru dengan PID otomatis, nama proses, owner, burst time, dan prioritas.
- Visualisasi lima status proses: **NEW, READY, RUNNING, WAITING, dan TERMINATED**.
- Validasi transisi status menggunakan aturan Finite State Machine (FSM).
- Inspektor PCB enam bagian: identitas, status, register CPU, resource I/O, scheduling, dan accounting.
- Simulasi context switch lengkap dengan penyimpanan dan pemulihan register.
- Empat algoritma penjadwalan CPU: FCFS, SJF, Priority, dan Round Robin dengan time quantum.
- Gantt chart real-time serta metrik Average Waiting Time (AWT), Average Turnaround Time (ATT), CPU Utilization, dan Throughput.
- Tiga skenario preset: Normal Process, I/O Waiting, dan Time Slice.
- Mode Step Next dan Auto Run dengan pengaturan kecepatan.
- Export dan Import skenario dalam format JSON.

## Tech Stack

| Komponen | Teknologi |
|---|---|
| Frontend | React 19, TypeScript |
| Build Tool | Vite |
| Ikon | Lucide React |
| Styling | Pure CSS3 dengan custom properties |
| Linter | Oxlint |
| Runtime | Node.js >= 18 |

## Cara Menjalankan

```bash
# Clone repository
git clone https://github.com/username/process-management-simulator.git
cd process-management-simulator

# Install dependencies
npm install

# Jalankan development server
npm run dev
```

Buka `http://localhost:5188` di browser.

## Struktur Proyek

```text
src/
├── components/     # Komponen antarmuka (Header, CPU Panel, Gantt Chart, PCB, dll.)
├── logic/          # Engine simulasi, algoritma scheduling, dan kalkulasi metrik
├── styles.css      # Design system Neobrutalism
└── App.jsx         # Orkestrasi simulasi dan auto-run
```

Logika utama simulasi dipisahkan dari komponen presentasi agar aturan transisi state, struktur PCB, dan algoritma penjadwalan mudah diuji dan dikembangkan.

## Algoritma yang Didukung

| Algoritma | Sifat | Kelebihan | Keterbatasan |
|---|---|---|---|
| FCFS / FIFO | Non-preemptive | Sederhana, overhead context switch rendah | Rentan convoy effect |
| Round Robin | Preemptive | Adil untuk sistem time-sharing | Overhead context switch lebih tinggi |
| SJF | Non-preemptive | Meminimalkan rata-rata waiting time | Proses panjang berisiko starvation |
| Priority | Preemptive | Tugas prioritas tinggi dieksekusi lebih dulu | Proses prioritas rendah bisa tertunda |

## Hasil Pengujian

Pengujian black-box mencakup pembuatan proses, validasi form, transisi state, eksekusi CPU tick, interupsi I/O, terminasi manual, proteksi auto-run, serta export/import JSON. Seluruh skenario utama berstatus valid.

Contoh perbandingan performa dari laporan:

| Algoritma | AWT | ATT | Context Switch |
|---|---|---|---|
| FCFS | 2.67 ticks | 5.00 ticks | 2 |
| Round Robin (q=2) | 7.00 ticks | 11.00 ticks | 6 |
| SJF | 2.75 ticks | 6.00 ticks | 3 |
| Priority | 4.00 ticks | 7.50 ticks | 3 |

## Tim Pengembang

**Kelompok 2 — Teknik Informatika, Universitas Islam Syekh-Yusuf**

- Arlyn Ailsya Zakianie — 2504030047
- Al-Ghifari Desdi A M — 2504030095
- Puteri Salma Al `Aliyah — 2504030044
- Tiarayahsya Nur Afifah — 2504030046

Mata Kuliah: Sistem Operasi  
Dosen Pengampu: Doni Prasetyo

## Lisensi

Proyek ini dibuat untuk keperluan pembelajaran mata kuliah Sistem Operasi.
