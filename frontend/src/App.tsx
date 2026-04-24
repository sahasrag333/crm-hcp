import React from 'react';
import LogInteractionScreen from './components/LogInteractionScreen';

export default function App() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      fontFamily: "'Inter', sans-serif",
      overflow: 'hidden',
    }}>

      {/* Top Navigation Bar */}
      <div style={{
        background: '#fff',
        borderBottom: '1px solid #e2e8f0',
        padding: '0 24px',
        height: 52,
        minHeight: 52,
        display: 'flex',
        alignItems: 'center',
        flexShrink: 0,
        zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 32 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 9,
            background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 15, color: '#fff', fontWeight: 700,
          }}>💊</div>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#1e293b' }}>
            PharmaSync <span style={{ color: '#6366f1' }}>CRM</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
          <span style={{ color: '#94a3b8' }}>HCP Module</span>
          <span style={{ color: '#cbd5e1' }}>›</span>
          <span style={{ color: '#6366f1', fontWeight: 600 }}>Log Interaction</span>
        </div>

        <div style={{ flex: 1 }} />

        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '4px 12px', borderRadius: 99,
          background: '#f0fdf4', border: '1px solid #bbf7d0',
          fontSize: 12, color: '#166534', fontWeight: 500,
        }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981' }} />
          LangGraph Agent Active
        </div>
      </div>

      {/* Main Content — takes remaining height */}
      <div style={{
        flex: 1,
        overflow: 'hidden',
        height: 'calc(100vh - 52px)',
      }}>
        <LogInteractionScreen />
      </div>
    </div>
  );
}