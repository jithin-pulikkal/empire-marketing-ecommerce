const db = require('../config/database');

// Metadata only: never initialize or migrate the ERP database.
async function databaseStatus() {
  const result = await (await db.connect()).request().query(`
    SELECT DB_NAME() AS databaseName,
      OBJECT_ID(N'dbo.Product_Registration', N'U') AS products,
      OBJECT_ID(N'dbo.Other_Registrations', N'U') AS categories,
      OBJECT_ID(N'dbo.Stock', N'U') AS stock
  `);
  const row = result.recordset[0];
  return {
    mode: 'erp-read-only', databaseConnected: true,
    erpConnected: Boolean(row.products && row.categories && row.stock),
    database: row.databaseName, schema: 'dbo',
    ready: Boolean(row.products && row.categories && row.stock),
    capabilities: {catalog: true, writes: false, checkout: false}
  };
}

module.exports = databaseStatus;
