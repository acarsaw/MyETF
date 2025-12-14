import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Reports.css';

const Reports = () => {
  const { assets, transactions, getAssetDistribution, calculateTotalAssets } = usePortfolio();

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const distribution = getAssetDistribution();
  const totalAssets = calculateTotalAssets();

  // Varlık tipine göre performans
  const performanceByType = distribution.map(item => ({
    name: getTypeLabel(item.type),
    değer: parseFloat(item.value),
    yüzde: parseFloat(item.percentage),
  }));

  // Aylık işlem hacmi (basit simülasyon)
  const monthlyVolume = transactions.reduce((acc, transaction) => {
    if (!transaction.date) return acc;
    const month = new Date(transaction.date).toLocaleDateString('tr-TR', { month: 'short', year: 'numeric' });
    const amount = (transaction.amount || 0) * (transaction.price || 0);
    acc[month] = (acc[month] || 0) + amount;
    return acc;
  }, {});

  const volumeData = Object.entries(monthlyVolume)
    .map(([month, value]) => ({ month, hacim: value }))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-6); // Son 6 ay

  const getTypeLabel = (type) => {
    const labels = {
      stock: 'Hisse Senedi',
      etf: 'ETF',
      crypto: 'Kripto',
      realestate: 'Gayrimenkul',
      debt: 'Borç',
      other: 'Diğer',
    };
    return labels[type] || type;
  };

  // Toplam kar/zarar hesaplama
  const totalProfitLoss = assets.reduce((total, asset) => {
    if (asset.purchasePrice > 0 && asset.currentValue) {
      const profit = asset.currentValue - (asset.purchasePrice * (asset.amount || 1));
      return total + profit;
    }
    return total;
  }, 0);

  // İşlem istatistikleri
  const buyTransactions = transactions.filter(t => t.type === 'buy').length;
  const sellTransactions = transactions.filter(t => t.type === 'sell').length;
  const totalTransactions = transactions.length;

  return (
    <div className="reports">
      <div className="reports-header">
        <h2>Performans Raporları</h2>
      </div>

      <div className="reports-stats">
        <div className="report-stat-card">
          <div className="report-stat-label">Toplam Varlık Değeri</div>
          <div className="report-stat-value">{formatCurrency(totalAssets)}</div>
        </div>
        <div className="report-stat-card">
          <div className="report-stat-label">Toplam Kar/Zarar</div>
          <div className={`report-stat-value ${totalProfitLoss >= 0 ? 'positive' : 'negative'}`}>
            {formatCurrency(totalProfitLoss)}
          </div>
        </div>
        <div className="report-stat-card">
          <div className="report-stat-label">Toplam İşlem Sayısı</div>
          <div className="report-stat-value">{totalTransactions}</div>
        </div>
        <div className="report-stat-card">
          <div className="report-stat-label">Alış/Satış</div>
          <div className="report-stat-value">{buyTransactions} / {sellTransactions}</div>
        </div>
      </div>

      <div className="reports-charts">
        <div className="report-chart-card">
          <h3 className="chart-title">Varlık Tipi Dağılımı</h3>
          {performanceByType.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={performanceByType}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '8px' }}
                />
                <Legend />
                <Bar dataKey="değer" fill="#1E3A8A" name="Değer (₺)" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">
              <p>Henüz varlık eklenmemiş</p>
            </div>
          )}
        </div>

        {volumeData.length > 0 && (
          <div className="report-chart-card">
            <h3 className="chart-title">Aylık İşlem Hacmi</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={volumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="month" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '8px' }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="hacim"
                  stroke="#10B981"
                  strokeWidth={2}
                  name="İşlem Hacmi (₺)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="detailed-report-card">
        <h3 className="chart-title">Varlık Detay Raporu</h3>
        {assets.length > 0 ? (
          <table className="report-table">
            <thead>
              <tr>
                <th>Varlık Adı</th>
                <th>Tip</th>
                <th>Güncel Değer</th>
                <th>Alış Fiyatı</th>
                <th>Kar/Zarar</th>
                <th>Getiri %</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((asset) => {
                const profit = asset.currentValue - (asset.purchasePrice * (asset.amount || 1));
                const profitPercent = asset.purchasePrice > 0
                  ? ((asset.currentValue - asset.purchasePrice) / asset.purchasePrice * 100)
                  : 0;

                return (
                  <tr key={asset.id}>
                    <td>{asset.name}</td>
                    <td>{getTypeLabel(asset.type)}</td>
                    <td>{formatCurrency(asset.currentValue || 0)}</td>
                    <td>{asset.purchasePrice > 0 ? formatCurrency(asset.purchasePrice) : '-'}</td>
                    <td className={profit >= 0 ? 'profit' : 'loss'}>
                      {asset.purchasePrice > 0 ? formatCurrency(profit) : '-'}
                    </td>
                    <td className={profitPercent >= 0 ? 'profit' : 'loss'}>
                      {asset.purchasePrice > 0 ? `${profitPercent >= 0 ? '+' : ''}${profitPercent.toFixed(2)}%` : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <p>Henüz varlık eklenmemiş</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;

