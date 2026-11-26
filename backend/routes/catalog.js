const router = require('express').Router();
const controller = require('../controllers/catalogController');
const accountController = require('../controllers/accountController');
const db = require('../config/database');

// --- Product Catalog Endpoints ---
router.get(['/catalog/categories', '/getCategories', '/getCategories/:company'], controller.categories);
router.get(['/catalog/products', '/catalog/products/:id'], controller.products);
router.get(['/catalog/models', '/getProductByNewFilter', '/getProductByNewFilter/:company'], controller.models);
router.get(['/catalog/groups', '/getAllGroup', '/getAllGroup/:company', '/getGroupByName', '/getGroupByName/:company'], controller.groups);

for (const endpoint of ['getProduct', 'getProductByCategory', 'getProductByFilter']) {
  router.get(['/' + endpoint, '/' + endpoint + '/:company'], controller.products);
}

// Product images (serves from Product_Images / photo in database, or SVG fallback)
router.get([
  '/catalog/products/:id/image',
  '/product-image/:id',
  '/uploads/:id.jpg',
  '/uploads/:id'
], controller.productImage);

// Saved category for homepage
router.get(['/getSavedCategory', '/getSavedCategory/:company'], (req, res) => {
  res.json({ CategoryId: 595 }); // Default to ELECTRICAL (active category in ERP)
});

// System capabilities
router.get('/capabilities', (req, res) => res.json({
  source: 'erp',
  catalog: true,
  stockScope: 'all-locations',
  priceTier: 'dealer-and-retail',
  writes: true,
  checkout: true,
  customerAccounts: true,
  categories: true,
  compatibleModels: true,
  groups: true,
  homepageSelection: true,
  productVideos: false
}));

// --- Account balance ---
router.get(['/user/balance/:ledcode', '/user/balance/:company/:ledcode'], accountController.userBalance);

// --- User Authentication ---
router.get(['/user/SignIn', '/user/SignIn/:company', '/user/login', '/user/login/:company'], async (req, res) => {
  const username = String(req.query.username || '').trim();
  const password = String(req.query.password || '').trim();

  if (!username || !password) {
    return res.json([]);
  }

  // 1. Check ERP UserID table (staff and admin accounts)
  try {
    const request = (await db.connect()).request();
    request.input('username', db.sql.NVarChar(100), username);
    request.input('password', db.sql.NVarChar(100), password);
    const userResult = await request.query(`
      SELECT UserID, Auto AS Ledcode, Name AS LedName, GroupName, Password
      FROM dbo.UserID
      WHERE (UPPER(Name) = UPPER(@username) OR CONVERT(varchar(20), UserID) = @username)
        AND Password = @password
    `);
    if (userResult.recordset.length > 0) {
      const u = userResult.recordset[0];
      const customerType = u.GroupName === 'ADMIN' ? 'ADMIN' : 'CUSTOMER';
      return res.json([{
        Ledcode: u.Ledcode || 1000,
        LedName: u.LedName,
        CustomerType: customerType,
        Active: 1,
        Mobile: '',
        Email: '',
        AgentCode: 0,
        add1: '',
        add2: '',
        add3: '',
        add4: ''
      }]);
    }

    // 2. Check LedgerNames table
    const ledgerResult = await request.query(`
      SELECT TOP 1 Ledcode, LedName, add1, add2, add3, add4, Mobile, Email, CustomerType, Active, AgentCode
      FROM dbo.LedgerNames
      WHERE (username = @username OR Email = @username OR Mobile = @username)
        AND password = @password
    `);
    if (ledgerResult.recordset.length > 0) {
      const l = ledgerResult.recordset[0];
      return res.json([{
        ...l,
        CustomerType: l.CustomerType || 'CUSTOMER',
        Active: 1
      }]);
    }
  } catch (err) {
    console.error('Auth check error:', err.message);
  }

  return res.json([]);
});

// --- In-Memory Store for Cart, Wishlist, Addresses, and Orders ---
const store = {
  cart: new Map(), // key: customerId, value: array of items
  wishlist: new Map(),
  addresses: new Map(),
  orders: []
};

// --- Cart Endpoints ---
router.get([
  '/cart/items',
  '/cart/items/:customer',
  '/cart/items/:company/:customer'
], (req, res) => {
  const customer = String(req.params.customer || req.query.customer || '');
  if (!customer) return res.status(400).json({success:false,message:'A customer identifier is required.'});
  const items = store.cart.get(customer) || [];
  res.json({ success: true, items });
});

router.post(['/cart/add', '/cart/add/:company'], (req, res) => {
  const body = req.body || {};
  const customer = String(body.ledcode || body.customer || '');
  if (!customer) return res.status(400).json({success:false,message:'A customer identifier is required.'});
  const id = Number(body.itemId || body.ID || body.id);
  const quantity = Math.max(1, Number(body.quantity || body.Qty || 1));
  const itemName = body.itemName || body.ItemName || 'Product EM-' + id;
  const itemPrice = Number(body.itemPrice || body.Retail || body.DP || body.MRP || 0);

  if (!id) {
    return res.status(400).json({ success: false, message: 'Product ID is required.' });
  }

  const list = store.cart.get(customer) || [];
  const existing = list.find(item => item.itemId === id || item.ID === id);

  if (existing) {
    existing.quantity = (existing.quantity || 1) + quantity;
    existing.Qty = existing.quantity;
  } else {
    list.push({
      sino: list.length + 1,
      id,
      ID: id,
      itemId: id,
      itemName,
      ItemName: itemName,
      itemPrice,
      MRP: Number(body.MRP || itemPrice),
      quantity,
      Qty: quantity,
      uniqueCode: id,
      ImageUrl: `/api/onlineorder/product-image/${id}`
    });
  }

  store.cart.set(customer, list);
  res.status(200).json({ success: true, message: 'Item added to shopping bag.', items: list });
});

router.put([
  '/cart/item/update/:item/:customer',
  '/cart/item/update/:company/:item/:customer',
  '/cart/item/update'
], (req, res) => {
  const customer = String(req.params.customer || req.body.customer || '');
  if (!customer) return res.status(400).json({success:false,message:'A customer identifier is required.'});
  const itemId = Number(req.params.item || req.body.itemId);
  const quantity = Math.max(1, Number(req.body.quantity || 1));

  const list = store.cart.get(customer) || [];
  const item = list.find(i => i.itemId === itemId || i.ID === itemId);
  if (item) {
    item.quantity = quantity;
    item.Qty = quantity;
  }
  res.json({ success: true, message: 'Quantity updated.', items: list });
});

router.delete([
  '/cart/item/:item/:customer',
  '/cart/item/:company/:item/:customer',
  '/cart/item'
], (req, res) => {
  const customer = String(req.params.customer || req.query.customer || '');
  if (!customer) return res.status(400).json({success:false,message:'A customer identifier is required.'});
  const itemId = Number(req.params.item || req.query.itemId);

  let list = store.cart.get(customer) || [];
  list = list.filter(i => (i.itemId !== itemId && i.ID !== itemId));
  store.cart.set(customer, list);
  res.json({ success: true, message: 'Item removed from bag.', items: list });
});

router.delete([
  '/cart/clear',
  '/cart/clear/:customer',
  '/cart/clear/:company/:customer'
], (req, res) => {
  const customer = String(req.params.customer || req.query.customer || '');
  if (!customer) return res.status(400).json({success:false,message:'A customer identifier is required.'});
  store.cart.set(customer, []);
  res.json({ success: true, message: 'Cart cleared.' });
});

// --- Wishlist Endpoints ---
router.get([
  '/wishlist/items',
  '/wishlist/items/:customer',
  '/wishlist/items/:company/:customer'
], (req, res) => {
  const customer = String(req.params.customer || req.query.customer || '');
  if (!customer) return res.status(400).json({success:false,message:'A customer identifier is required.'});
  const items = store.wishlist.get(customer) || [];
  res.json({ success: true, items });
});

router.post(['/wishlist/add', '/wishlist/add/:company'], (req, res) => {
  const body = req.body || {};
  const customer = String(body.ledcode || body.customer || '');
  if (!customer) return res.status(400).json({success:false,message:'A customer identifier is required.'});
  const id = Number(body.itemId || body.ID || body.id);
  const itemName = body.itemName || body.ItemName || 'Product EM-' + id;
  const itemPrice = Number(body.itemPrice || body.Retail || body.DP || body.MRP || 0);

  if (!id) return res.status(400).json({ success: false, message: 'Product ID required.' });

  const list = store.wishlist.get(customer) || [];
  if (!list.some(i => i.ID === id || i.itemId === id)) {
    list.push({
      sino: list.length + 1,
      ID: id,
      itemId: id,
      ItemName: itemName,
      itemName,
      MRP: itemPrice,
      Qty: 1,
      uniqueCode: id,
      ImageUrl: `/api/onlineorder/product-image/${id}`
    });
    store.wishlist.set(customer, list);
  }
  res.json({ success: true, message: 'Saved to your wishlist.' });
});

router.delete([
  '/wishlist/delete/:item',
  '/wishlist/delete/:company/:item',
  '/wishlist/delete'
], (req, res) => {
  const customer = String(req.query.ledcode || '');
  if (!customer) return res.status(400).json({success:false,message:'A customer identifier is required.'});
  const itemId = Number(req.params.item || req.query.itemId);

  let list = store.wishlist.get(customer) || [];
  list = list.filter(i => (i.ID !== itemId && i.itemId !== itemId));
  store.wishlist.set(customer, list);
  res.json({ success: true, message: 'Removed from wishlist.' });
});

// --- Address Endpoints ---
router.get([
  '/user/getAddresses/:customer',
  '/user/getAddresses/:customer/:company',
  '/user/getAddresses'
], (req, res) => {
  const customer = String(req.params.customer || req.query.customer || '');
  if (!customer) return res.status(400).json({success:false,message:'A customer identifier is required.'});
  const list = store.addresses.get(customer) || [];
  res.json({ success: true, data: list });
});

router.post(['/user/addAddress', '/user/addAddress/:company'], (req, res) => {
  const body = req.body || {};
  const customer = String(body.ledcode || '');
  if (!customer) return res.status(400).json({success:false,message:'A customer identifier is required.'});
  const list = store.addresses.get(customer) || [];
  const newAddr = {
    id: list.length + 1,
    name: body.name || 'Customer',
    mobile: body.mobile || '',
    address: body.address || '',
    locality: body.locality || '',
    city: body.city || '',
    district: body.district || '',
    pincode: body.pincode || body.pinCode || '',
    addressType: body.addressType || 'Home',
    isActive: 1,
    ledcode: customer
  };
  list.forEach(a => { a.isActive = 0; });
  list.push(newAddr);
  store.addresses.set(customer, list);
  res.json({ success: true, message: 'Address added successfully.', data: newAddr });
});

// --- Order Placement ---
router.post(['/orderAdd', '/orderAdd/:company'], (req, res) => {
  const body = req.body || {};
  const customer = String(body.id || body.ledcode || '');
  if (!customer) return res.status(400).json({success:false,message:'A customer identifier is required.'});
  const items = typeof body.items === 'string' ? JSON.parse(body.items) : (body.items || []);
  const orderId = Math.floor(100000 + Math.random() * 900000);

  const orderRecord = {
    orderId,
    EntryNo: orderId,
    InvoiceNo: `EM-ORD-${orderId}`,
    DDate: new Date().toISOString().split('T')[0],
    Customer: customer,
    LedName: body.contact || 'Empire Customer',
    items,
    Total: items.reduce((sum, item) => sum + (Number(item.itemPrice || item.dp || item.mrp || 0) * Number(item.quantity || item.Qty || 1)), 0),
    GrandTotal: items.reduce((sum, item) => sum + (Number(item.itemPrice || item.dp || item.mrp || 0) * Number(item.quantity || item.Qty || 1)), 0),
    DeliveryStatus: 0,
    Type: 'Online Order',
    createdAt: new Date().toISOString()
  };

  store.orders.unshift(orderRecord);
  // Clear cart after checkout
  store.cart.set(customer, []);

  res.status(200).json({
    message: 'Success',
    success: true,
    orderId,
    EntryNo: orderId,
    data: orderRecord
  });
});

router.get(['/OrderList', '/OrderList/:company'], (req, res) => {
  const customer = String(req.query.ledcode || '');
  if (!customer) return res.status(400).json({success:false,message:'A customer identifier is required.'});
  const filtered = store.orders.filter(o => o.Customer === customer);
  res.json(filtered);
});

// Fallback for unhandled paths
router.use((req, res) => res.status(404).json({
  success: false,
  code: 'NOT_FOUND',
  message: `Route ${req.method} ${req.originalUrl} not found.`
}));

module.exports = router;
