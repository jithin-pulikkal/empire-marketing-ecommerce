const express = require('express');

function eRoutes() {
    const router = express.Router();
    var Company = require('./repository/company/company.routes')(router);
    var CompanyUser = require('./repository/companyUser/companyUser.routes')(router);
    var CompanySettings = require('./repository/shop/companySettings')(router);
    var Dashboard = require('./repository/shop/dashboard')(router);
    var Category = require('./repository/shop/category/category')(router);
    var Product = require('./repository/shop/product/product.routes')(router);
    var Ledger = require('./repository/shop/ledger/ledger.routes')(router);
    var Sale = require('./repository/shop/sale/sale.routes')(router);
    var Stock = require('./repository/shop/stock/stock')(router);
    var Update = require('./repository/shop/update_db.routes')(router);
    var AccountsReport = require('./repository/shop/accounts_report/account_report')(router);
    var InventoryReport = require('./repository/shop/inventory_report/inventory_report')(router);
    var OtherRegistration = require('./repository/shop/other_registration')(router);
    var Voucher = require('./repository/shop/voucher')(router);
    var SalesList = require('./repository/shop/sale/sales_list')(router);
    var StockReport = require('./repository/shop/stock/stock_report')(router);
    var Purchase = require('./repository/shop/purchase/purchase')(router);
    var PurchaseReport = require('./repository/shop/purchase/purchase_report')(router);
    var Sales = require('./repository/shop/sale/sales')(router);
    var Damage = require('./repository/shop/damage')(router);
    var ListPage = require('./repository/shop/page/list_page')(router);
    var ProductList = require('./repository/shop/product/product_list')(router);
    var Users = require('./repository/shop/users/user')(router);
    // router.use((request, response, next) => {
    //     console.log('middleware');
    //     next();
    // });
    // <iisnode nodeProcessCommandLine="C:\Program Files (x86)\nodejs\node.exe" />

    return router;
}

module.exports = eRoutes;