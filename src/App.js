import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { PortfolioProvider } from './context/PortfolioContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Portfolio from './components/Portfolio';
import Transactions from './components/Transactions';
import Reports from './components/Reports';
import Settings from './components/Settings';
import FinancialStatements from './components/FinancialStatements';
import Layout from './components/Layout';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // localStorage'dan kullanıcı durumunu kontrol et
    const user = localStorage.getItem('user');
    if (user) {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const handleLogin = (username) => {
    localStorage.setItem('user', JSON.stringify({ username }));
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setIsAuthenticated(false);
  };

  if (loading) {
    return <div className="loading">Yükleniyor...</div>;
  }

  return (
    <PortfolioProvider>
      <Router>
        <Routes>
          <Route 
            path="/login" 
            element={
              isAuthenticated ? <Navigate to="/" /> : <Login onLogin={handleLogin} />
            } 
          />
          <Route
            path="/"
            element={
              isAuthenticated ? (
                <Layout onLogout={handleLogout}>
                  <Dashboard />
                </Layout>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/portfoy"
            element={
              isAuthenticated ? (
                <Layout onLogout={handleLogout}>
                  <Portfolio />
                </Layout>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/islemler"
            element={
              isAuthenticated ? (
                <Layout onLogout={handleLogout}>
                  <Transactions />
                </Layout>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/raporlar"
            element={
              isAuthenticated ? (
                <Layout onLogout={handleLogout}>
                  <Reports />
                </Layout>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/ayarlar"
            element={
              isAuthenticated ? (
                <Layout onLogout={handleLogout}>
                  <Settings />
                </Layout>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/finansal-tablolar"
            element={
              isAuthenticated ? (
                <Layout onLogout={handleLogout}>
                  <FinancialStatements />
                </Layout>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
        </Routes>
      </Router>
    </PortfolioProvider>
  );
}

export default App;

