// Saved bills, kept in this browser's localStorage (newest first)
(function (app) {
  const KEY = 'brewHearthBills';

  function getBills() {
    try {
      const bills = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(bills) ? bills : [];
    } catch (error) {
      return [];
    }
  }

  // Returns false if the browser blocks or has run out of storage
  function write(bills) {
    try {
      localStorage.setItem(KEY, JSON.stringify(bills));
      return true;
    } catch (error) {
      return false;
    }
  }

  app.storage = {
    getBills,
    saveBill: (bill) => write([bill, ...getBills()]),
    deleteBill: (id) => write(getBills().filter((bill) => bill.id !== id)),
    clearBills: () => write([]),
  };
})(window.CafeApp);
