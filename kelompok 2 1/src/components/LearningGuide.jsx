import React from 'react';
import { BookOpen, HelpCircle, Layers, Cpu, ArrowLeftRight, CheckCircle2 } from 'lucide-react';

export default function LearningGuide() {
  const guides = [
    {
      title: 'A. Program vs Process',
      icon: <HelpCircle size={18} />,
      content: (
        <>
          <strong>Program</strong> adalah kumpulan instruksi pasif yang tersimpan di disk penyimpanan (file biner/kode program).
          <br /><br />
          <strong>Process</strong> adalah entitas aktif berupa program yang sedang dieksekusi di memori, memiliki ruang alamat, Program Counter, register CPU, dan alokasi resource.
        </>
      )
    },
    {
      title: 'B. Lima Process State',
      icon: <Layers size={18} />,
      content: (
        <>
          • <strong>NEW:</strong> Process baru saja diciptakan dan dialokasikan PCB-nya.
          <br />
          • <strong>READY:</strong> Process siap dan menunggu giliran CPU di antrean FIFO.
          <br />
          • <strong>RUNNING:</strong> Instruksi sedang dieksekusi langsung oleh CPU.
          <br />
          • <strong>WAITING:</strong> Process diblokir menunggu event atau I/O selesai.
          <br />
          • <strong>TERMINATED:</strong> Process selesai dieksekusi dan resource dibebaskan.
        </>
      )
    },
    {
      title: 'C. Process Control Block (PCB)',
      icon: <Cpu size={18} />,
      content: (
        <>
          PCB adalah struktur data vital sistem operasi yang memuat informasi lengkap tentang satu proses:
          <br /><br />
          1. <strong>Identitas:</strong> PID, Parent PID, Owner.
          <br />
          2. <strong>State:</strong> Nilai state saat ini dan Program Counter (PC).
          <br />
          3. <strong>CPU Context:</strong> Register CPU (R1, R2, ACC) untuk pemulihan eksekusi.
          <br />
          4. <strong>Scheduling & Memory:</strong> Posisi antrean dan memori teralokasi.
        </>
      )
    },
    {
      title: 'D. Context Switch & Overhead',
      icon: <ArrowLeftRight size={18} />,
      content: (
        <>
          Ketika CPU berganti dari Process A ke Process B, sistem operasi harus:
          <br /><br />
          1. <strong>Menyimpan context</strong> Process A (PC, Register) ke dalam PCB miliknya.
          <br />
          2. <strong>Memulihkan context</strong> Process B dari PCB miliknya ke register CPU.
          <br /><br />
          Proses ini murni pekerjaan OS (tidak menjalankan kode pengguna), sehingga menimbulkan <em>overhead</em> komputasi.
        </>
      )
    },
    {
      title: 'E. Terminasi & Cleanup',
      icon: <CheckCircle2 size={18} />,
      content: (
        <>
          Sebuah proses bertransisi ke <strong>TERMINATED</strong> ketika Remaining Burst bernilai 0 atau dihentikan secara paksa (abort/kill).
          <br /><br />
          Pada tahap ini, CPU dilepaskan untuk proses lain, memori deallocated, descriptor file ditutup, dan PCB diperbarui dengan status exit.
        </>
      )
    }
  ];

  return (
    <div className="neo-card">
      <div className="neo-card-header">
        <h2 className="neo-card-title">
          <BookOpen size={20} />
          <span>Panduan Belajar Teori Sistem Operasi (Presentasi)</span>
        </h2>
        <span className="neo-badge" style={{ backgroundColor: '#A8D8FF' }}>
          Materi Kuliah
        </span>
      </div>

      <div className="guide-grid">
        {guides.map((item, index) => (
          <div key={index} className="guide-card">
            <div className="guide-title">
              {item.icon}
              <span>{item.title}</span>
            </div>
            <div className="guide-content">{item.content}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
