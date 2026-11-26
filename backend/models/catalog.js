const db = require('../config/database');

async function categories() {
  const request = (await db.connect()).request();
  request.input('type', db.sql.VarChar(30), 'Catagory');
  return (await request.query(`
    SELECT auto AS Id, Name,
      (SELECT COUNT(1) FROM dbo.Product_Registration p WHERE p.Catagory_id = r.auto AND p.active = 1) AS ProductCount
    FROM dbo.Other_Registrations r
    WHERE Type = @type AND Active = 1
    ORDER BY Name, auto
  `)).recordset;
}

async function products({filter = '', categoryId = null, id = null, inStockOnly = false} = {}) {
  const request = (await db.connect()).request();
  request.input('filter', db.sql.NVarChar(200), filter);
  request.input('categoryId', db.sql.Int, categoryId);
  request.input('id', db.sql.Int, id);
  request.input('inStockOnly', db.sql.Bit, inStockOnly ? 1 : 0);

  return (await request.query(`
    WITH balances AS (
      SELECT ItemId, SUM(Qty) AS StockQty FROM dbo.Stock GROUP BY ItemId
    )
    SELECT p.slno AS ID, p.slno AS ItemId, p.itemname AS ItemName,
      p.Catagory_id AS CategoryId, COALESCE(c.Name, 'General') AS Category,
      COALESCE(NULLIF(price.Mrp,0),NULLIF(p.mrp,0)) AS MRP,
      COALESCE(NULLIF(price.Retail,0),NULLIF(p.retail,0)) AS Retail,
      COALESCE(NULLIF(price.Retail,0),NULLIF(p.retail,0)) AS MOP,
      COALESCE(price.WsRate, p.wsrate, 0) AS DP,
      COALESCE(price.SPRetail, p.sprate, 0) AS AP,
      COALESCE(price.Branch, p.branch, 0) AS Branch,
      COALESCE(price.RealPrate, p.pr_Prate, 0) AS RealPrate,
      COALESCE(NULLIF(price.Retail,0),NULLIF(p.retail,0)) AS SellingPrice,
      COALESCE(b.StockQty, 0) AS StockQty,
      CASE WHEN b.StockQty > 0 THEN b.StockQty ELSE 0 END AS Qty,
      p.reorder AS ReorderLevel, p.active AS Active,
      p.isEcom AS IsEcom, p.BestSeller, p.NewArrivals,
      p.itemcode AS ItemCode,
      CASE 
        WHEN EXISTS (
          SELECT 1 FROM dbo.Product_Images pi 
          WHERE pi.itemId = p.itemname 
            AND DATALENGTH(pi.Image) NOT IN (0, 4241, 4588, 6452) 
            AND DATALENGTH(pi.Image) > 10
        ) THEN 1
        WHEN DATALENGTH(p.photo) NOT IN (0, 4241, 4588, 6452) AND DATALENGTH(p.photo) > 10 THEN 1
        ELSE 0
      END AS HasImage,
      '/api/onlineorder/product-image/' + CONVERT(varchar(20), p.slno) AS ImageUrl
    FROM dbo.Product_Registration p
    LEFT JOIN balances b ON b.ItemId = p.slno
    LEFT JOIN dbo.Other_Registrations c ON c.auto = p.Catagory_id AND c.Type = 'Catagory'
    OUTER APPLY (SELECT TOP 1 s.Mrp, s.Retail, s.WsRate, s.SPRetail, s.Branch, s.RealPrate FROM dbo.Stock s
      WHERE s.ItemId = p.slno ORDER BY CASE WHEN s.Qty>0 THEN 0 ELSE 1 END,s.Uniquecode DESC) price
    WHERE p.active = 1
      AND (@categoryId IS NULL OR p.Catagory_id = @categoryId)
      AND (@id IS NULL OR p.slno = @id)
      AND (@inStockOnly = 0 OR b.StockQty > 0)
      AND (@filter = '' OR CHARINDEX(@filter, p.itemname) > 0
        OR CHARINDEX(@filter, p.itemcode) > 0 OR CONVERT(varchar(30), p.slno) = @filter)
    ORDER BY 
      CASE WHEN b.StockQty > 0 THEN 0 ELSE 1 END,
      CASE WHEN (COALESCE(price.Retail, p.retail, price.WsRate, p.wsrate, 0) > 0) THEN 0 ELSE 1 END,
      p.itemname, p.slno
  `)).recordset;
}

async function productImage(id) {
  const request = (await db.connect()).request();
  request.input('id', db.sql.Int, id);

  // Filter out known ERP dummy placeholders:
  // 4241 = Inkscape shopping cart graphic in Product_Registration.photo
  // 4588, 6452 = generic "NO IMAGE AVAILABLE" camera icon in Product_Images
  const result = await request.query(`
    SELECT 
      p.itemname,
      CASE WHEN DATALENGTH(p.photo) NOT IN (0, 4241, 4588, 6452) AND DATALENGTH(p.photo) > 10 THEN p.photo ELSE NULL END as regPhoto,
      (
        SELECT TOP 1 pi.Image 
        FROM dbo.Product_Images pi 
        WHERE pi.itemId = p.itemname 
          AND DATALENGTH(pi.Image) NOT IN (0, 4241, 4588, 6452) 
          AND DATALENGTH(pi.Image) > 10 
        ORDER BY DATALENGTH(pi.Image) DESC
      ) as piPhoto
    FROM dbo.Product_Registration p
    WHERE p.slno = @id
  `);

  if (!result.recordset.length) return null;
  const row = result.recordset[0];
  const buffer = (row.regPhoto && row.piPhoto)
    ? (row.regPhoto.length >= row.piPhoto.length ? row.regPhoto : row.piPhoto)
    : (row.piPhoto || row.regPhoto);

  if (buffer && buffer.length > 10) {
    return { buffer, name: row.itemname };
  }

  return null;
}

async function models(filter = '') {
  const request = (await db.connect()).request();
  request.input('filter', db.sql.NVarChar(200), filter);
  return (await request.query(`SELECT DISTINCT m.Models AS model
    FROM dbo.Product_CompatibleModels m
    JOIN dbo.Product_Registration p ON p.slno=m.ItemID
    WHERE p.active=1 AND m.Models IS NOT NULL AND LTRIM(RTRIM(m.Models))<>''
      AND (@filter='' OR CHARINDEX(@filter,p.itemname)>0 OR CHARINDEX(@filter,m.Models)>0)
    ORDER BY model`)).recordset;
}

async function groups(name = '') {
  const request = (await db.connect()).request();
  request.input('name', db.sql.NVarChar(200), name);
  return (await request.query(`WITH groups AS (
    SELECT ig1_id AS Id,ig1_name AS Name,1 AS gId FROM dbo.ItemGroup1
    UNION ALL SELECT ig2_id,ig2_name,2 FROM dbo.ItemGroup2
    UNION ALL SELECT ig3_id,ig3_name,3 FROM dbo.ItemGroup3
    UNION ALL SELECT ig4_id,ig4_name,4 FROM dbo.ItemGroup4
    UNION ALL SELECT ig5_id,ig5_name,5 FROM dbo.ItemGroup5
  ) SELECT Id,Name,gId FROM groups WHERE @name='' OR Name=@name ORDER BY gId,Name,Id`)).recordset;
}

module.exports = {categories, products, productImage, models, groups};
