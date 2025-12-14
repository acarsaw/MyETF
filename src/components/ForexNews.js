import React, { useState, useEffect } from 'react';
import { getForexNews } from '../services/stockApi';
import './ForexNews.css';

const ForexNews = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNews, setSelectedNews] = useState(null);

  useEffect(() => {
    loadNews();
  }, []);

  const loadNews = async () => {
    setLoading(true);
    try {
      const newsData = await getForexNews(15);
      setNews(newsData);
    } catch (error) {
      console.error('Forex haber yükleme hatası:', error);
    }
    setLoading(false);
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (e) {
      return dateString;
    }
  };

  const truncateText = (text, maxLength = 150) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const isValidUrl = (url) => {
    try {
      const urlObj = new URL(url);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch (e) {
      return false;
    }
  };

  const getSymbolColor = (symbol) => {
    const colors = {
      'XAUUSD': '#FFD700',
      'EURUSD': '#4B7BEC',
      'GBPUSD': '#70798C',
      'USDTRY': '#E55039',
      'EURTRY': '#00B894',
      'GBPTRY': '#A29BFE',
    };
    return colors[symbol] || '#3B82F6';
  };

  return (
    <div className="forex-news">
      <div className="forex-header">
        <h2>💱 Forex Haberleri</h2>
        <button className="refresh-btn" onClick={loadNews} disabled={loading}>
          {loading ? '⟳ Yükleniyor...' : '⟳ Yenile'}
        </button>
      </div>

      {loading ? (
        <div className="forex-loading">Haberler yükleniyor...</div>
      ) : news.length === 0 ? (
        <div className="forex-empty">Haber bulunamadı</div>
      ) : (
        <div className="forex-grid">
          {news.map((article, index) => (
            <article
              key={index}
              className="forex-card"
              onClick={() => setSelectedNews(article)}
            >
              <div className="forex-image-container">
                <img
                  src={article.image}
                  alt={article.title}
                  className="forex-image"
                  onError={(e) => {
                    e.target.src =
                      'https://via.placeholder.com/300x200?text=' +
                      encodeURIComponent(article.symbol);
                  }}
                />
                <div
                  className="forex-symbol"
                  style={{ backgroundColor: getSymbolColor(article.symbol) }}
                >
                  {article.symbol}
                </div>
              </div>

              <div className="forex-content">
                <h3 className="forex-title">{article.title}</h3>

                <p className="forex-excerpt">{truncateText(article.text)}</p>

                <div className="forex-meta">
                  <span className="forex-publisher">
                    📌 {article.publisher}
                  </span>
                  <span className="forex-date">{formatDate(article.publishedDate)}</span>
                </div>

                {isValidUrl(article.url) && (
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="forex-link"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Haberi Oku →
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedNews && (
        <div className="forex-modal" onClick={() => setSelectedNews(null)}>
          <div className="forex-modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => setSelectedNews(null)}
            >
              ✕
            </button>

            <img
              src={selectedNews.image}
              alt={selectedNews.title}
              className="modal-image"
              onError={(e) => {
                e.target.src =
                  'https://via.placeholder.com/600x400?text=' +
                  encodeURIComponent(selectedNews.symbol);
              }}
            />

            <div className="modal-body">
              <div
                className="modal-symbol"
                style={{ backgroundColor: getSymbolColor(selectedNews.symbol) }}
              >
                {selectedNews.symbol}
              </div>
              <h2 className="modal-title">{selectedNews.title}</h2>

              <div className="modal-meta">
                <span className="modal-publisher">
                  📌 {selectedNews.publisher}
                </span>
                <span className="modal-date">
                  📅 {formatDate(selectedNews.publishedDate)}
                </span>
              </div>

              <p className="modal-text">{selectedNews.text}</p>

              {isValidUrl(selectedNews.url) && (
                <a
                  href={selectedNews.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="modal-link"
                >
                  Orijinal Haberi Ziyaret Et →
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ForexNews;
