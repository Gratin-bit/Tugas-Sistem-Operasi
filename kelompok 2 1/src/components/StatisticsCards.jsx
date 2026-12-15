import React from 'react';
import { Layers, Sparkles, Clock, PlayCircle, PauseCircle, CheckCircle2, ArrowLeftRight } from 'lucide-react';

export default function StatisticsCards({ stats }) {
  const items = [
    {
      label: 'Total Process',
      value: stats.total,
      color: '#FFFFFF',
      icon: <Layers size={16} />
    },
    {
      label: 'NEW',
      value: stats.newCount,
      color: 'var(--color-new)',
      icon: <Sparkles size={16} />
    },
    {
      label: 'READY',
      value: stats.readyCount,
      color: 'var(--color-ready)',
      icon: <Clock size={16} />
    },
    {
      label: 'RUNNING',
      value: stats.runningCount,
      color: 'var(--color-running)',
      icon: <PlayCircle size={16} />
    },
    {
      label: 'WAITING',
      value: stats.waitingCount,
      color: 'var(--color-waiting)',
      icon: <PauseCircle size={16} />
    },
    {
      label: 'TERMINATED',
      value: stats.terminatedCount,
      color: 'var(--color-terminated)',
      icon: <CheckCircle2 size={16} />
    },
    {
      label: 'Context Switch',
      value: stats.contextSwitches,
      color: '#FFD84D',
      icon: <ArrowLeftRight size={16} />
    }
  ];

  return (
    <div className="stats-grid">
      {items.map((item, index) => (
        <div
          key={index}
          className="stat-card"
          style={{ backgroundColor: item.color }}
        >
          <div className="stat-label">
            {item.icon}
            <span>{item.label}</span>
          </div>
          <div className="stat-value">{item.value}</div>
        </div>
      ))}
    </div>
  );
}
