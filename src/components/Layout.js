import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Layout.css';

const Layout = ({ children, onLogout }) => {
  const [user] = useState(() => {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : { username: 'Kullanıcı' };
  });
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/portfoy', label: 'Portföyüm', icon: '💼' },
    { path: '/islemler', label: 'İşlemler', icon: '📝' },
    { path: '/raporlar', label: 'Raporlar', icon: '📈' },
    { path: '/finansal-tablolar', label: 'Finansal Tablolar', icon: '📋' },
    { path: '/ayarlar', label: 'Ayarlar', icon: '⚙️' },
  ];

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>Portföy Takip</h2>
        </div>
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>
      <main className="main-content">
        <header className="top-header">
          <div className="header-content">
            <h1 className="page-title">
              {menuItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}
            </h1>
            <div className="user-menu">
              <div className="user-info">
                <span className="user-name">{user.username}</span>
              </div>
              <button onClick={onLogout} className="logout-button">
                Çıkış Yap
              </button>
            </div>
          </div>
        </header>
        <div className="content-area">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;

