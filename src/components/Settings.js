import React, { useState } from 'react';
import './Settings.css';

const Settings = () => {
  const [user] = useState(() => {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : { username: 'Kullanıcı' };
  });

  const [apiSettings, setApiSettings] = useState(() => {
    return {
      apiUrl: localStorage.getItem('stockApiUrl') || '',
      apiKey: localStorage.getItem('stockApiKey') || '',
    };
  });

  const handleApiSettingsChange = (field, value) => {
    const newSettings = { ...apiSettings, [field]: value };
    setApiSettings(newSettings);
    localStorage.setItem('stockApiUrl', newSettings.apiUrl);
    localStorage.setItem('stockApiKey', newSettings.apiKey);
  };

  const handleExportData = () => {
    const assets = JSON.parse(localStorage.getItem('portfolioAssets') || '[]');
    const transactions = JSON.parse(localStorage.getItem('portfolioTransactions') || '[]');
    
    const data = {
      assets,
      transactions,
      exportDate: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfoy-yedek-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.assets) {
          localStorage.setItem('portfolioAssets', JSON.stringify(data.assets));
        }
        if (data.transactions) {
          localStorage.setItem('portfolioTransactions', JSON.stringify(data.transactions));
        }
        alert('Veriler başarıyla yüklendi! Sayfayı yenileyin.');
      } catch (error) {
        alert('Dosya yüklenirken bir hata oluştu.');
      }
    };
    reader.readAsText(file);
  };

  const handleClearData = () => {
    if (window.confirm('Tüm verileri silmek istediğinize emin misiniz? Bu işlem geri alınamaz.')) {
      localStorage.removeItem('portfolioAssets');
      localStorage.removeItem('portfolioTransactions');
      alert('Veriler silindi. Sayfayı yenileyin.');
    }
  };

  return (
    <div className="settings">
      <div className="settings-header">
        <h2>Ayarlar</h2>
      </div>

      <div className="settings-content">
        <div className="settings-section">
          <h3 className="section-title">Kullanıcı Bilgileri</h3>
          <div className="settings-card">
            <div className="info-row">
              <span className="info-label">Kullanıcı Adı:</span>
              <span className="info-value">{user.username}</span>
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h3 className="section-title">API Ayarları</h3>
          <div className="settings-card">
            <div className="form-group">
              <label htmlFor="apiUrl">API URL</label>
              <input
                id="apiUrl"
                type="text"
                value={apiSettings.apiUrl}
                onChange={(e) => handleApiSettingsChange('apiUrl', e.target.value)}
                placeholder="https://api.example.com"
                className="settings-input"
              />
              <p className="input-hint">Hisse senedi arama ve fiyat bilgisi için API URL'si</p>
            </div>
            <div className="form-group">
              <label htmlFor="apiKey">API Key</label>
              <input
                id="apiKey"
                type="password"
                value={apiSettings.apiKey}
                onChange={(e) => handleApiSettingsChange('apiKey', e.target.value)}
                placeholder="API anahtarınızı girin"
                className="settings-input"
              />
              <p className="input-hint">API erişimi için gerekli anahtar</p>
            </div>
            <div className="api-info">
              <p><strong>Varsayılan API:</strong> Yapı Kredi BIST API'si kullanılmaktadır.</p>
              <p><strong>API Endpoint:</strong> <code>https://api.yapikredi.com.tr/api/stockmarket/v1/bistIndices</code></p>
              <p className="api-note">
                Özel bir API kullanmak isterseniz, API URL ve Key alanlarını doldurun. API ayarlanmazsa Yapı Kredi API'si kullanılacaktır.
              </p>
              <p><strong>Özel API Formatı:</strong></p>
              <ul>
                <li><strong>Arama Endpoint:</strong> <code>{apiSettings.apiUrl || 'YOUR_API_URL'}/search?q=QUERY&apikey=YOUR_KEY</code></li>
                <li><strong>Fiyat Endpoint:</strong> <code>{apiSettings.apiUrl || 'YOUR_API_URL'}/quote?symbol=SYMBOL&apikey=YOUR_KEY</code></li>
              </ul>
              <pre className="api-example">
{`// Özel API - Arama yanıtı:
{
  "stocks": [
    {
      "symbol": "ASELS",
      "name": "ASELSAN",
      "logo": "https://..."
    }
  ]
}

// Özel API - Fiyat yanıtı:
{
  "symbol": "ASELS",
  "price": "125.50",
  "change": "2.30",
  "changePercent": "1.87"
}`}
              </pre>
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h3 className="section-title">Veri Yönetimi</h3>
          <div className="settings-card">
            <div className="action-group">
              <div className="action-description">
                <h4>Verileri Dışa Aktar</h4>
                <p>Portföy verilerinizi JSON formatında indirin</p>
              </div>
              <button className="action-button export" onClick={handleExportData}>
                Dışa Aktar
              </button>
            </div>
            <div className="action-group">
              <div className="action-description">
                <h4>Verileri İçe Aktar</h4>
                <p>Daha önce dışa aktardığınız verileri yükleyin</p>
              </div>
              <label className="action-button import">
                İçe Aktar
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportData}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
            <div className="action-group">
              <div className="action-description">
                <h4>Verileri Temizle</h4>
                <p>Tüm portföy verilerini kalıcı olarak silin</p>
              </div>
              <button className="action-button danger" onClick={handleClearData}>
                Temizle
              </button>
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h3 className="section-title">Hakkında</h3>
          <div className="settings-card">
            <p className="about-text">
              Portföy Takip Platformu, yatırımlarınızı takip etmenize ve yönetmenize yardımcı olan
              bir web uygulamasıdır. Hisse senetleri, ETF'ler, kripto para ve gayrimenkul gibi
              farklı varlık tiplerini ekleyebilir, performanslarını takip edebilir ve detaylı
              raporlar oluşturabilirsiniz.
            </p>
            <p className="version-text">Versiyon 1.0.0</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

