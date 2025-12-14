import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getBistIndices, getIndexBySymbol, saveIndexDailyValue, getIndexHistoricalData, getForexPairs, getForexPair, getForexHistoricalData } from '../services/stockApi';
import MarketStatus from './MarketStatus';
import NewsFeeds from './NewsFeeds';
import ForexNews from './ForexNews';
import './Dashboard.css';

const Dashboard = () => {
  const {
    calculateTotalAssets,
    calculateTotalDebt,
    calculateNetWorth,
    getAssetDistribution,
    getMonthlyPerformance,
    getMonthlyChange,
  } = usePortfolio();

  // Demo veri oluştur fonksiyonu
  const createDemoIndices = () => {
    const baseValue = 106490;
    return [
      {
        symbol: 'XU100',
        name: 'BIST 100 (ENDEKS)',
        last: baseValue,
        change: -44.32,
        changePercent: -0.04,
        open: 106510.62,
        high: 106570.45,
        low: 106161.86,
        volume: 112946306,
        volumeTL: 561622312,
        yearHigh: 110530.75,
        yearLow: 71792.96,
        previousClose: 106534.60,
        direction: 'down',
      },
      {
        symbol: 'XU030',
        name: 'BIST 30 (ENDEKS)',
        last: 130529.54,
        change: -66.84,
        changePercent: -0.05,
        open: 130541.53,
        high: 130627.28,
        low: 130117.74,
        volume: 61718874,
        volumeTL: 428349259,
        yearHigh: 136130.33,
        yearLow: 87755.40,
        previousClose: 130596.38,
        direction: 'down',
      },
      {
        symbol: 'XU050',
        name: 'BIST 50 (ENDEKS)',
        last: 102259.89,
        change: -32.36,
        changePercent: -0.03,
        open: 102273.87,
        high: 102305.02,
        low: 101948.36,
        volume: 74794903,
        volumeTL: 481162485,
        yearHigh: 106430.91,
        yearLow: 68642.44,
        previousClose: 102292.25,
        direction: 'down',
      },
    ];
  };

  // İlk demo veriyi set et
  const initialDemoData = createDemoIndices();
  const initialBist100 = initialDemoData.find(idx => idx.symbol === 'XU100') || initialDemoData[0];

  const [selectedIndex, setSelectedIndex] = useState('XU100'); // BIST 100 varsayılan
  const [indexData, setIndexData] = useState(initialBist100);
  const [popularIndices, setPopularIndices] = useState(initialDemoData);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // XAUUSD (Altın) için state
  const [selectedForex, setSelectedForex] = useState('XAUUSD');
  const [forexData, setForexData] = useState(null);
  const [popularForex, setPopularForex] = useState([]);
  const [forexChartData, setForexChartData] = useState([]);
  const [forexLoading, setForexLoading] = useState(false);

  const totalAssets = calculateTotalAssets();
  const totalDebt = calculateTotalDebt();
  const netWorth = calculateNetWorth();
  const distribution = getAssetDistribution();
  const monthlyData = getMonthlyPerformance();

  // İlk render'da grafik verisini oluştur (eğer demo veri varsa)
  useEffect(() => {
    const loadInitialChartData = async () => {
      if (indexData && chartData.length === 0 && selectedIndex) {
        try {
          const historicalData = await getIndexHistoricalData(selectedIndex, 30);
          if (historicalData && historicalData.length > 0) {
            setChartData(historicalData.map(item => ({
              date: item.date,
              value: item.value,
            })));
          } else if (indexData.last) {
            // Eğer geçmiş veri yoksa bugünkü değeri göster
            const today = new Date();
            setChartData([{
              date: today.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
              value: indexData.last,
            }]);
          }
        } catch (error) {
          console.error('İlk grafik verisi yüklenirken hata:', error);
        }
      }
    };
    
    loadInitialChartData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // BIST endekslerini yükle ve gerçek verileri kaydet
  useEffect(() => {
    const loadIndices = async () => {
      setLoading(true);
      try {
        const indices = await getBistIndices();
        
        if (indices && indices.length > 0) {
          // Daha fazla endeks göster (20'ye kadar)
          setPopularIndices(indices.slice(0, 20));
          
          // BIST 100'i bul
          const bist100 = indices.find(idx => idx.symbol === 'XU100');
          if (bist100) {
            // Gerçek veriyi günlük olarak kaydet
            saveIndexDailyValue('XU100', bist100.last);
            
            setIndexData(bist100);
            setSelectedIndex('XU100');
            // Gerçek geçmiş verilerle grafik oluştur
            generateChartDataFromHistory('XU100', bist100);
          } else if (indices.length > 0) {
            // BIST 100 bulunamazsa ilk endeksi göster
            const firstIndex = indices[0];
            saveIndexDailyValue(firstIndex.symbol, firstIndex.last);
            setIndexData(firstIndex);
            setSelectedIndex(firstIndex.symbol);
            generateChartDataFromHistory(firstIndex.symbol, firstIndex);
          }
        }
        // API'den veri gelmezse demo veri zaten set edilmiş
      } catch (error) {
        console.error('Endeksler yüklenirken hata:', error);
        // Hata durumunda demo veri zaten set edilmiş
      } finally {
        setLoading(false);
      }
    };

    loadIndices();
    
    // Her 30 saniyede bir güncelle
    const interval = setInterval(loadIndices, 30000);
    return () => clearInterval(interval);
  }, []);

  // Forex çiftlerini yükle
  useEffect(() => {
    const loadForex = async () => {
      setForexLoading(true);
      try {
        const pairs = await getForexPairs();
        console.log('Forex çiftleri yüklendi:', pairs);
        
        if (pairs && pairs.length > 0) {
          setPopularForex(pairs);
          
          // XAUUSD'i bul (farklı sembol isimlerini de dene)
          const xauusd = pairs.find(p => 
            p.symbol === 'XAUUSD' || 
            p.symbol === 'SUSD' || 
            p.name?.toUpperCase().includes('ALTIN') ||
            p.name?.toUpperCase().includes('GOLD')
          );
          
          if (xauusd && xauusd.last > 0) {
            console.log('XAUUSD bulundu:', xauusd);
            setForexData(xauusd);
            setSelectedForex(xauusd.symbol);
            generateForexChartData(xauusd.symbol, xauusd);
          } else if (pairs.length > 0) {
            // İlk geçerli çifti göster
            const validPair = pairs.find(p => p.last > 0);
            if (validPair) {
              console.log('İlk geçerli forex çifti:', validPair);
              setForexData(validPair);
              setSelectedForex(validPair.symbol);
              generateForexChartData(validPair.symbol, validPair);
            }
          }
        } else {
          console.warn('Forex çiftleri bulunamadı');
        }
      } catch (error) {
        console.error('Forex çiftleri yüklenirken hata:', error);
      } finally {
        setForexLoading(false);
      }
    };

    loadForex();
    
    // Her 30 saniyede bir güncelle
    const interval = setInterval(loadForex, 30000);
    return () => clearInterval(interval);
  }, []);

  // Forex grafik verisi oluştur
  const generateForexChartData = async (symbol, currentForex) => {
    if (!currentForex) return;
    
    try {
      const historicalData = await getForexHistoricalData(symbol, 30);
      const today = new Date().toISOString().split('T')[0];
      
      let chartDataArray = [];
      
      if (historicalData && historicalData.length > 0) {
        chartDataArray = historicalData.map(item => ({
          date: item.date,
          value: item.value,
        }));
        
        const todayData = historicalData.find(item => item.fullDate === today);
        if (!todayData && currentForex.last) {
          chartDataArray.push({
            date: new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
            value: currentForex.last,
          });
        }
      } else {
        chartDataArray = [{
          date: new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
          value: currentForex.last,
        }];
      }
      
      setForexChartData(chartDataArray);
    } catch (error) {
      console.error('Forex grafik verisi oluşturulurken hata:', error);
      setForexChartData([{
        date: new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
        value: currentForex.last,
      }]);
    }
  };

  // Seçilen endeks değiştiğinde
  useEffect(() => {
    const loadSelectedIndex = async () => {
      const index = await getIndexBySymbol(selectedIndex);
      if (index) {
        // Gerçek veriyi kaydet
        saveIndexDailyValue(selectedIndex, index.last);
        setIndexData(index);
        // Gerçek geçmiş verilerle grafik oluştur
        generateChartDataFromHistory(selectedIndex, index);
      }
    };
    
    if (selectedIndex) {
      loadSelectedIndex();
    }
  }, [selectedIndex]);

  // Gerçek geçmiş verilerle grafik oluştur
  const generateChartDataFromHistory = async (symbol, currentIndex) => {
    if (!currentIndex) return;
    
    try {
      // API'den geçmiş verileri al (async)
      const historicalData = await getIndexHistoricalData(symbol, 30);
      const today = new Date().toISOString().split('T')[0];
      
      let chartDataArray = [];
      
      if (historicalData && historicalData.length > 0) {
        // Geçmiş veriler varsa onları kullan
        chartDataArray = historicalData.map(item => ({
          date: item.date,
          value: item.value,
        }));
        
        // Bugünkü değer kaydedilmiş mi kontrol et
        const todayData = historicalData.find(item => item.fullDate === today);
        if (!todayData && currentIndex.last) {
          // Bugünkü değer yoksa ekle
          chartDataArray.push({
            date: new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
            value: currentIndex.last,
          });
        }
      } else {
        // Geçmiş veri yoksa, bugünkü değeri göster
        chartDataArray = [{
          date: new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
          value: currentIndex.last,
        }];
      }
      
      setChartData(chartDataArray);
    } catch (error) {
      console.error('Grafik verisi oluşturulurken hata:', error);
      // Hata durumunda bugünkü değeri göster
      setChartData([{
        date: new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
        value: currentIndex.last,
      }]);
    }
  };

  // Eski generateChartData fonksiyonunu kaldırıyoruz, artık kullanılmıyor

  // Aylık değişim hesaplama - gerçek portföy verilerine göre
  const monthlyChange = getMonthlyChange();

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const COLORS = ['#1E3A8A', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  const assetTypeLabels = {
    stock: 'Hisse Senedi',
    etf: 'ETF',
    crypto: 'Kripto',
    realestate: 'Gayrimenkul',
    debt: 'Borç',
    other: 'Diğer',
  };

  const pieData = distribution.map(item => ({
    name: assetTypeLabels[item.type] || item.type,
    value: parseFloat(item.value),
  }));

  const formatNumber = (value) => {
    return new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div className="dashboard">
      {/* Piyasa Durumu - En Üstte */}
      <MarketStatus />
      
      {/* BIST Endeks Grafiği */}
      {indexData && (
        <div className="bist-chart-section">
          <div className="bist-chart-main">
            <div className="bist-chart-header">
              <div>
                <h2 className="bist-title">{indexData.name}</h2>
                <div className="bist-price-info">
                  <span className="bist-price">{formatNumber(indexData.last)}</span>
                  <span className={`bist-change ${indexData.direction === 'up' ? 'positive' : indexData.direction === 'down' ? 'negative' : ''}`}>
                    {indexData.change >= 0 ? '+' : ''}{formatNumber(indexData.change)} ({indexData.changePercent >= 0 ? '+' : ''}{formatNumber(indexData.changePercent)}%)
                  </span>
                </div>
              </div>
              <div className="bist-stats">
                <div className="bist-stat-item">
                  <span className="bist-stat-label">Açılış</span>
                  <span className="bist-stat-value">{formatNumber(indexData.open)}</span>
                </div>
                <div className="bist-stat-item">
                  <span className="bist-stat-label">Yüksek</span>
                  <span className="bist-stat-value">{formatNumber(indexData.high)}</span>
                </div>
                <div className="bist-stat-item">
                  <span className="bist-stat-label">Düşük</span>
                  <span className="bist-stat-value">{formatNumber(indexData.low)}</span>
                </div>
                <div className="bist-stat-item">
                  <span className="bist-stat-label">Önceki Kapanış</span>
                  <span className="bist-stat-value">{formatNumber(indexData.previousClose)}</span>
                </div>
              </div>
            </div>
            <div className="bist-chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis 
                    dataKey="date" 
                    stroke="#6B7280"
                    tick={{ fontSize: 12 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis 
                    stroke="#6B7280"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => formatNumber(value)}
                  />
                  <Tooltip
                    formatter={(value) => formatNumber(value)}
                    contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '8px' }}
                    labelStyle={{ color: '#111827', fontWeight: 600 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={indexData.direction === 'up' ? '#10B981' : indexData.direction === 'down' ? '#EF4444' : '#6B7280'}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          {/* Popüler Endeksler Listesi */}
          <div className="popular-indices-sidebar">
            <h3 className="popular-indices-title">Popüler Endeksler & Hisse Senetleri</h3>
            <div className="popular-indices-list">
              {popularIndices.slice(0, 15).map((index) => (
                <div
                  key={index.symbol}
                  className={`popular-index-item ${selectedIndex === index.symbol ? 'active' : ''}`}
                  onClick={() => setSelectedIndex(index.symbol)}
                >
                  <div className="popular-index-info">
                    <div className="popular-index-symbol">{index.symbol}</div>
                    <div className="popular-index-name">{index.name}</div>
                  </div>
                  <div className="popular-index-price">
                    <div className="popular-index-value">{formatNumber(index.last)}</div>
                    <div className={`popular-index-change ${index.direction === 'up' ? 'positive' : index.direction === 'down' ? 'negative' : ''}`}>
                      {index.changePercent >= 0 ? '+' : ''}{formatNumber(index.changePercent)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* XAUUSD (Altın) Grafiği - BIST 100'ün Altında */}
      {forexLoading && !forexData && (
        <div className="loading-indices">
          <p>Forex verileri yükleniyor...</p>
        </div>
      )}
      
      {forexData && forexData.last > 0 && (
        <div className="bist-chart-section">
          <div className="bist-chart-main">
            <div className="bist-chart-header">
              <div>
                <h2 className="bist-title">{forexData.name || 'XAUUSD (Altın)'}</h2>
                <div className="bist-price-info">
                  <span className="bist-price">{formatNumber(forexData.last)}</span>
                  <span className={`bist-change ${forexData.direction === 'up' ? 'positive' : forexData.direction === 'down' ? 'negative' : ''}`}>
                    {forexData.change >= 0 ? '+' : ''}{formatNumber(forexData.change)} ({forexData.changePercent >= 0 ? '+' : ''}{formatNumber(forexData.changePercent)}%)
                  </span>
                </div>
              </div>
              <div className="bist-stats">
                <div className="bist-stat-item">
                  <span className="bist-stat-label">Açılış</span>
                  <span className="bist-stat-value">{formatNumber(forexData.open)}</span>
                </div>
                <div className="bist-stat-item">
                  <span className="bist-stat-label">Yüksek</span>
                  <span className="bist-stat-value">{formatNumber(forexData.high)}</span>
                </div>
                <div className="bist-stat-item">
                  <span className="bist-stat-label">Düşük</span>
                  <span className="bist-stat-value">{formatNumber(forexData.low)}</span>
                </div>
              </div>
            </div>
            <div className="bist-chart-container">
              {forexChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={forexChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis 
                      dataKey="date" 
                      stroke="#6B7280"
                      tick={{ fontSize: 12 }}
                      interval="preserveStartEnd"
                    />
                    <YAxis 
                      stroke="#6B7280"
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => formatNumber(value)}
                    />
                    <Tooltip
                      formatter={(value) => formatNumber(value)}
                      contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '8px' }}
                      labelStyle={{ color: '#111827', fontWeight: 600 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke={forexData.direction === 'up' ? '#10B981' : forexData.direction === 'down' ? '#EF4444' : '#F59E0B'}
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state">
                  <p>Grafik verisi yükleniyor...</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Popüler Forex Çiftleri Listesi */}
          <div className="popular-indices-sidebar">
            <h3 className="popular-indices-title">Popüler Forex Çiftleri</h3>
            <div className="popular-indices-list">
              {popularForex.length > 0 ? (
                popularForex.map((pair) => (
                  <div
                    key={pair.symbol}
                    className={`popular-index-item ${selectedForex === pair.symbol ? 'active' : ''}`}
                    onClick={async () => {
                      setSelectedForex(pair.symbol);
                      const updatedPair = await getForexPair(pair.symbol);
                      if (updatedPair && updatedPair.last > 0) {
                        setForexData(updatedPair);
                        generateForexChartData(pair.symbol, updatedPair);
                      }
                    }}
                  >
                    <div className="popular-index-info">
                      <div className="popular-index-symbol">{pair.symbol}</div>
                      <div className="popular-index-name">{pair.name}</div>
                    </div>
                    <div className="popular-index-price">
                      <div className="popular-index-value">{formatNumber(pair.last)}</div>
                      <div className={`popular-index-change ${pair.direction === 'up' ? 'positive' : pair.direction === 'down' ? 'negative' : ''}`}>
                        {pair.changePercent >= 0 ? '+' : ''}{formatNumber(pair.changePercent)}%
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <p>Forex verileri yükleniyor...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {loading && !indexData && (
        <div className="loading-indices">
          <p>Endeks verileri yükleniyor...</p>
        </div>
      )}

      {/* Portföy İstatistikleri */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Toplam Varlık</span>
          </div>
          <div className="stat-value">{formatCurrency(totalAssets)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Toplam Borç</span>
          </div>
          <div className="stat-value debt">{formatCurrency(totalDebt)}</div>
        </div>
        <div className="stat-card primary">
          <div className="stat-header">
            <span className="stat-label">Net Değer</span>
          </div>
          <div className="stat-value">{formatCurrency(netWorth)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Aylık Değişim</span>
          </div>
          <div className={`stat-value ${monthlyChange >= 0 ? 'positive' : 'negative'}`}>
            {monthlyChange >= 0 ? '+' : ''}{monthlyChange.toFixed(2)}%
          </div>
        </div>
      </div>

      <div className="dashboard-charts">
        <div className="chart-card">
          <h3 className="chart-title">Aylık Performans</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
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
                dataKey="value"
                stroke="#1E3A8A"
                strokeWidth={2}
                name="Net Değer"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Varlık Dağılımı</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">
              <p>Henüz varlık eklenmemiş</p>
              <p className="empty-hint">Portföy sayfasından varlık ekleyerek başlayın</p>
            </div>
          )}
        </div>
      </div>

      <div className="distribution-table-card">
        <h3 className="chart-title">Varlık Dağılım Detayları</h3>
        {distribution.length > 0 ? (
          <table className="distribution-table">
            <thead>
              <tr>
                <th>Varlık Tipi</th>
                <th>Değer</th>
                <th>Yüzde</th>
              </tr>
            </thead>
            <tbody>
              {distribution.map((item, index) => (
                <tr key={item.type}>
                  <td>{assetTypeLabels[item.type] || item.type}</td>
                  <td>{formatCurrency(item.value)}</td>
                  <td>
                    <div className="percentage-bar">
                      <div
                        className="percentage-fill"
                        style={{
                          width: `${item.percentage}%`,
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                      <span className="percentage-text">{item.percentage}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <p>Henüz varlık eklenmemiş</p>
          </div>
        )}
      </div>

      {/* Haber Akışı */}
      <NewsFeeds />

      {/* Forex Haber Akışı */}
      <ForexNews />
    </div>
  );
};

export default Dashboard;

