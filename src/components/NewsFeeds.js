import React, { useState, useEffect } from 'react';
import { getStockNews } from '../services/stockApi';
import './NewsFeeds.css';

const NewsFeeds = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNews, setSelectedNews] = useState(null);

  useEffect(() => {
    loadNews();
  }, []);

  const loadNews = async () => {
    setLoading(true);
    try {
      const newsData = await getStockNews(15);
      setNews(newsData);
    } catch (error) {
      console.error('Haber yükleme hatası:', error);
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
      // Geçerli protokolü kontrol et
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch (e) {
      return false;
    }
  };

  return (
    <div className="news-feeds">
      <div className="news-header">
        <h2>📰 Pazar Haberleri</h2>
        <button className="refresh-btn" onClick={loadNews} disabled={loading}>
          {loading ? '⟳ Yükleniyor...' : '⟳ Yenile'}
        </button>
      </div>

      {loading ? (
        <div className="news-loading">Haberler yükleniyor...</div>
      ) : news.length === 0 ? (
        <div className="news-empty">Haber bulunamadı</div>
      ) : (
        <div className="news-grid">
          {news.map((article, index) => (
            <article
              key={index}
              className="news-card"
              onClick={() => setSelectedNews(article)}
            >
              <div className="news-image-container">
                <img
                  src={article.image}
                  alt={article.title}
                  className="news-image"
                  onError={(e) => {
                    e.target.src =
                      'https://via.placeholder.com/300x200?text=' +
                      encodeURIComponent(article.symbol);
                  }}
                />
                <div className="news-symbol">{article.symbol}</div>
              </div>

              <div className="news-content">
                <h3 className="news-title">{article.title}</h3>

                <p className="news-excerpt">{truncateText(article.text)}</p>

                <div className="news-meta">
                  <span className="news-publisher">
                    📌 {article.publisher}
                  </span>
                  <span className="news-date">{formatDate(article.publishedDate)}</span>
                </div>

                {isValidUrl(article.url) && (
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="news-link"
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
        <div className="news-modal" onClick={() => setSelectedNews(null)}>
          <div className="news-modal-content" onClick={(e) => e.stopPropagation()}>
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
              <div className="modal-symbol">{selectedNews.symbol}</div>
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

export default NewsFeeds;
