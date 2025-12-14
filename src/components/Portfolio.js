import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import StockAutocomplete from './StockAutocomplete';
import { formatNumberWithSeparator, parseFormattedNumber } from '../utils/numberFormatter';
import './Portfolio.css';
import './Portfolio.css';

const Portfolio = () => {
  const { assets, addAsset, updateAsset, deleteAsset } = usePortfolio();
  const [showModal, setShowModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'stock',
    symbol: '',
    logo: '',
    amount: '',
    currentValue: '',
    purchasePrice: '',
    purchaseDate: '',
  });

  const assetTypes = [
    { value: 'stock', label: 'Hisse Senedi' },
    { value: 'etf', label: 'ETF' },
    { value: 'crypto', label: 'Kripto' },
    { value: 'realestate', label: 'Gayrimenkul' },
    { value: 'debt', label: 'Borç' },
    { value: 'other', label: 'Diğer' },
  ];

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const handleOpenModal = (asset = null) => {
    if (asset) {
      setEditingAsset(asset);
      setFormData({
        name: asset.name || '',
        type: asset.type || 'stock',
        symbol: asset.symbol || '',
        logo: asset.logo || '',
        amount: asset.amount ? String(asset.amount) : '',
        currentValue: asset.currentValue ? String(asset.currentValue) : '',
        purchasePrice: asset.purchasePrice ? String(asset.purchasePrice) : '',
        purchaseDate: asset.purchaseDate || '',
      });
    } else {
      setEditingAsset(null);
      setFormData({
        name: '',
        type: 'stock',
        symbol: '',
        logo: '',
        amount: '',
        currentValue: '',
        purchasePrice: '',
        purchaseDate: '',
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingAsset(null);
    setFormData({
      name: '',
      type: 'stock',
      symbol: '',
      logo: '',
      amount: '',
      currentValue: '',
      purchasePrice: '',
      purchaseDate: '',
    });
  };

  const handleStockSelect = (stock) => {
    const displayName = `${stock.name} (${stock.symbol})`;
    setFormData({
      ...formData,
      name: displayName,
      symbol: stock.symbol,
      logo: stock.logo,
      currentValue: stock.currentPrice || formData.currentValue,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const assetData = {
      ...formData,
      amount: parseFloat(parseFormattedNumber(formData.amount || '0')) || 0,
      currentValue: parseFloat(parseFormattedNumber(formData.currentValue || '0')) || parseFloat(parseFormattedNumber(formData.amount || '0')) || 0,
      purchasePrice: parseFloat(parseFormattedNumber(formData.purchasePrice || '0')) || 0,
    };

    if (editingAsset) {
      updateAsset(editingAsset.id, assetData);
    } else {
      addAsset(assetData);
    }
    handleCloseModal();
  };

  const handleDelete = (id) => {
    if (window.confirm('Bu varlığı silmek istediğinize emin misiniz?')) {
      deleteAsset(id);
    }
  };

  const getTypeLabel = (type) => {
    return assetTypes.find(t => t.value === type)?.label || type;
  };

  return (
    <div className="portfolio">
      <div className="portfolio-header">
        <h2>Portföy Yönetimi</h2>
        <button className="add-button" onClick={() => handleOpenModal()}>
          + Yeni Varlık Ekle
        </button>
      </div>

      {assets.length === 0 ? (
        <div className="empty-portfolio">
          <p>Henüz varlık eklenmemiş</p>
          <button className="add-button" onClick={() => handleOpenModal()}>
            İlk Varlığınızı Ekleyin
          </button>
        </div>
      ) : (
        <div className="assets-grid">
          {assets.map((asset) => {
            const profit = asset.currentValue - (asset.purchasePrice * (asset.amount || 1));
            const profitPercent = asset.purchasePrice > 0
              ? ((asset.currentValue - asset.purchasePrice) / asset.purchasePrice * 100)
              : 0;

            return (
              <div key={asset.id} className="asset-card">
                <div className="asset-header">
                  <div className="asset-title-section">
                    {asset.logo && (
                      <div className="asset-logo">
                        <img 
                          src={asset.logo} 
                          alt={asset.name}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                    <div>
                      <h3 className="asset-name">{asset.name}</h3>
                      <span className="asset-type">{getTypeLabel(asset.type)}</span>
                      {asset.symbol && (
                        <span className="asset-symbol">{asset.symbol}</span>
                      )}
                    </div>
                  </div>
                  <div className="asset-actions">
                    <button
                      className="edit-button"
                      onClick={() => handleOpenModal(asset)}
                    >
                      ✏️
                    </button>
                    <button
                      className="delete-button"
                      onClick={() => handleDelete(asset.id)}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                <div className="asset-details">
                  <div className="asset-detail-row">
                    <span className="detail-label">Miktar:</span>
                    <span className="detail-value">{asset.amount || '-'}</span>
                  </div>
                  <div className="asset-detail-row">
                    <span className="detail-label">Güncel Değer:</span>
                    <span className="detail-value">{formatCurrency(asset.currentValue || 0)}</span>
                  </div>
                  {asset.purchasePrice > 0 && (
                    <>
                      <div className="asset-detail-row">
                        <span className="detail-label">Alış Fiyatı:</span>
                        <span className="detail-value">{formatCurrency(asset.purchasePrice)}</span>
                      </div>
                      <div className="asset-detail-row">
                        <span className="detail-label">Kar/Zarar:</span>
                        <span className={`detail-value ${profit >= 0 ? 'profit' : 'loss'}`}>
                          {formatCurrency(profit)} ({profitPercent >= 0 ? '+' : ''}{profitPercent.toFixed(2)}%)
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingAsset ? 'Varlık Düzenle' : 'Yeni Varlık Ekle'}</h3>
              <button className="close-button" onClick={handleCloseModal}>×</button>
            </div>
            <form onSubmit={handleSubmit} className="asset-form">
              <div className="form-group">
                <label>Varlık Adı *</label>
                {formData.type === 'stock' ? (
                  <StockAutocomplete
                    value={formData.name}
                    onChange={(value) => setFormData({ ...formData, name: value })}
                    onSelect={handleStockSelect}
                    type={formData.type}
                  />
                ) : (
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                )}
              </div>
              <div className="form-group">
                <label>Varlık Tipi *</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  required
                >
                  {assetTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Miktar</label>
                <input
                  type="text"
                  value={formData.amount ? formatNumberWithSeparator(formData.amount) : ''}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/[^\d.,]/g, '');
                    const parsed = parseFormattedNumber(cleaned);
                    setFormData({ ...formData, amount: parsed || '' });
                  }}
                  placeholder="1.000.000"
                />
              </div>
              <div className="form-group">
                <label>Güncel Değer (₺) *</label>
                <input
                  type="text"
                  value={formData.currentValue ? formatNumberWithSeparator(formData.currentValue) : ''}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/[^\d.,]/g, '');
                    const parsed = parseFormattedNumber(cleaned);
                    setFormData({ ...formData, currentValue: parsed || '' });
                  }}
                  placeholder="1.000.000"
                  required
                />
              </div>
              <div className="form-group">
                <label>Alış Fiyatı (₺)</label>
                <input
                  type="text"
                  value={formData.purchasePrice ? formatNumberWithSeparator(formData.purchasePrice) : ''}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/[^\d.,]/g, '');
                    const parsed = parseFormattedNumber(cleaned);
                    setFormData({ ...formData, purchasePrice: parsed || '' });
                  }}
                  placeholder="1.000.000"
                />
              </div>
              <div className="form-group">
                <label>Alış Tarihi</label>
                <input
                  type="date"
                  value={formData.purchaseDate}
                  onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                />
              </div>
              <div className="form-actions">
                <button type="button" className="cancel-button" onClick={handleCloseModal}>
                  İptal
                </button>
                <button type="submit" className="submit-button">
                  {editingAsset ? 'Güncelle' : 'Ekle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Portfolio;

