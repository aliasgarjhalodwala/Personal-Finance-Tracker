import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Smartphone, Monitor } from 'lucide-react';

interface MobileFrameProps {
  children: React.ReactNode;
}

export const MobileFrame: React.FC<MobileFrameProps> = ({ children }) => {
  const [timeStr, setTimeStr] = useState('9:41');
  const [isFramed, setIsFramed] = useState(true);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      setTimeStr(`${hours % 12 || 12}:${minutes}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: '100vh', justifyContent: 'center', position: 'relative', width: '100%' }}>
      {/* Top frame mode toggle on desktop */}
      <div
        style={{
          position: 'fixed',
          top: 12,
          right: 16,
          zIndex: 999,
          display: 'flex',
          gap: 6,
          backgroundColor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(8px)',
          padding: '4px 8px',
          borderRadius: 20,
          color: '#FFFFFF',
          fontSize: 12
        }}
      >
        <button
          onClick={() => setIsFramed(!isFramed)}
          style={{
            background: 'none',
            border: 'none',
            color: '#FFFFFF',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            fontSize: 12,
            padding: '4px 6px',
            borderRadius: 12
          }}
          title="Toggle Mobile Bezel Simulator"
        >
          {isFramed ? <Monitor size={14} /> : <Smartphone size={14} />}
          <span>{isFramed ? 'Full View' : 'Phone Frame'}</span>
        </button>
      </div>

      <div className={isFramed ? 'device-container' : 'device-container'} style={!isFramed ? { maxWidth: '100%', height: '100vh', borderRadius: 0, boxShadow: 'none' } : {}}>
        {/* Status Bar */}
        <div className="status-bar">
          <span style={{ fontSize: 14, fontWeight: 700 }}>{timeStr}</span>
          {isFramed && <div className="notch" />}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Wifi size={15} strokeWidth={2.5} />
            <Battery size={18} strokeWidth={2.5} />
          </div>
        </div>

        {children}
      </div>
    </div>
  );
};
