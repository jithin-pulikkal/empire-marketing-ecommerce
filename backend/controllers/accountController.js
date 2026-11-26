const db = require('../config/database');

exports.userBalance = async (req, res) => {
  const ledcode = Number(req.params.ledcode) || 0;
  if (!ledcode) {
    return res.json({ success: true, balance: '0.00 Dr' });
  }

  try {
    const request = (await db.connect()).request();
    request.input('statementType', db.sql.VarChar(50), 'ledgerbalance');
    request.input('ledcode', db.sql.Int, ledcode);
    const result = await request.execute('dbo.Sp_LedgerRegistration');
    const balance = result.recordset[0]?.balance || '0.00 Dr';
    res.json({ success: true, balance });
  } catch (err) {
    console.error('userBalance error:', err.message);
    res.json({ success: true, balance: '0.00 Dr' });
  }
};
