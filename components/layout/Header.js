'use client';

import { useState, useEffect } from 'react';
import { useTheme } from '@/components/ThemeProvider';

export default function Header() {
  const [time, setTime] = useState('');
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const update = () =>
      setTime(
        new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      );
    update();
    const t = setInterval(update, 30000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <div className="navbar-logo">IT</div>
        <div>
          <div className="navbar-title">IT Asset Portal</div>
          <div className="navbar-subtitle">NCR Railway Division · Asset Distribution System</div>
        </div>
      </div>

      <div className="navbar-right">
        <button 
          type="button" 
          className="btn btn-ghost" 
          onClick={toggleTheme}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
        <span className="navbar-badge">NCR Railway</span>
        {time && <span className="navbar-time">{time}</span>}
      </div>
    </header>
  );
}
