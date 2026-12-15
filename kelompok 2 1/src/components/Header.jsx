import React from 'react';
import unisLogo from '../assets/logo-unis.png';
import {
  LayoutDashboard,
  Layers,
  User,
  History,
  BarChart3,
  Info
} from 'lucide-react';

export default function Header({
  activeTab,
  onTabChange
}) {
  const navTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
    { id: 'system', label: 'System View', icon: <Layers size={16} /> },
    { id: 'user', label: 'User View', icon: <User size={16} /> },
    { id: 'gantt', label: 'Gantt & Metrics', icon: <BarChart3 size={16} /> },
    { id: 'history', label: 'State History', icon: <History size={16} /> },
    { id: 'about', label: 'About', icon: <Info size={16} /> }
  ];

  return (
    <header className="header-wrapper">
      {/* Baris Atas: Brand & Identitas */}
      <div className="header-top">
        <div className="header-brand">
          <div
            className="header-icon-box"
            style={{
              width: '56px',
              height: '56px',
              backgroundColor: '#FFFFFF',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden'
            }}
          >
            <img
              src={unisLogo}
              alt="Logo Universitas Islam Syekh-Yusuf (UNIS)"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain'
              }}
            />
          </div>
          <div>
            <h1 className="header-title">Process Management Simulator</h1>
            <div className="header-tags" style={{ marginTop: '0.35rem' }}>
              <span className="header-tag" style={{ backgroundColor: '#FFD84D' }}>
                KELOMPOK 2
              </span>
              <span className="header-tag" style={{ backgroundColor: '#A8D8FF' }}>
                SISTEM OPERASI
              </span>
              <span className="header-tag" style={{ backgroundColor: '#C9B8FF' }}>
                TEKNIK INFORMATIKA
              </span>
              <span className="header-tag" style={{ backgroundColor: '#A8F0C6' }}>
                UNIS
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigasi Tab Horizontal */}
      <div className="header-nav-strip">
        <div className="nav-tabs-group">
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`nav-tab-btn ${isActive ? 'nav-tab-active' : ''}`}
                onClick={() => onTabChange(tab.id)}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Deskripsi Materi */}
      <p className="header-desc">
        Pelajari bagaimana process dibuat, dijadwalkan, menggunakan CPU, menunggu I/O, dan dihentikan dalam Sistem Operasi secara interaktif.
      </p>
    </header>
  );
}
