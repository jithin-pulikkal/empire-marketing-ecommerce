const catalog = require('../models/catalog');

function generateSvgPlaceholder(id) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
    <rect width="100%" height="100%" fill="#f1f5f9"/>
    <g transform="translate(90, 75)" stroke="#0d9488" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" transform="scale(5)"/>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" transform="scale(5)"/>
      <line x1="12" y1="22.08" x2="12" y2="12" transform="scale(5)"/>
    </g>
    <text x="150" y="240" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600" fill="#0f766e" text-anchor="middle">Empire Marketing</text>
    <text x="150" y="260" font-family="system-ui, -apple-system, sans-serif" font-size="12" fill="#64748b" text-anchor="middle">EM-${id}</text>
  </svg>`;
}

exports.categories = async (req, res, next) => {
  try { res.set('Cache-Control', 'no-store').json(await catalog.categories()); }
  catch (error) { next(error); }
};

exports.products = async (req, res, next) => {
  const categoryValue = req.query.categoryId ?? req.query.Id;
  const categoryId = categoryValue === undefined || categoryValue === '' ? null : Number(categoryValue);
  const productValue = req.params.id ?? req.query.productId;
  const id = productValue === undefined || productValue === '' ? null : Number(productValue);
  const filter = req.query.filter === undefined ? '' : req.query.filter;
  const inStockOnly = req.query.inStockOnly === 'true' || req.query.inStock === 'true';

  if (typeof filter !== 'string' || filter.length > 200 ||
      [categoryId, id].some(value => value !== null && (!Number.isSafeInteger(value) || value < 1 || value > 2147483647))) {
    return res.status(400).json({message: 'Enter a valid product/category ID and a search of up to 200 characters.'});
  }
  try { res.set('Cache-Control', 'no-store').json(await catalog.products({filter, categoryId, id, inStockOnly})); }
  catch (error) { next(error); }
};

exports.productImage = async (req, res, next) => {
  const rawId = req.params.id;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).send('Invalid product ID');
  }

  try {
    const result = await catalog.productImage(id);
    if (result && result.buffer && result.buffer.length > 0) {
      const buf = result.buffer;
      const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47;
      const isGif = buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46;
      const contentType = isPng ? 'image/png' : isGif ? 'image/gif' : 'image/jpeg';
      return res.set({
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800'
      }).send(buf);
    }

    // Friendly SVG placeholder if no binary image is in the database
    return res.set({
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=86400'
    }).send(generateSvgPlaceholder(id));
  } catch (error) {
    next(error);
  }
};

for (const [method, key] of [['models', 'filter'], ['groups', 'name']]) {
  exports[method] = async (req, res, next) => {
    const value = req.query[key] === undefined ? '' : req.query[key];
    if (typeof value !== 'string' || value.length > 200) return res.status(400).json({message: 'Search must be a string of up to 200 characters.'});
    try { res.set('Cache-Control', 'no-store').json(await catalog[method](value)); }
    catch (error) { next(error); }
  };
}
