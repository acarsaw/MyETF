import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import './Transactions.css';

const Transactions = () => {
  const { transactions, addTransaction, assets } = usePortfolio();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    assetId: '',
    type: 'buy',
    amount: '',
    price: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  const handleOpenModal = () => {
    setFormData({
      assetId: '',
      type: 'buy',
      amount: '',
      price: '',
      date: new Date().toISOString().split('T')[0],
      notes: '',
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const transaction = {
      ...formData,
      amount: parseFloat(formData.amount) || 0,
      price: parseFloat(formData.price) || 0,
    };
    addTransaction(transaction);
    handleCloseModal();
  };

  const getAssetName = (assetId) => {
    const asset = assets.find(a => a.id === assetId);
    return asset ? asset.name : 'Bilinmeyen';
  };

  const transactionTypes = {
    buy: 'Alış',
    sell: 'Satış',
    dividend: 'Temettü',
    fee: 'Komisyon',
    other: 'Diğer',
  };

  return (
    <div className="transactions">
      <div className="transactions-header">
        <h2>İşlemler</h2>
        <button className="add-button" onClick={handleOpenModal}>
          + Yeni İşlem Ekle
        </button>
      </div>

      {transactions.length === 0 ? (
        <div className="empty-state">
          <p>Henüz işlem eklenmemiş</p>
          <button className="add-button" onClick={handleOpenModal}>
            İlk İşleminizi Ekleyin
          </button>
        </div>
      ) : (
        <div className="transactions-table-card">
          <table className="transactions-table">
            <thead>
              <tr>
                <th>Tarih</th>
                <th>Varlık</th>
                <th>Tip</th>
                <th>Miktar</th>
                <th>Fiyat</th>
                <th>Toplam</th>
                <th>Notlar</th>
              </tr>
            </thead>
            <tbody>
              {transactions
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{formatDate(transaction.date)}</td>
                    <td>{getAssetName(transaction.assetId)}</td>
                    <td>
                      <span className={`transaction-type ${transaction.type}`}>
                        {transactionTypes[transaction.type] || transaction.type}
                      </span>
                    </td>
                    <td>{transaction.amount || '-'}</td>
                    <td>{formatCurrency(transaction.price || 0)}</td>
                    <td>{formatCurrency((transaction.amount || 0) * (transaction.price || 0))}</td>
                    <td className="notes-cell">{transaction.notes || '-'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Yeni İşlem Ekle</h3>
              <button className="close-button" onClick={handleCloseModal}>×</button>
            </div>
            <form onSubmit={handleSubmit} className="transaction-form">
              <div className="form-group">
                <label>Varlık *</label>
                <select
                  value={formData.assetId}
                  onChange={(e) => setFormData({ ...formData, assetId: e.target.value })}
                  required
                >
                  <option value="">Varlık Seçin</option>
                  {assets.map((asset) => (
                    <option key={asset.id} value={asset.id}>
                      {asset.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>İşlem Tipi *</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  required
                >
                  {Object.entries(transactionTypes).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Miktar *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Fiyat (₺) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Tarih *</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Notlar</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows="3"
                />
              </div>
              <div className="form-actions">
                <button type="button" className="cancel-button" onClick={handleCloseModal}>
                  İptal
                </button>
                <button type="submit" className="submit-button">
                  Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;

