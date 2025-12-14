import React, { useState, useEffect, useRef } from 'react';
import { searchStocks, getStockQuote } from '../services/stockApi';
import './StockAutocomplete.css';

const StockAutocomplete = ({ value, onChange, onSelect, type = 'stock' }) => {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);
  const debounceTimer = useRef(null);

  useEffect(() => {
    setQuery(value || '');
  }, [value]);

  useEffect(() => {
    if (type !== 'stock') {
      setSuggestions([]);
      return;
    }

    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    
    // Debounce: Kullanıcı yazmayı bıraktıktan 300ms sonra arama yap
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(async () => {
      try {
        const results = await searchStocks(query);
        setSuggestions(results);
        setShowSuggestions(true);
        setSelectedIndex(-1);
      } catch (error) {
        console.error('Arama hatası:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [query, type]);

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setQuery(newValue);
    onChange(newValue);
    setShowSuggestions(true);
  };

  const handleSelect = async (stock) => {
    setQuery(`${stock.name} (${stock.symbol})`);
    setShowSuggestions(false);
    setSuggestions([]);
    
    // Anlık fiyat bilgisini al
    try {
      const quote = await getStockQuote(stock.symbol);
      if (onSelect) {
        onSelect({
          ...stock,
          currentPrice: parseFloat(quote.price) || 0,
          priceChange: parseFloat(quote.change) || 0,
          priceChangePercent: parseFloat(quote.changePercent) || 0,
        });
      }
    } catch (error) {
      console.error('Fiyat bilgisi alınamadı:', error);
      if (onSelect) {
        onSelect(stock);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSelect(suggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        break;
      default:
        break;
    }
  };

  const handleBlur = () => {
    // Kısa bir gecikme ile blur işlemini yap ki click event'i çalışabilsin
    setTimeout(() => {
      setShowSuggestions(false);
    }, 200);
  };

  const handleFocus = () => {
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  return (
    <div className="stock-autocomplete">
      <div className="autocomplete-input-wrapper">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          onFocus={handleFocus}
          placeholder={type === 'stock' ? 'Hisse adı veya sembolü yazın (örn: ASELS, ASELSAN)' : 'Varlık adı'}
          className="autocomplete-input"
        />
        {isLoading && (
          <div className="autocomplete-loader">
            <div className="spinner"></div>
          </div>
        )}
      </div>
      
      {showSuggestions && suggestions.length > 0 && (
        <div className="autocomplete-suggestions" ref={suggestionsRef}>
          {suggestions.map((stock, index) => (
            <div
              key={`${stock.symbol}-${index}`}
              className={`suggestion-item ${index === selectedIndex ? 'selected' : ''}`}
              onClick={() => handleSelect(stock)}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              <div className="suggestion-logo">
                {stock.logo ? (
                  <img 
                    src={stock.logo} 
                    alt={stock.name}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="suggestion-logo-placeholder">
                    {stock.symbol.charAt(0)}
                  </div>
                )}
              </div>
              <div className="suggestion-info">
                <div className="suggestion-name">{stock.name}</div>
                <div className="suggestion-symbol">{stock.symbol}</div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {showSuggestions && query.length >= 2 && suggestions.length === 0 && !isLoading && (
        <div className="autocomplete-suggestions">
          <div className="suggestion-item no-results">
            Sonuç bulunamadı
          </div>
        </div>
      )}
    </div>
  );
};

export default StockAutocomplete;

