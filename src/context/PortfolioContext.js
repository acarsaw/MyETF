import React, { createContext, useContext, useState, useEffect } from 'react';

const PortfolioContext = createContext();

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
};

export const PortfolioProvider = ({ children }) => {
  const [assets, setAssets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // localStorage'dan verileri yükle
    const savedAssets = localStorage.getItem('portfolioAssets');
    const savedTransactions = localStorage.getItem('portfolioTransactions');
    
    if (savedAssets) {
      try {
        const parsedAssets = JSON.parse(savedAssets);
        setAssets(parsedAssets);
      } catch (error) {
        console.error('Assets yüklenirken hata:', error);
      }
    }
    if (savedTransactions) {
      try {
        const parsedTransactions = JSON.parse(savedTransactions);
        setTransactions(parsedTransactions);
      } catch (error) {
        console.error('Transactions yüklenirken hata:', error);
      }
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    // Sadece initialize edildikten sonra localStorage'a kaydet
    if (isInitialized) {
      localStorage.setItem('portfolioAssets', JSON.stringify(assets));
    }
  }, [assets, isInitialized]);

  useEffect(() => {
    // Sadece initialize edildikten sonra localStorage'a kaydet
    if (isInitialized) {
      localStorage.setItem('portfolioTransactions', JSON.stringify(transactions));
    }
  }, [transactions, isInitialized]);

  const addAsset = (asset) => {
    const newAsset = {
      ...asset,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    setAssets([...assets, newAsset]);
    return newAsset;
  };

  const updateAsset = (id, updatedAsset) => {
    setAssets(assets.map(asset => 
      asset.id === id ? { ...asset, ...updatedAsset } : asset
    ));
  };

  const deleteAsset = (id) => {
    setAssets(assets.filter(asset => asset.id !== id));
  };

  const addTransaction = (transaction) => {
    const newTransaction = {
      ...transaction,
      id: Date.now().toString(),
      date: transaction.date || new Date().toISOString(),
    };
    setTransactions([...transactions, newTransaction]);
    return newTransaction;
  };

  const calculateTotalAssets = () => {
    return assets.reduce((total, asset) => {
      const value = parseFloat(asset.currentValue || asset.amount || 0);
      return total + value;
    }, 0);
  };

  const calculateTotalDebt = () => {
    return assets
      .filter(asset => asset.type === 'debt' || asset.isDebt)
      .reduce((total, asset) => {
        const value = parseFloat(asset.currentValue || asset.amount || 0);
        return total + value;
      }, 0);
  };

  const calculateNetWorth = () => {
    return calculateTotalAssets() - calculateTotalDebt();
  };

  const getAssetDistribution = () => {
    const total = calculateTotalAssets();
    if (total === 0) return [];

    const distribution = {};
    assets.forEach(asset => {
      const type = asset.type || 'other';
      const value = parseFloat(asset.currentValue || asset.amount || 0);
      distribution[type] = (distribution[type] || 0) + value;
    });

    return Object.entries(distribution).map(([type, value]) => ({
      type,
      value,
      percentage: ((value / total) * 100).toFixed(2),
    }));
  };

  // Portföy değeri değiştiğinde günlük olarak kaydet
  useEffect(() => {
    if (isInitialized) {
      // İlk kayıt için kısa bir gecikme ekle
      const timer = setTimeout(() => {
        const currentValue = calculateNetWorth();
        if (currentValue > 0) {
          const today = new Date().toISOString().split('T')[0];
          const savedValues = JSON.parse(localStorage.getItem('portfolioDailyValues') || '{}');
          savedValues[today] = currentValue;
          
          // Sadece son 365 günü sakla
          const oneYearAgo = new Date();
          oneYearAgo.setDate(oneYearAgo.getDate() - 365);
          
          const cleanedValues = {};
          Object.keys(savedValues).forEach(date => {
            if (new Date(date) >= oneYearAgo) {
              cleanedValues[date] = savedValues[date];
            }
          });
          
          localStorage.setItem('portfolioDailyValues', JSON.stringify(cleanedValues));
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assets, isInitialized]);

  // Aylık değişim yüzdesini hesapla
  const getMonthlyChange = () => {
    if (!isInitialized) return 0;
    
    const currentValue = calculateNetWorth();
    if (currentValue === 0) return 0;
    
    // Bu ayın başını bul
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthStartStr = monthStart.toISOString().split('T')[0];
    
    // Geçmiş değerleri al
    const savedValues = JSON.parse(localStorage.getItem('portfolioDailyValues') || '{}');
    
    // Bu ayın başındaki değeri bul (yakın tarihli ilk değer)
    let monthStartValue = null;
    const sortedDates = Object.keys(savedValues).sort();
    
    for (const date of sortedDates) {
      if (date >= monthStartStr) {
        monthStartValue = savedValues[date];
        break;
      }
    }
    
    // Eğer bu ayın başında değer yoksa, en eski değeri kullan
    if (monthStartValue === null && sortedDates.length > 0) {
      monthStartValue = savedValues[sortedDates[0]];
    }
    
    // Eğer hala değer yoksa, varlıkların alış fiyatlarına göre hesapla
    if (monthStartValue === null) {
      monthStartValue = assets.reduce((total, asset) => {
        if (asset.purchasePrice && asset.amount) {
          return total + (parseFloat(asset.purchasePrice) * parseFloat(asset.amount || 1));
        }
        return total;
      }, 0);
    }
    
    if (monthStartValue === null || monthStartValue === 0) {
      return 0;
    }
    
    const change = currentValue - monthStartValue;
    const changePercent = (change / monthStartValue) * 100;
    
    return changePercent;
  };

  const getMonthlyPerformance = () => {
    const months = [];
    const now = new Date();
    const savedValues = JSON.parse(localStorage.getItem('portfolioDailyValues') || '{}');
    const currentValue = calculateNetWorth();
    
    // Son 12 ay için veri oluştur
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('tr-TR', { month: 'short', year: 'numeric' });
      
      // Bu ayın son gününü bul
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      const monthEndStr = monthEnd.toISOString().split('T')[0];
      
      // Bu ay için kaydedilmiş değeri bul
      let monthValue = null;
      const sortedDates = Object.keys(savedValues).sort();
      
      // Bu ay içindeki en son kayıtlı değeri bul
      for (let j = sortedDates.length - 1; j >= 0; j--) {
        const savedDate = sortedDates[j];
        if (savedDate >= date.toISOString().split('T')[0] && savedDate <= monthEndStr) {
          monthValue = savedValues[savedDate];
          break;
        }
      }
      
      // Eğer bu ay için kayıt yoksa ve şu anki ay ise, mevcut değeri kullan
      if (monthValue === null && i === 0) {
        monthValue = currentValue;
      }
      
      // Eğer hala değer yoksa, varlıkların alış fiyatlarına göre tahmin et
      if (monthValue === null) {
        // Bu ayın başından önce eklenen varlıkların alış fiyatlarını topla
        monthValue = assets.reduce((total, asset) => {
          const assetDate = asset.createdAt ? new Date(asset.createdAt) : new Date();
          if (assetDate <= monthEnd && asset.purchasePrice && asset.amount) {
            return total + (parseFloat(asset.purchasePrice) * parseFloat(asset.amount || 1));
          }
          return total;
        }, 0);
      }
      
      months.push({
        month: monthName,
        value: monthValue || 0,
      });
    }
    
    return months;
  };

  const value = {
    assets,
    transactions,
    addAsset,
    updateAsset,
    deleteAsset,
    addTransaction,
    calculateTotalAssets,
    calculateTotalDebt,
    calculateNetWorth,
    getAssetDistribution,
    getMonthlyPerformance,
    getMonthlyChange,
  };

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
};

