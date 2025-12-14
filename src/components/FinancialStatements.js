import React, { useState, useEffect, useCallback } from 'react';
import { getIncomeStatement, getBalanceSheet, getCashFlowStatement } from '../services/stockApi';
import './FinancialStatements.css';

const FinancialStatements = () => {
  const [selectedStock, setSelectedStock] = useState('THYAO');
  const [selectedYear, setSelectedYear] = useState(2024);
  const [activeTab, setActiveTab] = useState('balance-sheet');
  const [financialData, setFinancialData] = useState(null);
  const [loading, setLoading] = useState(false);

  const popularStocks = [
    { symbol: 'THYAO', name: 'Türk Hava Yolları' },
    { symbol: 'TCELL', name: 'Turkcell' },
    { symbol: 'ASELS', name: 'Aselsan' },
    { symbol: 'AKBNK', name: 'Akbank' },
    { symbol: 'GARAN', name: 'Garanti BBVA' },
    { symbol: 'ISCTR', name: 'İş Bankası' },
    { symbol: 'TUPRS', name: 'Tüpraş' },
    { symbol: 'KCHOL', name: 'Koç Holding' },
  ];

  const years = [2024, 2023, 2022, 2021, 2020];

  const loadFinancialData = useCallback(async () => {
    setLoading(true);
    try {
      // Gerçek API'den veri çek
      const incomeStmt = await getIncomeStatement(selectedStock, 'quarter');
      const balanceStmt = await getBalanceSheet(selectedStock, 'quarter');
      const cashFlowStmt = await getCashFlowStatement(selectedStock, 'quarter');
      
      // Verileri formatla ve state'e kaydet
      const data = {
        incomeStatement: formatIncomeStatementData(incomeStmt),
        balanceSheet: formatBalanceSheetData(balanceStmt),
        cashFlowStatement: formatCashFlowData(cashFlowStmt),
      };
      
      setFinancialData(data);
    } catch (error) {
      console.error('Finansal veri yükleme hatası:', error);
      // Hata durumunda state'i boş bırak (demo veri gösterilmeyecek)
      setFinancialData(null);
    }
    setLoading(false);
  }, [selectedStock]);

  useEffect(() => {
    loadFinancialData();
  }, [selectedStock, selectedYear, loadFinancialData]);

  const formatNumber = (value) => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'string') return value;
    return new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Income Statement verisini tablo formatına çevir
  const formatIncomeStatementData = (data) => {
    if (!data || data.length === 0) return [];
    
    return [
      { item: 'Satış Gelirleri', value: data[0]?.revenue || 0 },
      { item: 'Satılan Malların Maliyeti', value: data[0]?.costOfRevenue || 0 },
      { item: 'Brüt Kar', value: data[0]?.grossProfit || 0 },
      { item: 'Brüt Kar Marjı (%)', value: data[0]?.grossMargin?.toFixed(2) || 0, isPercent: true },
      { item: '', value: null, isSeparator: true },
      { item: 'Faaliyet Giderleri', value: data[0]?.operatingExpenses || 0 },
      { item: 'Faaliyet Karı (EBIT)', value: data[0]?.operatingIncome || 0 },
      { item: 'Faaliyet Kar Marjı (%)', value: data[0]?.operatingMargin?.toFixed(2) || 0, isPercent: true },
      { item: '', value: null, isSeparator: true },
      { item: 'Net Kar', value: data[0]?.netIncome || 0 },
      { item: 'Net Kar Marjı (%)', value: data[0]?.netMargin?.toFixed(2) || 0, isPercent: true },
      { item: 'Hisse Başına Kazanç (EPS)', value: data[0]?.eps?.toFixed(2) || 0 },
    ];
  };

  // Balance Sheet verisini tablo formatına çevir
  const formatBalanceSheetData = (data) => {
    if (!data || data.length === 0) return [];
    
    return [
      { item: 'Dönen Varlıklar', value: data[0]?.totalCurrentAssets || 0 },
      { item: 'Nakit ve Nakit Benzerleri', value: data[0]?.cash || 0 },
      { item: 'Envanter', value: data[0]?.inventory || 0 },
      { item: '', value: null, isSeparator: true },
      { item: 'Toplam Varlıklar', value: data[0]?.totalAssets || 0, isHighlight: true },
      { item: '', value: null, isSeparator: true },
      { item: 'Kısa Vadeli Yükümlülükler', value: data[0]?.totalCurrentLiabilities || 0 },
      { item: 'Ödeme Yapılacak Hesaplar', value: data[0]?.accountsPayable || 0 },
      { item: 'Toplam Yükümlülükler', value: data[0]?.totalLiabilities || 0, isHighlight: true },
      { item: '', value: null, isSeparator: true },
      { item: 'Öz Kaynaklar', value: data[0]?.totalStockholdersEquity || 0, isHighlight: true },
    ];
  };

  // Cash Flow verisini tablo formatına çevir
  const formatCashFlowData = (data) => {
    if (!data || data.length === 0) return [];
    
    return [
      { item: 'İşletme Faaliyetlerinden Nakit Akışı', value: data[0]?.operatingCashFlow || 0, isHighlight: true },
      { item: 'Yatırım Faaliyetlerinden Nakit Akışı', value: data[0]?.investingCashFlow || 0 },
      { item: 'Sermaye Harcamaları', value: data[0]?.capitalExpenditure || 0 },
      { item: '', value: null, isSeparator: true },
      { item: 'Finansman Faaliyetlerinden Nakit Akışı', value: data[0]?.financingCashFlow || 0 },
      { item: '', value: null, isSeparator: true },
      { item: 'Serbest Nakit Akışı (FCF)', value: data[0]?.freeCashFlow || 0, isHighlight: true },
      { item: 'Net Nakit Değişimi', value: data[0]?.netChangeInCash || 0 },
    ];
  };

  const renderTable = (data) => {
    return (
      <div className="financial-table">
        <table>
          <thead>
            <tr>
              <th>Kalem</th>
              <th>Değer</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr 
                key={index} 
                className={
                  row.isSeparator 
                    ? 'separator' 
                    : row.isHighlight 
                    ? 'highlight' 
                    : ''
                }
              >
                <td className="item-name">{row.item}</td>
                <td className="number">
                  {row.isPercent ? `${formatNumber(row.value)}%` : formatNumber(row.value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="financial-statements">
      <div className="financial-header">
        <h1>Finansal Tablolar</h1>
        <p>Şirketlerin güncel finansal raporları, bilanço, gelir tablosu ve nakit akım tabloları</p>
      </div>

      <div className="financial-filters">
        <div className="filter-group">
          <label>Şirket Seçin:</label>
          <select value={selectedStock} onChange={(e) => setSelectedStock(e.target.value)}>
            {popularStocks.map((stock) => (
              <option key={stock.symbol} value={stock.symbol}>
                {stock.name} ({stock.symbol})
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Yıl Seçin:</label>
          <select value={selectedYear} onChange={(e) => setSelectedYear(parseInt(e.target.value))}>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="financial-tabs">
        <button
          className={`tab-button ${activeTab === 'balance-sheet' ? 'active' : ''}`}
          onClick={() => setActiveTab('balance-sheet')}
        >
          <span className="tab-icon">📊</span>
          Bilanço
        </button>
        <button
          className={`tab-button ${activeTab === 'income-statement' ? 'active' : ''}`}
          onClick={() => setActiveTab('income-statement')}
        >
          <span className="tab-icon">💰</span>
          Gelir Tablosu
        </button>
        <button
          className={`tab-button ${activeTab === 'cash-flow' ? 'active' : ''}`}
          onClick={() => setActiveTab('cash-flow')}
        >
          <span className="tab-icon">💵</span>
          Nakit Akım
        </button>
      </div>

      <div className="financial-content">
        {loading ? (
          <div className="loading">Finansal veriler yükleniyor...</div>
        ) : financialData ? (
          <>
            {activeTab === 'balance-sheet' && renderTable(financialData.balanceSheet)}
            {activeTab === 'income-statement' && renderTable(financialData.incomeStatement)}
            {activeTab === 'cash-flow' && renderTable(financialData.cashFlowStatement)}
          </>
        ) : (
          <div className="no-data">
            {selectedStock} için finansal veriler şu anda yüklenemedi. 
            <br />
            Lütfen sonra tekrar deneyin veya başka bir şirket seçin.
          </div>
        )}
      </div>

      <div className="financial-note">
        <p>
          <strong>Not:</strong> Finansal tablolar şirketlerin resmi yıllık ve çeyreklik raporlarından alınmıştır. 
          Veriler Türkiye Muhasebe Standartlarına (TMS) göre hazırlanmıştır. Tüm rakamlar bin TL cinsindendir.
        </p>
      </div>
    </div>
  );
};

export default FinancialStatements;
