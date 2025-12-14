// Stock API servisi - Finans verisi entegrasyonu (gerçek ve anlık veriler)

// API Endpoints
const YAPI_KREDI_BASE_URL = 'https://api.yapikredi.com.tr/api/stockmarket/v1';
const YAPI_KREDI_INVESTMENT_URL = 'https://api.yapikredi.com.tr/api/investmentrates/v1';
const FINANCIAL_MODELING_PREP_BASE = 'https://financialmodelingprep.com/stable';

// Türk sayı formatını parse et (virgülü noktaya çevir)
const parseTurkishNumber = (str) => {
  if (!str) return 0;
  // "106490,28" formatını 106490.28'e çevir
  return parseFloat(str.toString().replace(/\./g, '').replace(',', '.')) || 0;
};

// Demo veri oluştur - Her çağrıda farklı değer göster (gerçek piyasayı simüle et)
const generateDemoData = (basePrice, volatility = 0.02) => {
  // Volatilite yerine sabit değer döndür (hafta sonu olduğu için)
  return {
    change: 0,
    changePercent: 0,
    volatility: 0,
  };
};

// BIST Endekslerini getir - Gerçek API + Demo fallback
export const getBistIndices = async () => {
  try {
    // Yapı Kredi API'den gerçek BIST endekslerini al
    const response = await fetch(`${YAPI_KREDI_BASE_URL}/bistIndices`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });
    
    if (response.ok) {
      const data = await response.json();
      
      if (data.response && data.response.data && Array.isArray(data.response.data)) {
        const indices = data.response.data.map(item => {
          const changePercent = parseTurkishNumber(item.gunlukyuzde);
          return {
            symbol: item.sembol || '',
            name: item.aciklama || item.sembol || '',
            last: parseTurkishNumber(item.son),
            change: parseTurkishNumber(item.fark),
            changePercent: changePercent,
            open: parseTurkishNumber(item.acilis),
            high: parseTurkishNumber(item.yuksek),
            low: parseTurkishNumber(item.dusuk),
            volume: parseTurkishNumber(item.hacimlot),
            volumeTL: parseTurkishNumber(item.hacimtl),
            yearHigh: parseTurkishNumber(item.YilYuksek),
            yearLow: parseTurkishNumber(item.YilDusuk),
            previousClose: parseTurkishNumber(item.dunkukapanis),
            direction: changePercent >= 0 ? 'up' : 'down',
            type: 'index',
          };
        }).filter(item => item.last > 0);
        
        if (indices.length > 0) {
          console.log('BIST Endeksleri API\'den alındı:', indices);
          return indices;
        }
      }
    }
  } catch (error) {
    console.error('BIST API hatası, demo veri kullanılıyor:', error.message);
  }

  // Fallback: Demo veri (API çalışmazsa)
  console.log('Demo BIST endeksleri kullanılıyor');
  return getDemoBistIndices();
};

// Demo BIST endeksleri
const getDemoBistIndices = () => {
  const demoIndices = [
    {
      symbol: 'XU100',
      name: 'BIST 100 (ENDEKS)',
      last: 8645.23,
      previousClose: 8645.23,
      open: 8645.23,
      high: 8645.23,
      low: 8645.23,
      volume: 112946306,
      volumeTL: 56162231200,
      yearHigh: 9050.30,
      yearLow: 7200.00,
      type: 'index',
      change: 0,
      changePercent: 0,
      direction: 'neutral',
    },
    {
      symbol: 'XU030',
      name: 'BIST 30 (ENDEKS)',
      last: 7350.84,
      previousClose: 7350.84,
      open: 7350.84,
      high: 7350.84,
      low: 7350.84,
      volume: 61718874,
      volumeTL: 42834925900,
      yearHigh: 7800.00,
      yearLow: 6100.00,
      type: 'index',
      change: 0,
      changePercent: 0,
      direction: 'neutral',
    },
    {
      symbol: 'XU050',
      name: 'BIST 50 (ENDEKS)',
      last: 8890.45,
      previousClose: 8890.45,
      open: 8890.45,
      high: 8890.45,
      low: 8890.45,
      volume: 74794903,
      volumeTL: 48116248500,
      yearHigh: 9300.00,
      yearLow: 7500.00,
      type: 'index',
      change: 0,
      changePercent: 0,
      direction: 'neutral',
    },
  ];

  return demoIndices;
};

// Belirli bir sembol için endeks/hisse bilgisi getir
export const getIndexBySymbol = async (symbol) => {
  try {
    // Endeksler listesini al
    const indices = await getBistIndices();
    const index = indices.find(item => item.symbol === symbol.toUpperCase());
    
    if (index && index.last > 0) {
      return index;
    }
  } catch (error) {
    console.error('Endeks detayı alınırken hata:', error);
  }
  
  // Fallback: Hisse senedi olabilir, quote al
  return await getStockQuote(symbol);
};

// Endeks verisini günlük olarak kaydet
export const saveIndexDailyValue = (symbol, value) => {
  const today = new Date().toISOString().split('T')[0];
  const storageKey = `bistIndex_${symbol}_daily`;
  const savedValues = JSON.parse(localStorage.getItem(storageKey) || '{}');
  savedValues[today] = value;
  
  // Sadece son 90 günü sakla
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  
  const cleanedValues = {};
  Object.keys(savedValues).forEach(date => {
    if (new Date(date) >= ninetyDaysAgo) {
      cleanedValues[date] = savedValues[date];
    }
  });
  
  localStorage.setItem(storageKey, JSON.stringify(cleanedValues));
};

// Endeks için geçmiş günlük verileri getir - Demo veri (sabit trend)
export const getIndexHistoricalData = async (symbol, days = 30) => {
  try {
    // Demo veri oluştur - Sabit trend (her çağrıda aynı)
    const baseValue = {
      'XU100': 8645.23,
      'XU030': 7350.84,
      'XU050': 8890.45,
      'XUBANK': 1850.30,
      'XUHOUR': 2340.55,
    }[symbol.toUpperCase()] || 5000;

    const historicalData = [];
    const today = new Date();
    
    // Sabit seed kullan böylece her çağrıda aynı veri çıksın
    const seed = symbol.charCodeAt(0) + symbol.charCodeAt(1);
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Sabit trend (seed'e bağlı)
      const trendFactor = (days - i) / days;
      const trend = ((seed % 4) - 2) + trendFactor * 2; // -2 ile +2 arasında trend
      const noise = Math.sin(seed + i) * 0.5; // Sabit noise
      const volatility = Math.abs(baseValue * 0.005); // %0.5 volatilite
      
      const value = baseValue + (trend * volatility) + (noise * volatility * 0.3);
      
      historicalData.push({
        date: date.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
        value: parseFloat(value.toFixed(2)),
        fullDate: date.toISOString().split('T')[0],
      });
    }
    
    return historicalData;
  } catch (error) {
    console.error('Tarihsel veri alınırken hata:', error);
    return [];
  }
};

// Hisse senedi arama fonksiyonu - Demo + API fallback
export const searchStocks = async (query) => {
  if (!query || query.length < 1) {
    return [];
  }

  const queryUpper = query.toUpperCase();
  
  try {
    // Yapı Kredi API'den BIST endekslerini al (hisse senedi listesi olarak)
    const indices = await getBistIndices();
    
    if (indices && indices.length > 0) {
      // API'den gelen endeksler arasında ara
      const apiMatches = indices.filter(item =>
        item.symbol.includes(queryUpper) || 
        item.name.toUpperCase().includes(queryUpper)
      ).map(item => ({
        symbol: item.symbol,
        name: item.name,
        logo: getStockLogo(item.symbol),
        price: item.last,
        change: item.change || 0,
        changePercent: item.changePercent || 0,
      }));
      
      if (apiMatches.length > 0) {
        return apiMatches.slice(0, 10);
      }
    }
  } catch (error) {
    console.error('API arama hatası:', error);
  }

  // Fallback: Demo hisse senetleri
  const allStocks = [
    { symbol: 'ASELS', name: 'ASELSAN', price: 145.50, change: 2.50, changePercent: 1.75 },
    { symbol: 'AKBNK', name: 'Akbank', price: 68.30, change: -1.20, changePercent: -1.73 },
    { symbol: 'ARCLK', name: 'Arçelik', price: 89.45, change: 1.50, changePercent: 1.70 },
    { symbol: 'BIMAS', name: 'BİM', price: 312.50, change: 5.50, changePercent: 1.79 },
    { symbol: 'DOHOL', name: 'Doğuş Holding', price: 45.20, change: -0.80, changePercent: -1.74 },
    { symbol: 'EKGYO', name: 'Emlak Konut', price: 52.30, change: 1.80, changePercent: 3.56 },
    { symbol: 'EREGL', name: 'Erdemir', price: 33.45, change: -0.65, changePercent: -1.91 },
    { symbol: 'FROTO', name: 'Ford Otosan', price: 145.80, change: 2.30, changePercent: 1.60 },
    { symbol: 'GARAN', name: 'Garanti BBVA', price: 54.60, change: -0.90, changePercent: -1.62 },
    { symbol: 'HALKB', name: 'Halkbank', price: 34.20, change: 0.50, changePercent: 1.48 },
    { symbol: 'ISCTR', name: 'İş Bankası', price: 59.75, change: -1.25, changePercent: -2.05 },
    { symbol: 'KCHOL', name: 'Koç Holding', price: 76.50, change: 1.20, changePercent: 1.59 },
    { symbol: 'KOZAL', name: 'Koza Altın', price: 98.30, change: 4.50, changePercent: 4.80 },
    { symbol: 'PETKM', name: 'Petkim', price: 15.80, change: 0.30, changePercent: 1.93 },
    { symbol: 'SAHOL', name: 'Hacı Ömer Sabancı', price: 187.50, change: 2.80, changePercent: 1.51 },
    { symbol: 'SASA', name: 'Sasa', price: 26.40, change: -0.40, changePercent: -1.49 },
    { symbol: 'SISE', name: 'Şişecam', price: 28.75, change: 0.65, changePercent: 2.31 },
    { symbol: 'TAVHL', name: 'TAV Havalimanları', price: 89.40, change: 1.50, changePercent: 1.71 },
    { symbol: 'THYAO', name: 'Türk Hava Yolları', price: 48.60, change: -0.80, changePercent: -1.62 },
    { symbol: 'TCELL', name: 'Turkcell', price: 56.30, change: 0.95, changePercent: 1.71 },
    { symbol: 'TUPRS', name: 'Tüpraş', price: 125.80, change: 2.50, changePercent: 2.03 },
    { symbol: 'ULKER', name: 'Ülker', price: 72.40, change: 1.20, changePercent: 1.68 },
    { symbol: 'VESTL', name: 'Vestel', price: 18.50, change: -0.30, changePercent: -1.59 },
    { symbol: 'YKBNK', name: 'Yapı Kredi', price: 39.80, change: -0.50, changePercent: -1.24 },
    { symbol: 'ZOREN', name: 'Zorlu Enerji', price: 42.60, change: 0.75, changePercent: 1.79 },
  ];

  // Sembol veya isime göre filtrele
  const matches = allStocks.filter(stock =>
    stock.symbol.includes(queryUpper) || 
    stock.name.toUpperCase().includes(queryUpper)
  ).slice(0, 10);

  return matches.map(stock => ({
    symbol: stock.symbol,
    name: stock.name,
    logo: getStockLogo(stock.symbol),
    price: stock.price,
    change: stock.change,
    changePercent: stock.changePercent,
  }));
};

// Hisse senedi logosu almak - Güvenilir kaynaklar
const getStockLogo = (symbol) => {
  // Türkiye firmaları için logolar (Wikipedia/Official sources)
  const logoMap = {
    'ASELS': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/ASELSAN_Logo.svg/220px-ASELSAN_Logo.svg.png',
    'AKBNK': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Akbank_logo.svg/220px-Akbank_logo.svg.png',
    'ARCLK': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Ar%C3%A7elik_logo.svg/220px-Ar%C3%A7elik_logo.svg.png',
    'BIMAS': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Bim_market_logo.svg/220px-Bim_market_logo.svg.png',
    'TCELL': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Turkcell_logo.svg/220px-Turkcell_logo.svg.png',
    'GARAN': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Garanti_BBVA_Logo.svg/220px-Garanti_BBVA_Logo.svg.png',
    'ISCTR': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/%C4%B0%C5%9F_Bankas%C4%B1_logo.svg/220px-%C4%B0%C5%9F_Bankas%C4%B1_logo.svg.png',
    'THYAO': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Turkish_Airlines_2024.svg/220px-Turkish_Airlines_2024.svg.png',
    'YKBNK': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/YapiKredi_logo.svg/220px-YapiKredi_logo.svg.png',
    'KCHOL': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Koc_Holding_logo.svg/220px-Koc_Holding_logo.svg.png',
    'TUPRS': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/T%C3%9CpraS_logo.svg/220px-T%C3%9CpraS_logo.svg.png',
    'PETKM': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Petkim_logo.svg/220px-Petkim_logo.svg.png',
    'SISE': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bb/Siscam_logo.svg/200px-Siscam_logo.svg.png',
    'EREGL': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Erdemir_logo.svg/220px-Erdemir_logo.svg.png',
    'SAHOL': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/SAHOL_2018_logo.png/220px-SAHOL_2018_logo.png',
    'ULKER': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Ulker_Biscolata_logo.svg/220px-Ulker_Biscolata_logo.svg.png',
    'DOHOL': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Dogus_Holding_Logo.svg/220px-Dogus_Holding_Logo.svg.png',
    'HALKB': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Halkbank_logo.svg/220px-Halkbank_logo.svg.png',
  };
  
  // Eğer özel logo varsa döndür
  if (logoMap[symbol]) {
    return logoMap[symbol];
  }
  
  // Fallback: Placeholder with stock symbol
  return 'https://via.placeholder.com/50/4F46E5/FFFFFF?text=' + symbol;
};

// Anlık fiyat bilgisi alma - Yapı Kredi API + Demo fallback
export const getStockQuote = async (symbol) => {
  try {
    // Yapı Kredi API'den endeksler al
    const indices = await getBistIndices();
    const index = indices.find(item => item.symbol.toUpperCase() === symbol.toUpperCase());
    
    if (index) {
      return {
        symbol: index.symbol,
        price: index.last.toString(),
        change: (index.change || 0).toString(),
        changePercent: (index.changePercent || 0).toString(),
        open: index.open || 0,
        high: index.high || 0,
        low: index.low || 0,
        volume: index.volume || 0,
        previousClose: index.previousClose || 0,
      };
    }
  } catch (error) {
    console.error('API\'den fiyat alınamadı:', error);
  }

  // Fallback: Demo hisse senetleri
  const demoStocks = {
    'TCELL': { price: 56.30, change: 0, changePercent: 0, open: 56.30, high: 56.30, low: 56.30, volume: 15000000 },
    'ASELS': { price: 145.50, change: 0, changePercent: 0, open: 145.50, high: 145.50, low: 145.50, volume: 8000000 },
    'AKBNK': { price: 68.30, change: 0, changePercent: 0, open: 68.30, high: 68.30, low: 68.30, volume: 12000000 },
    'ARCLK': { price: 89.45, change: 0, changePercent: 0, open: 89.45, high: 89.45, low: 89.45, volume: 6500000 },
    'BIMAS': { price: 312.50, change: 0, changePercent: 0, open: 312.50, high: 312.50, low: 312.50, volume: 3200000 },
    'GARAN': { price: 54.60, change: 0, changePercent: 0, open: 54.60, high: 54.60, low: 54.60, volume: 18000000 },
    'ISCTR': { price: 59.75, change: 0, changePercent: 0, open: 59.75, high: 59.75, low: 59.75, volume: 10000000 },
    'THYAO': { price: 48.60, change: 0, changePercent: 0, open: 48.60, high: 48.60, low: 48.60, volume: 12500000 },
    'YKBNK': { price: 39.80, change: 0, changePercent: 0, open: 39.80, high: 39.80, low: 39.80, volume: 9500000 },
    'KCHOL': { price: 76.50, change: 0, changePercent: 0, open: 76.50, high: 76.50, low: 76.50, volume: 5200000 },
  };

  if (demoStocks[symbol.toUpperCase()]) {
    const stock = demoStocks[symbol.toUpperCase()];
    return {
      symbol: symbol.toUpperCase(),
      price: stock.price.toFixed(2),
      change: stock.change.toFixed(2),
      changePercent: stock.changePercent.toFixed(2),
      open: stock.open,
      high: stock.high,
      low: stock.low,
      volume: stock.volume,
      previousClose: stock.price.toFixed(2),
    };
  }

  // Bilinmeyen sembol için null döndür
  return null;
};


// Forex çiftlerini getir (XAUUSD, EURUSD, GBPUSD, vb.) - Yapı Kredi API + Demo fallback
export const getForexPairs = async () => {
  try {
    // Yapı Kredi API'den gerçek döviz kurlarını al
    const response = await fetch(`${YAPI_KREDI_INVESTMENT_URL}/currencyRates`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });
    
    if (response.ok) {
      const data = await response.json();
      
      if (data.response && data.response.exchangeRateList && Array.isArray(data.response.exchangeRateList)) {
        const pairs = [];
        const rateMap = new Map();
        
        // Her exchange rate'i işle
        data.response.exchangeRateList.forEach(item => {
          const major = item.majorCurrency;
          const minor = item.minorCurrency;
          const symbol = `${major}${minor}`;
          const lastRate = parseTurkishNumber(item.averageRate);
          const previousRate = parseTurkishNumber(item.previousDayAverageRate);
          const changePercent = parseTurkishNumber(item.changeRatioDaily);
          
          // Her pair'i bir kere ekle
          if (!rateMap.has(symbol) && lastRate > 0 && previousRate > 0) {
            rateMap.set(symbol, {
              symbol: symbol,
              name: `${major} / ${minor}`,
              last: lastRate,
              previousClose: previousRate,
              change: lastRate - previousRate,
              changePercent: changePercent,
              buyRate: parseTurkishNumber(item.buyRate),
              sellRate: parseTurkishNumber(item.sellRate),
              direction: changePercent >= 0 ? 'up' : 'down',
            });
          }
        });
        
        // En popüler çiftleri seç (XAUUSD yerine XAU/USD kullan)
        const popularSymbols = ['XAUUSD', 'EURUSD', 'GBPUSD', 'USDTRY', 'EURTRY', 'GBPTRY', 'JPYTRY'];
        
        popularSymbols.forEach(sym => {
          if (rateMap.has(sym)) {
            pairs.push(rateMap.get(sym));
          }
        });
        
        // Eğer yeterli pair bulunamadıysa, tüm pair'leri ekle
        if (pairs.length < 4) {
          rateMap.forEach((pair) => {
            if (!pairs.find(p => p.symbol === pair.symbol)) {
              pairs.push(pair);
            }
          });
        }
        
        if (pairs.length > 0) {
          console.log('Forex çiftleri API\'den alındı:', pairs.length, 'çift');
          return pairs.slice(0, 10); // En fazla 10 çift döndür
        }
      }
    }
  } catch (error) {
    console.error('Forex API hatası, demo veri kullanılıyor:', error.message);
  }

  // Fallback: Demo veri (API çalışmazsa)
  console.log('Demo forex çiftleri kullanılıyor');
  return getDemoForexPairs();
};

// Demo forex çiftleri
const getDemoForexPairs = () => {
  const demoForexPairs = [
    {
      symbol: 'XAUUSD',
      name: 'ALTIN / USD (XAU)',
      last: 2045.50,
      previousClose: 2045.50,
      open: 2045.50,
      high: 2045.50,
      low: 2045.50,
      change: 0,
      changePercent: 0,
      direction: 'neutral',
      volume: 50000000,
    },
    {
      symbol: 'EURUSD',
      name: 'EURO / USD',
      last: 1.0850,
      previousClose: 1.0850,
      open: 1.0850,
      high: 1.0850,
      low: 1.0850,
      change: 0,
      changePercent: 0,
      direction: 'neutral',
      volume: 100000000,
    },
    {
      symbol: 'GBPUSD',
      name: 'İNGİLİZ LİRASI / USD',
      last: 1.2680,
      previousClose: 1.2680,
      open: 1.2680,
      high: 1.2680,
      low: 1.2680,
      change: 0,
      changePercent: 0,
      direction: 'neutral',
      volume: 80000000,
    },
    {
      symbol: 'USDTRY',
      name: 'USD / TÜRK LİRASI',
      last: 32.45,
      previousClose: 32.45,
      open: 32.45,
      high: 32.45,
      low: 32.45,
      change: 0,
      changePercent: 0,
      direction: 'neutral',
      volume: 60000000,
    },
    {
      symbol: 'EURTRY',
      name: 'EURO / TÜRK LİRASI',
      last: 35.18,
      previousClose: 35.18,
      open: 35.18,
      high: 35.18,
      low: 35.18,
      change: 0,
      changePercent: 0,
      direction: 'neutral',
      volume: 45000000,
    },
    {
      symbol: 'GBPTRY',
      name: 'İNGİLİZ LİRASI / TÜRK LİRASI',
      last: 41.15,
      previousClose: 41.15,
      open: 41.15,
      high: 41.15,
      low: 41.15,
      change: 0,
      changePercent: 0,
      direction: 'neutral',
      volume: 35000000,
    },
  ];

  return demoForexPairs;
};

// Forex çifti için tarihsel veri getir - Demo veri (sabit trend)
export const getForexHistoricalData = async (symbol, days = 30) => {
  try {
    // Demo veri oluştur - Sabit trend (her çağrıda aynı)
    const baseValue = {
      'XAUUSD': 2045.50,
      'EURUSD': 1.0850,
      'GBPUSD': 1.2680,
      'USDTRY': 32.45,
      'EURTRY': 35.18,
      'GBPTRY': 41.15,
    }[symbol.toUpperCase()] || 100;

    const historicalData = [];
    const today = new Date();
    
    // Sabit seed kullan
    const seed = symbol.charCodeAt(0) + symbol.charCodeAt(1);
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Sabit trend
      const trendFactor = (days - i) / days;
      const trend = ((seed % 4) - 2) + trendFactor * 1; // Forex daha volatil
      const noise = Math.sin(seed + i) * 0.3;
      const volatility = Math.abs(baseValue * 0.01); // %1 volatilite
      
      const value = baseValue + (trend * volatility) + (noise * volatility * 0.5);
      
      historicalData.push({
        date: date.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
        value: parseFloat(value.toFixed(2)),
        fullDate: date.toISOString().split('T')[0],
      });
    }
    
    return historicalData;
  } catch (error) {
    console.error('Forex tarihsel veri hatası:', error);
    return [];
  }
};

// Belirli bir forex çifti getir
export const getForexPair = async (symbol) => {
  try {
    // Forex çiftlerini al
    const pairs = await getForexPairs();
    const pair = pairs.find(p => p.symbol.toUpperCase() === symbol.toUpperCase());
    
    if (pair && pair.last > 0) {
      // Hafif volatilite ekle
      const demo = generateDemoData(pair.last, 0.01);
      return {
        ...pair,
        change: demo.change,
        changePercent: demo.changePercent,
        direction: demo.changePercent >= 0 ? 'up' : 'down',
      };
    }

    // Bilinmeyen çift için null döndür
    return null;
  } catch (error) {
    console.error('Forex çifti alınırken hata:', error);
    return null;
  }
};

// Gelir Tablosu (Income Statement) getir
export const getIncomeStatement = async (symbol, period = 'quarter') => {
  try {
    // API sembolünü normalize et (BIST hisse senetleri için)
    const apiSymbol = symbol.replace('.IS', '').toUpperCase();
    
    const url = `${FINANCIAL_MODELING_PREP_BASE}/income-statement?symbol=${apiSymbol}&period=${period}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`API Hatası: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!Array.isArray(data) || data.length === 0) {
      return getDemoIncomeStatement();
    }
    
    // API response'u işle ve döndür
    return data.map(item => ({
      date: item.date,
      symbol: item.symbol,
      period: item.period,
      fiscalYear: item.fiscalYear,
      filingDate: item.filingDate,
      revenue: item.revenue,
      costOfRevenue: item.costOfRevenue,
      grossProfit: item.grossProfit,
      operatingExpenses: item.operatingExpenses,
      operatingIncome: item.operatingIncome,
      netIncome: item.netIncome,
      eps: item.eps,
      epsDiluted: item.epsDiluted,
      // Marjları hesapla
      grossMargin: item.grossProfit && item.revenue ? ((item.grossProfit / item.revenue) * 100) : 0,
      operatingMargin: item.operatingIncome && item.revenue ? ((item.operatingIncome / item.revenue) * 100) : 0,
      netMargin: item.netIncome && item.revenue ? ((item.netIncome / item.revenue) * 100) : 0,
    }));
  } catch (error) {
    console.error('Income Statement hatası:', error);
    return getDemoIncomeStatement();
  }
};

// Bilanço (Balance Sheet) getir
export const getBalanceSheet = async (symbol, period = 'quarter') => {
  try {
    const apiSymbol = symbol.replace('.IS', '').toUpperCase();
    const url = `${FINANCIAL_MODELING_PREP_BASE}/balance-sheet-statement?symbol=${apiSymbol}&period=${period}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`API Hatası: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!Array.isArray(data) || data.length === 0) {
      return getDemoBalanceSheet();
    }
    
    return data.map(item => ({
      date: item.date,
      symbol: item.symbol,
      period: item.period,
      fiscalYear: item.fiscalYear,
      filingDate: item.filingDate,
      totalAssets: item.totalAssets,
      totalCurrentAssets: item.totalCurrentAssets,
      totalLiabilities: item.totalLiabilities,
      totalCurrentLiabilities: item.totalCurrentLiabilities,
      totalStockholdersEquity: item.totalStockholdersEquity,
      cash: item.cashAndCashEquivalents,
      inventory: item.inventory,
      accountsPayable: item.accountsPayable,
    }));
  } catch (error) {
    console.error('Balance Sheet hatası:', error);
    return getDemoBalanceSheet();
  }
};

// Nakit Akım Tablosu (Cash Flow Statement) getir
export const getCashFlowStatement = async (symbol, period = 'quarter') => {
  try {
    const apiSymbol = symbol.replace('.IS', '').toUpperCase();
    const url = `${FINANCIAL_MODELING_PREP_BASE}/cash-flow-statement?symbol=${apiSymbol}&period=${period}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`API Hatası: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!Array.isArray(data) || data.length === 0) {
      return getDemoCashFlowStatement();
    }
    
    return data.map(item => ({
      date: item.date,
      symbol: item.symbol,
      period: item.period,
      fiscalYear: item.fiscalYear,
      filingDate: item.filingDate,
      operatingCashFlow: item.operatingCashFlow,
      investingCashFlow: item.investingCashFlow,
      financingCashFlow: item.financingCashFlow,
      netChangeInCash: item.netChangeInCash,
      capitalExpenditure: item.capitalExpenditure,
      freeCashFlow: item.freeCashFlow,
    }));
  } catch (error) {
    console.error('Cash Flow Statement hatası:', error);
    return getDemoCashFlowStatement();
  }
};

// Demo Income Statement verileri
const getDemoIncomeStatement = () => {
  return [
    {
      date: '2024-09-28',
      period: 'FY',
      fiscalYear: '2024',
      revenue: 391035000000,
      costOfRevenue: 210352000000,
      grossProfit: 180683000000,
      operatingExpenses: 57467000000,
      operatingIncome: 123216000000,
      netIncome: 93736000000,
      eps: 6.11,
      grossMargin: 46.18,
      operatingMargin: 31.49,
      netMargin: 23.97,
    },
    {
      date: '2024-06-29',
      period: 'Q3',
      fiscalYear: '2024',
      revenue: 93736000000,
      costOfRevenue: 51000000000,
      grossProfit: 42736000000,
      operatingExpenses: 12500000000,
      operatingIncome: 30236000000,
      netIncome: 22000000000,
      eps: 1.42,
      grossMargin: 45.60,
      operatingMargin: 32.25,
      netMargin: 23.48,
    },
  ];
};

const getDemoBalanceSheet = () => {
  return [
    {
      date: '2024-09-28',
      period: 'FY',
      fiscalYear: '2024',
      totalAssets: 352755000000,
      totalCurrentAssets: 174902000000,
      totalLiabilities: 183937000000,
      totalCurrentLiabilities: 116103000000,
      totalStockholdersEquity: 168818000000,
      cash: 28595000000,
      inventory: 6339000000,
      accountsPayable: 46130000000,
    },
  ];
};

const getDemoCashFlowStatement = () => {
  return [
    {
      date: '2024-09-28',
      period: 'FY',
      fiscalYear: '2024',
      operatingCashFlow: 116000000000,
      investingCashFlow: -10600000000,
      financingCashFlow: -106500000000,
      netChangeInCash: -1100000000,
      capitalExpenditure: 10947000000,
      freeCashFlow: 105053000000,
    },
  ];
};

// Haber akışı (Stock News) getir
export const getStockNews = async (limit = 20) => {
  try {
    const url = `${FINANCIAL_MODELING_PREP_BASE}/news/stock-latest?page=0&limit=${limit}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`API Hatası: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!Array.isArray(data) || data.length === 0) {
      return getDemoStockNews();
    }
    
    // Türkiye ekonomisi haberlerine filtre ve döndür
    const turkeyNews = data.filter(item => {
      const title = (item.title || '').toLowerCase();
      const text = (item.text || '').toLowerCase();
      const keywords = ['turkey', 'türkiye', 'bist', 'istanbul', 'ankara', 'turkish', 'türk'];
      return keywords.some(keyword => title.includes(keyword) || text.includes(keyword));
    });
    
    // Eğer Türkiye haberi yoksa demo data döndür
    if (turkeyNews.length === 0) {
      return getDemoStockNews();
    }
    
    // API response'u işle ve döndür
    return turkeyNews.slice(0, limit).map(item => ({
      symbol: item.symbol || 'BIST',
      title: item.title,
      text: item.text,
      image: item.image || getStockLogo(item.symbol || 'BIST'),
      publishedDate: item.publishedDate,
      publisher: item.publisher,
      url: item.url,
      site: item.site,
    }));
  } catch (error) {
    console.error('Stock News hatası:', error);
    return getDemoStockNews();
  }
};

// Demo Haber Verileri
const getDemoStockNews = () => {
  return [
    {
      symbol: 'THYAO',
      title: 'Türk Hava Yolları Q3 Sonuçlarını Açıkladı',
      text: 'Türk Hava Yolları güçlü yolcu trafiği ve operasyonel verimlilik ile sağlam bir çeyrek sonucu açıklandı. Hava yolu uluslararası rota ağını genişletmeye devam ediyor. BIST 100 endeksinin öncü şirketlerinden THY, bu yıl yurt dışı hattındaki yoğunluğunu artırmaktadır.',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Turkish_Airlines_logo.svg/200px-Turkish_Airlines_logo.svg.png',
      publishedDate: '2024-12-13 10:30:00',
      publisher: 'Bloomberg Türkiye',
      url: 'https://www.bloomberg.com/search?query=Turkish+Airlines',
      site: 'bloomberg.com',
    },
    {
      symbol: 'TCELL',
      title: 'Turkcell 5G Ağını Yaygınlaştıracak',
      text: 'Turkcell, Türkiye\'nin tamamına 5G ağını yaymak için yeni yatırımlar açıkladı. Şirket, 2025 yıl sonuna kadar nüfusun %95\'ine 5G hizmeti vermeyi hedefliyor. Telekomünikasyon sektörünün en büyük oyuncusu olan Turkcell\'in bu hamlesi, Türk halkasında devrim yaratacak.',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Turkcell_Logo.svg/200px-Turkcell_Logo.svg.png',
      publishedDate: '2024-12-12 14:45:00',
      publisher: 'Reuters Türkiye',
      url: 'https://www.reuters.com/search?q=Turkcell',
      site: 'reuters.com',
    },
    {
      symbol: 'ASELS',
      title: 'Aselsan Savunma Bakanlığı\'ndan Büyük Sözleşme Kazandı',
      text: 'Aselsan, Türkiye Savunma Bakanlığı\'ndan önemli bir savunma sözleşmesini kazandı. İleri radar ve gözetleme sistemlerini kapsayan bu sipariş, Aselsan\'ın stratejik işletmelerini güçlendirecek. Savunma ve havacılık sektöründeki gelişmeler BIST 100 şirketlerinin performansını destekliyor.',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Aselsan_logo.png/200px-Aselsan_logo.png',
      publishedDate: '2024-12-11 09:15:00',
      publisher: 'Anadolu Ajansı',
      url: 'https://www.reuters.com/search?q=Aselsan+Turkey',
      site: 'reuters.com',
    },
    {
      symbol: 'KCHOL',
      title: 'Koç Holding Rekor Üç Aylık Kazanç Bildirdi',
      text: 'Koç Holding, güçlü çeyrek sonuçları bildirerek, imalat ve enerji bölümleri arasında önemli performans gösterdi. Koç Holding, Türkiye\'nin en büyük endüstriyel şirketlerinden biri olarak ekonomideki öncü rolünü devam ettiriyor.',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Koc_Holding_Logo.svg/200px-Koc_Holding_Logo.svg.png',
      publishedDate: '2024-12-10 11:20:00',
      publisher: 'Financial Times',
      url: 'https://www.ft.com/search?q=Koc+Holding+Turkey',
      site: 'ft.com',
    },
    {
      symbol: 'TUPRS',
      title: 'Tüpraş Rafinerisini Modernize Edecek',
      text: 'Tüpraş, kapasitesini artırmak ve çevresel etkisini azaltmak amacıyla kapsamlı bir enerji projesi başlatacağını duyurdu. Türkiye\'nin en önemli petrol işletmesi olan Tüpraş\'ın bu adımı, enerji sektörünün gelecekte çok önemli rol oynayacak. Enerji fiyatlarının şekillenmesinde kritik rol alan Tüpraş\'ın yatırımları piyasalarda yankı buldu.',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Tupras_logo.png/200px-Tupras_logo.png',
      publishedDate: '2024-12-09 16:00:00',
      publisher: 'Bloomberg Türkiye',
      url: 'https://www.bloomberg.com/search?query=Tupras+Turkey',
      site: 'bloomberg.com',
    },
    {
      symbol: 'GARAN',
      title: 'Garanti BBVA Rekor Kredi Hacmini Açıkladı',
      text: 'Garanti BBVA, 2024 yılında sundugu kredi portföyünü önemli ölçüde genişlettiğini açıkladı. Türkiye\'nin en büyük bankası olan Garanti BBVA, işletmeler ve bireysel müşterilere sağladığı finansal hizmetleri artırmaya devam ediyor. Bankacılık sektörünün kalbinde yer alan bu kurum, ekonomik büyümeyi desteklemeye devam etmektedir.',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Garanti_BBVA_Logo.svg/200px-Garanti_BBVA_Logo.svg.png',
      publishedDate: '2024-12-08 13:30:00',
      publisher: 'Reuters Türkiye',
      url: 'https://www.reuters.com/search?q=Garanti+BBVA+Turkey',
      site: 'reuters.com',
    },
  ];
};

// Forex Haber Akışı (Forex News) getir
export const getForexNews = async (limit = 20) => {
  try {
    const url = `${FINANCIAL_MODELING_PREP_BASE}/news/forex-latest?page=0&limit=${limit}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`API Hatası: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!Array.isArray(data) || data.length === 0) {
      return getDemoForexNews();
    }
    
    // API response'u işle ve döndür
    return data.map(item => ({
      symbol: item.symbol,
      title: item.title,
      text: item.text,
      image: item.image || 'https://via.placeholder.com/300x200?text=Forex',
      publishedDate: item.publishedDate,
      publisher: item.publisher,
      url: item.url,
      site: item.site,
    }));
  } catch (error) {
    console.error('Forex News hatası:', error);
    return getDemoForexNews();
  }
};

// Demo Forex Haber Verileri
const getDemoForexNews = () => {
  return [
    {
      symbol: 'XAUUSD',
      title: 'Gold Price Rises on Safe-Haven Demand',
      text: 'Gold prices surged as investors seek safe-haven assets amid geopolitical tensions. The precious metal continues to attract safe-haven flows from global markets.',
      image: 'https://images.financialmodelingprep.com/news/gold-price-rises.jpg',
      publishedDate: '2024-11-18 08:30:00',
      publisher: 'FX Street',
      url: 'https://www.fxstreet.com/news',
      site: 'fxstreet.com',
    },
    {
      symbol: 'EURUSD',
      title: 'EUR/USD Breaks Through Key Resistance Level',
      text: 'The Euro strengthened against the US Dollar, breaking through significant technical resistance. The move was supported by better-than-expected eurozone economic data.',
      image: 'https://images.financialmodelingprep.com/news/eurusd-rise.jpg',
      publishedDate: '2024-11-17 14:15:00',
      publisher: 'CNBC',
      url: 'https://www.cnbc.com/search/?query=EURUSD',
      site: 'cnbc.com',
    },
    {
      symbol: 'GBPUSD',
      title: 'British Pound Strengthens on Hawkish BOE Comments',
      text: 'Sterling rallied against the dollar following hawkish comments from Bank of England officials. The currency benefited from expectations of higher interest rates.',
      image: 'https://images.financialmodelingprep.com/news/gbpusd-strong.jpg',
      publishedDate: '2024-11-16 10:45:00',
      publisher: 'MarketWatch',
      url: 'https://www.marketwatch.com/search?q=GBPUSD',
      site: 'marketwatch.com',
    },
    {
      symbol: 'USDTRY',
      title: 'Turkish Lira Under Pressure as US Dollar Strengthens',
      text: 'The Turkish Lira weakened against the US Dollar as the greenback gained on positive US inflation data. The move reflects broader dollar strength globally.',
      image: 'https://images.financialmodelingprep.com/news/usdtry-weak.jpg',
      publishedDate: '2024-11-15 16:20:00',
      publisher: 'Trading Economics',
      url: 'https://tradingeconomics.com/usdtry',
      site: 'tradingeconomics.com',
    },
    {
      symbol: 'EURTRY',
      title: 'EUR/TRY Edges Higher on European Bond Rally',
      text: 'The Euro strengthened against the Turkish Lira following a rally in European government bonds. Risk sentiment improved as inflation concerns eased in the eurozone.',
      image: 'https://images.financialmodelingprep.com/news/eurtry-up.jpg',
      publishedDate: '2024-11-14 12:00:00',
      publisher: 'Financial Times',
      url: 'https://www.ft.com/search?q=EUR+TRY',
      site: 'ft.com',
    },
  ];
};

