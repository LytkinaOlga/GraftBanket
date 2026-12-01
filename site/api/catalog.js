const { ITEMS } = require('../js/data.js');

const hiddenCategories = new Set(['profiteroles', 'sandwiches', 'burgers', 'quiches', 'cheesecakes']);
const catalog = Object.fromEntries(ITEMS.filter(item => item.type === 'ready-box' || item.type === 'set' || (item.type === 'snack' && !hiddenCategories.has(item.category))).map(item => [item.id, item]));

function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ items: Object.values(catalog).filter(item => item.available !== false) });
}

module.exports = handler;
module.exports.catalog = catalog;
