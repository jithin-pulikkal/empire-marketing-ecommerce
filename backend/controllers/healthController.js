const databaseStatus = require('../models/databaseStatus');

async function health(req, res) {
  res.set('Cache-Control', 'no-store');
  try {
    const status = await databaseStatus();
    res.status(status.ready ? 200 : 503).json({
      ...status,
      ...(!status.ready && {message: 'Database connected, but required ERP catalog tables are unavailable.'})
    });
  } catch {
    res.status(503).json({ready: false, databaseConnected: false, erpConnected: false, message: 'Database connection unavailable.'});
  }
}

module.exports = health;
