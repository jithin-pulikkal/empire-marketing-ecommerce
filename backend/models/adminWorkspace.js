const db = require('../config/database');
const validSale = "ISNULL(s.Toname,'')<>'Deleted' AND ISNULL(s.IsCancel,0)=0";
const validReturn = "ISNULL(s.Toname,'')<>'Deleted'";
const period = 's.DDate>=@from AND s.DDate<DATEADD(day,1,@to)';

async function requestFor(options) {
  const request = (await db.connect()).request();
  request.input('from', db.sql.Date, options.from);
  request.input('to', db.sql.Date, options.to);
  request.input('search', db.sql.NVarChar(200), options.search || '');
  request.input('offset', db.sql.Int, (options.page - 1) * 50);
  return request;
}

async function overview(options) {
  const request = await requestFor(options);
  const result = await request.query(`
    SELECT COUNT(*) AS Invoices,COALESCE(SUM(s.GrandTotal),0) AS Sales,
      COUNT(DISTINCT s.Customer) AS Buyers FROM dbo.Sales_Information s WHERE ${validSale} AND ${period};
    SELECT COUNT(*) AS Returns,COALESCE(SUM(s.GrandTotal),0) AS ReturnAmount
      FROM dbo.SalesReturn_Information s WHERE ${validReturn} AND ${period};
    SELECT COUNT(*) AS Products,SUM(CASE WHEN p.active=1 THEN 1 ELSE 0 END) AS ActiveProducts,
      SUM(CASE WHEN ISNULL(b.Qty,0)<=0 THEN 1 ELSE 0 END) AS OutOfStock,
      SUM(CASE WHEN b.Qty>0 AND b.Qty<=p.reorder THEN 1 ELSE 0 END) AS LowStock,
      SUM(CASE WHEN b.Qty>0 THEN b.Qty ELSE 0 END) AS Stock
    FROM dbo.Product_Registration p LEFT JOIN (SELECT ItemId,SUM(Qty) Qty FROM dbo.Stock GROUP BY ItemId) b ON b.ItemId=p.slno;
    SELECT CONVERT(varchar(10),s.DDate,23) AS Day,SUM(s.GrandTotal) AS Sales
      FROM dbo.Sales_Information s WHERE ${validSale} AND ${period} GROUP BY CONVERT(varchar(10),s.DDate,23) ORDER BY Day;
    SELECT CONVERT(varchar(10),s.DDate,23) AS Day,SUM(s.GrandTotal) AS Returns
      FROM dbo.SalesReturn_Information s WHERE ${validReturn} AND ${period} GROUP BY CONVERT(varchar(10),s.DDate,23) ORDER BY Day;
    SELECT TOP 8 p.itemname AS Product,SUM(d.Qty) AS Quantity,SUM(d.Total) AS Amount
      FROM dbo.Sales_Information s JOIN dbo.Sales_Particulars d ON d.EntryNo=s.EntryNo AND d.Stype=s.Type AND d.FyID=s.FyID
      LEFT JOIN dbo.Product_Registration p ON p.slno=d.ItemID WHERE ${validSale} AND ${period}
      GROUP BY d.ItemID,p.itemname ORDER BY Amount DESC;
    SELECT TOP 8 l.LedName AS Customer,SUM(s.GrandTotal) AS Amount,COUNT(*) AS Invoices
      FROM dbo.Sales_Information s LEFT JOIN dbo.LedgerNames l ON l.Ledcode=s.Customer
      WHERE ${validSale} AND ${period} GROUP BY s.Customer,l.LedName ORDER BY Amount DESC;
    SELECT COUNT(*) AS Orders FROM dbo.CustomOrder WHERE OrderDateTime>=@from AND OrderDateTime<DATEADD(day,1,@to);
    SELECT TOP 8 s.EntryNo,s.InvoiceNo,CONVERT(varchar(10),s.DDate,23) AS Date,l.LedName AS Customer,s.GrandTotal AS Amount,s.DeliveryStatus AS ERPStatus
      FROM dbo.Sales_Information s LEFT JOIN dbo.LedgerNames l ON l.Ledcode=s.Customer
      WHERE ${validSale} AND ${period} ORDER BY s.DDate DESC,s.EntryNo DESC;
  `);
  const r = result.recordsets;
  return {sales: r[0][0], returns: r[1][0], inventory: r[2][0], salesTrend: r[3], returnTrend: r[4], topProducts: r[5], topCustomers: r[6], orders: r[7][0].Orders, recent: r[8]};
}

// SQL identifiers and expressions come exclusively from this fixed registry.
const definitions = {
  products: {sql: `SELECT p.slno AS ID,p.itemname AS Name,p.itemcode AS Code,c.Name AS Category,
    p.Catagory_id AS CategoryID,p.Brand AS BrandCode,p.active AS Active,p.isEcom AS ECommerceFlag,
    COALESCE(NULLIF(price.Mrp,0),NULLIF(p.mrp,0)) AS MRP,COALESCE(NULLIF(price.Retail,0),NULLIF(p.retail,0)) AS Retail,
    price.Mrp AS [Stock.Mrp],price.Retail AS [Stock.Retail],price.WsRate AS [Stock.WsRate],price.SpRetail AS [Stock.SpRetail],price.Branch AS [Stock.Branch],price.Prate AS [Stock.Prate],price.SRate AS [Stock.SRate],price.RealPrate AS [Stock.RealPrate],p.mrp AS [Product.mrp],p.retail AS [Product.retail],p.wsrate AS [Product.wsrate],p.sprate AS [Product.sprate],p.branch AS [Product.branch],p.prRate AS [Product.prRate],p.pr_Prate AS [Product.pr_Prate],p.pr_rprate AS [Product.pr_rprate],
    COALESCE(b.Stock,0) AS Stock,p.reorder AS ReorderLevel
    FROM dbo.Product_Registration p LEFT JOIN dbo.Other_Registrations c ON c.auto=p.Catagory_id AND c.Type='Catagory'
    LEFT JOIN (SELECT ItemId,SUM(Qty) Stock FROM dbo.Stock GROUP BY ItemId) b ON b.ItemId=p.slno
    OUTER APPLY(SELECT TOP 1 Mrp,Retail,WsRate,SpRetail,Branch,Prate,SRate,RealPrate FROM dbo.Stock s WHERE s.ItemId=p.slno ORDER BY CASE WHEN s.Qty>0 THEN 0 ELSE 1 END,s.Uniquecode DESC) price`,search:['ID','Name','Code','Category'],order:'Name,ID'},
  brands: {sql: `SELECT Brand AS ID,COUNT(*) AS Products FROM dbo.Product_Registration WHERE Brand IS NOT NULL AND Brand<>0 GROUP BY Brand`,search:['ID'],order:'ID'},
  colors: {sql: `SELECT Color AS ID,COUNT(DISTINCT ItemId) AS Products,SUM(Qty) AS Stock FROM dbo.Stock WHERE Color IS NOT NULL AND Color<>0 GROUP BY Color`,search:['ID'],order:'ID'},
  customers: {sql: `SELECT l.Ledcode AS ID,l.LedName AS Name,l.Email,l.Mobile AS Phone,l.Active,
    CONVERT(varchar(10),l.EntryDate,23) AS Joined,h.lh_name AS LedgerGroup,
    (SELECT COUNT(*) FROM dbo.Sales_Information s WHERE s.Customer=l.Ledcode AND ${validSale}) AS Invoices
    FROM dbo.LedgerNames l LEFT JOIN dbo.LedgerHeads h ON h.lh_id=l.lh_id
    WHERE h.lh_name LIKE '%CUSTOM%' OR EXISTS(SELECT 1 FROM dbo.Sales_Information s WHERE s.Customer=l.Ledcode AND ${validSale})`, search: ['Name','Email','Phone','ID'], order: 'Name,ID'},
  orders: {sql: `SELECT o.OrderID AS ID,o.OrderNo,CONVERT(varchar(19),o.OrderDateTime,120) AS Date,l.LedName AS Customer,
    (SELECT COUNT(*) FROM dbo.CustomOrderDetails d WHERE d.OrderID=o.OrderID) AS Lines
    FROM dbo.CustomOrder o LEFT JOIN dbo.LedgerNames l ON l.Ledcode=o.CustomerID
    WHERE o.OrderDateTime>=@from AND o.OrderDateTime<DATEADD(day,1,@to)`, search: ['ID','OrderNo','Customer'], order: 'Date DESC,ID DESC'},
  sales: {sql: `SELECT s.EntryNo AS ID,s.InvoiceNo,s.Type,s.FyID,CONVERT(varchar(10),s.DDate,23) AS Date,
    l.LedName AS Customer,s.GrandTotal AS Amount,s.BalanceAmount AS Balance,s.DeliveryStatus AS ERPStatus,s.TrackingID
    FROM dbo.Sales_Information s LEFT JOIN dbo.LedgerNames l ON l.Ledcode=s.Customer WHERE ${validSale} AND ${period}`,search:['ID','InvoiceNo','Customer'],order:'Date DESC,ID DESC,Type,FyID'},
  returns: {sql: `SELECT s.EntryNo AS ID,s.InvoiceNo,s.Type,s.FyID,CONVERT(varchar(10),s.DDate,23) AS Date,
    l.LedName AS Customer,s.GrandTotal AS Amount,s.CreditNoteNo,s.CreditNoteAmount
    FROM dbo.SalesReturn_Information s LEFT JOIN dbo.LedgerNames l ON l.Ledcode=s.Customer WHERE ${validReturn} AND ${period}`,search:['ID','InvoiceNo','Customer'],order:'Date DESC,ID DESC,Type,FyID'},
  units: {sql: `SELECT r.auto AS ID,r.Name,r.Description,r.Active,(SELECT COUNT(*) FROM dbo.Product_Registration p WHERE p.unit_id=r.auto) AS Products FROM dbo.Other_Registrations r WHERE r.Type='Unit'`, search:['ID','Name'],order:'Name,ID'},
  categories: {sql: `SELECT r.auto AS ID,r.Name,r.Description,r.Active,(SELECT COUNT(*) FROM dbo.Product_Registration p WHERE p.Catagory_id=r.auto) AS Products FROM dbo.Other_Registrations r WHERE r.Type='Catagory'`, search:['ID','Name'],order:'Name,ID'},
  offers: {sql: `SELECT o.Auto AS ID,p.itemname AS Product,o.OfferStyle,o.offerType AS ERPType,o.TimeOffer,
    CONVERT(varchar(10),o.SDate,23) AS StartDate,CONVERT(varchar(10),o.EDate,23) AS EndDate,o.OfferRate,o.OfferPer,o.BuyQty,o.GetQty
    FROM dbo.Offer o LEFT JOIN dbo.Product_Registration p ON p.slno=o.ItemID`, search:['ID','Product','OfferStyle'],order:'ID DESC'},
  coupons: {sql: `SELECT CouponID AS ID,CouponNo,CustomerName,CONVERT(varchar(10),IssueDate,23) AS Issued,
    CONVERT(varchar(10),ExpiryDate,23) AS Expiry,CouponStatus FROM dbo.PromotionCoupons`,search:['ID','CouponNo','CustomerName','CouponStatus'],order:'ID DESC'},
  featured: {sql: `SELECT slno AS ID,itemname AS Name,BestSeller,NewArrivals,isEcom AS ECommerceFlag,active AS Active FROM dbo.Product_Registration WHERE BestSeller=1 OR NewArrivals=1`,search:['ID','Name'],order:'Name,ID'}
};

async function list(module, options) {
  const definition = definitions[module];
  if (!definition) return null;
  const request = await requestFor(options);
  const where = definition.search.map(column => `CHARINDEX(@search,CONVERT(nvarchar(400),[${column}]))>0`).join(' OR ');
  const filter = module==='products' ? ({active:' AND Active=1',inactive:' AND ISNULL(Active,0)<>1',out:' AND Stock<=0',low:' AND Stock>0 AND Stock<=ReorderLevel'}[options.status] || '') : module==='customers' ? ({active:' AND Active=1',inactive:' AND ISNULL(Active,0)<>1'}[options.status] || '') : '';
  const summarySelect = module==='products' ? `COUNT(*) AS TotalProducts,SUM(CASE WHEN Active=1 THEN 1 ELSE 0 END) AS ActiveProducts,SUM(CASE WHEN ISNULL(Active,0)<>1 THEN 1 ELSE 0 END) AS InactiveProducts,SUM(CASE WHEN Stock<=0 THEN 1 ELSE 0 END) AS OutOfStock` : module==='customers' ? `COUNT(*) AS CustomerLedgers,SUM(CASE WHEN Active=1 THEN 1 ELSE 0 END) AS ActiveLedgers,SUM(CASE WHEN Invoices>0 THEN 1 ELSE 0 END) AS BuyingLedgers` : ['sales','returns'].includes(module) ? 'COUNT(*) AS Documents,COALESCE(SUM(Amount),0) AS DocumentAmount,COALESCE(AVG(Amount),0) AS AverageAmount' : 'COUNT(*) AS Records';
  const result = await request.query(`WITH records AS (${definition.sql}) SELECT COUNT(*) AS Total FROM records WHERE (@search='' OR ${where})${filter};
    WITH records AS (${definition.sql}) SELECT * FROM records WHERE (@search='' OR ${where})${filter}
    ORDER BY ${definition.order} OFFSET @offset ROWS FETCH NEXT 50 ROWS ONLY;
    WITH records AS (${definition.sql}) SELECT ${summarySelect} FROM records WHERE (@search='' OR ${where})${filter};`);
  return {rows: result.recordsets[1], total: result.recordsets[0][0].Total, summary: result.recordsets[2][0], page: options.page, pageSize: 50};
}
module.exports = {overview, list, definitions};
