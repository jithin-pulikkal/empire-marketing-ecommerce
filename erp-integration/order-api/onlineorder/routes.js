const express = require('express');

function eRoutes() {
    const router = express.Router();
    Stock = require('./stock')(router);
    Sale = require('./sale')(router);
    Ledger = require('./ledger')(router);
    dashboard = require('./dashboard')(router);

    return router;
}

module.exports = eRoutes;