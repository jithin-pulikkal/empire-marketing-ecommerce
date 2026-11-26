const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const catalog = require('../models/catalog');

test('ERP catalog validates filters, provides products, categories, models and auth', async () => {
  const original = catalog.products;
  const originalModels = catalog.models, originalGroups = catalog.groups;
  catalog.models = async filter => [{model: filter || 'Verified model'}];
  catalog.groups = async name => [{Id: 1, Name: name || 'Group', gId: 1}];
  let calls = [];
  catalog.products = async options => {calls.push(options); return [{ID: 7, MRP: 120, Retail: 100, Qty: 5}];};
  const app = express();
  app.use(express.json());
  app.use('/api', require('../routes/catalog'));
  app.use((req, res) => res.status(500).json({unexpectedFallthrough: true}));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  try {
    const response = await fetch(base + '/getProductByFilter/legacy?filter=' + encodeURIComponent("x'; DROP TABLE Stock;--"));
    assert.equal(response.status, 200);
    assert.equal(calls[0].filter, "x'; DROP TABLE Stock;--");
    assert.match(fs.readFileSync(path.join(__dirname, '../models/catalog.js'), 'utf8'), /input\('filter'/);
    for (const query of ['Id=-1', 'Id=abc', 'Id=2147483648', 'productId=0', 'filter=' + 'a'.repeat(201)]) {
      assert.equal((await fetch(base + '/getProduct/legacy?' + query)).status, 400);
    }
    assert.equal(calls.length, 1);
    
    for (const route of ['/dashboard', '/dashboard/SummaryList']) {
      assert.equal((await fetch(base + route)).status, 404);
    }
    assert.equal((await fetch(base + '/OrderList')).status, 400);
    // Missing credentials must never select a sample account.
    const signInRes = await fetch(base + "/user/SignIn");
    assert.equal(signInRes.status, 200);
    assert.deepEqual(await signInRes.json(), []);

    await fetch(base + '/getProduct/legacy?productId=7');
    assert.equal(calls[1].id, 7);
    const canonical = await fetch(base + '/catalog/products/7?categoryId=614');
    assert.equal(canonical.status, 200);
    assert.equal(calls[2].id, 7);
    assert.equal(calls[2].categoryId, 614);
    assert.deepEqual(await (await fetch(base + '/catalog/models?filter=test')).json(), [{model: 'test'}]);
    assert.deepEqual(await (await fetch(base + '/catalog/groups?name=Electrical')).json(), [{Id: 1, Name: 'Electrical', gId: 1}]);
    assert.equal((await fetch(base + '/catalog/models?filter[x]=bad')).status, 400);
    assert.equal((await fetch(base + '/catalog/groups?name=' + 'a'.repeat(201))).status, 400);
  } finally {
    catalog.products = original;
    catalog.models = originalModels;
    catalog.groups = originalGroups;
    await new Promise(resolve => server.close(resolve));
  }
});

test('retail price is independent of customer type and MRP is crossed out only for a discount', async () => {
  const source = fs.readFileSync(path.join(__dirname, '../../frontend/src/utils/pricing.js'), 'utf8');
  const {sellingPrice, discountedMrp} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
  assert.equal(sellingPrice({Retail: 100, MRP: 150, DP: 50}), 100);
  assert.equal(discountedMrp({Retail: 100, MRP: 150}), 150);
  assert.equal(discountedMrp({Retail: 100, MRP: 100}), null);
  assert.equal(discountedMrp({Retail: 100, MRP: 90}), null);
  assert.equal(sellingPrice({MRP: 150}), null);
  assert.equal(sellingPrice({Retail: 0, DP: 42, RealPrate: 35}), null);
  assert.equal(sellingPrice({SellingPrice: 42, Retail: 100}), 100);
  assert.equal(sellingPrice({Retail: 'invalid'}), null);
  assert.equal(sellingPrice({Retail: -1}), null);
});
