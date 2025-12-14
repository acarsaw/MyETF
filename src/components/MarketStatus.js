import React, { useState, useEffect, useCallback } from 'react';
import './MarketStatus.css';

const MarketStatus = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [marketStatus, setMarketStatus] = useState('closed');
  const [nextOpenTime, setNextOpenTime] = useState(null);

  const calculateNextOpenTime = useCallback((date) => {
    const dayOfWeek = date.getDay();
    let daysToAdd = 0;

    // Eğer Pazar ise (0), Pazartesiye kadar 1 gün
    if (dayOfWeek === 0) {
      daysToAdd = 1;
    }
    // Eğer Cumartesi ise (6), Pazartesiye kadar 2 gün
    else if (dayOfWeek === 6) {
      daysToAdd = 2;
    }
    // Pazartesi-Cuma
    else {
      daysToAdd = 1;
    }

    const nextOpen = new Date(date);
    nextOpen.setDate(nextOpen.getDate() + daysToAdd);
    nextOpen.setHours(10, 0, 0, 0);

    setNextOpenTime(nextOpen);
  }, []);

  const updateMarketStatus = useCallback((date) => {
    const dayOfWeek = date.getDay(); // 0 = Pazar, 6 = Cumartesi
    const hours = date.getHours();
    const minutes = date.getMinutes();

    // BIST açılış saatleri: Pazartesi-Cuma 10:00 - 17:30
    const isBistOpen = 
      (dayOfWeek >= 1 && dayOfWeek <= 5) && // Pazartesi-Cuma
      ((hours >= 10 && hours < 17) || // 10:00 - 17:00
      (hours === 17 && minutes < 30)); // 17:00 - 17:30

    if (isBistOpen) {
      setMarketStatus('open');
      setNextOpenTime(null);
    } else {
      setMarketStatus('closed');
      calculateNextOpenTime(date);
    }
  }, [calculateNextOpenTime]);

  useEffect(() => {
    // Her saniye güncelle
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      updateMarketStatus(now);
    }, 1000);

    return () => clearInterval(interval);
  }, [updateMarketStatus]);

  const formatTime = (date) => {
    return date.toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('tr-TR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getStatusText = () => {
    if (marketStatus === 'open') {
      return 'BIST AÇIK';
    } else if (nextOpenTime) {
      return `Pazartesi 10:00'da Açılacak`;
    }
    return 'BIST KAPALI';
  };

  return (
    <div className="market-status">
      <div className="status-container">
        <div className="time-display">
          <div className="current-time">{formatTime(currentTime)}</div>
          <div className="current-date">{formatDate(currentTime)}</div>
        </div>

        <div className={`market-indicator ${marketStatus}`}>
          <div className="status-dot"></div>
          <div className="status-text">{getStatusText()}</div>
        </div>

        <div className="market-hours">
          <div className="hours-title">Pazar Saatleri</div>
          <div className="hours-content">
            <span className="day">Pazartesi - Cuma</span>
            <span className="time">10:00 - 17:30</span>
          </div>
          <div className="hours-content">
            <span className="day">Cumartesi - Pazar</span>
            <span className="time">KAPALI</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketStatus;
