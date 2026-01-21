// utils/cardUtils.js

exports.generateCardNumber = () => {
  return '4' + Math.floor(100000000000000 + Math.random() * 900000000000000); // VISA-style
};

exports.generateCVV = () => {
  return Math.floor(100 + Math.random() * 900).toString(); // 3-digit
};

exports.generateExpiryDate = () => {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 5);
  return date.toISOString().split("T")[0]; // YYYY-MM-DD
};

