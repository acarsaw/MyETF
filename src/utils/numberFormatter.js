// Sayı formatlama yardımcı fonksiyonları

// Sayıyı binlik ayırıcılarla formatla (1.000.000)
export const formatNumberWithSeparator = (value) => {
  if (!value && value !== 0) return '';
  const numStr = value.toString().replace(/[^\d.,]/g, '');
  const parts = numStr.split(/[.,]/);
  const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return parts.length > 1 ? `${integerPart},${parts[1]}` : integerPart;
};

// Formatlanmış sayıyı parse et (1.000.000 -> 1000000)
export const parseFormattedNumber = (formattedValue) => {
  if (!formattedValue) return '';
  return formattedValue.toString().replace(/\./g, '').replace(',', '.');
};

// Input değerini formatla ve parse et
export const handleNumberInput = (value, setValue) => {
  // Sadece sayı, nokta ve virgül kabul et
  const cleaned = value.replace(/[^\d.,]/g, '');
  
  // Parse et
  const parsed = parseFormattedNumber(cleaned);
  
  // Eğer geçerli bir sayıysa formatla
  if (parsed === '' || parsed === '.') {
    setValue(cleaned);
    return;
  }
  
  const numValue = parseFloat(parsed);
  if (!isNaN(numValue)) {
    // Formatla ve set et
    const formatted = formatNumberWithSeparator(parsed);
    setValue(formatted);
  } else {
    setValue(cleaned);
  }
};

