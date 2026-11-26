var config = require('../data/config');
const sql = require('mssql');
const { request, response } = require('express');

module.exports = function (router) {

    router.route('/getProduct/:cId').get(function (req, res) {
        var cId = req.params.cId;
        var conn = new sql.ConnectionPool(config);


        conn.connect().then(function () {
            var sqlQuery = "use " + cId + ";" +
                " select * from (" +
                " select distinct b.slno ID, b.itemname ItemName, " +
                " (select top 1 Mrp from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) MRP, " +
                " (select top 1 Retail from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) MOP, " +
                " (select top 1 WsRate from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) DP, " +
                " (select top 1 Branch from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) Branch, " +
                " (select top 1 RealPrate from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) RealPrate, " +
                " (select top 1 SPRetail from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) AP,'' Image, " +
                " (SELECT ISNULL(SUM(s.Qty), 0) FROM Stock s WHERE s.ItemId = a.itemid AND s.Qty > 0)Qty " +
                " from stock a join product_registration b on a.ItemId = b.slno where b.active=1 AND a.Qty > 0 group by b.slno,b.itemname,a.itemid " +
                " )Product where Product.Qty>0";
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function (recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function (err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function (err) {
            conn.close();
            res.status(400).send(err);
        });
    });

    router.route('/getProductByCategory/:cId').get(function (req, res) {
        var cId = req.params.cId;
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var sqlQuery = "use " + cId + ";" +
                " SELECT * FROM (" +
                "   SELECT DISTINCT b.slno AS ID, b.itemname AS ItemName, " +
                "     (SELECT TOP 1 Mrp FROM Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode DESC) AS MRP, " +
                "     (SELECT TOP 1 Retail FROM Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode DESC) AS MOP, " +
                "     (SELECT TOP 1 WsRate FROM Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode DESC) AS DP, " +
                " (select top 1 Branch from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) Branch, " +
                " (select top 1 RealPrate from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) RealPrate, " +
                " (select top 1 WsRate + (WsRate * 18)/100 from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) RealPrateTax, " +

                "(SELECT TOP 1 SPRetail FROM Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode DESC) AS AP, '' AS Image, " +
                "(SELECT ISNULL(SUM(s.Qty), 0) FROM Stock s WHERE s.ItemId = a.itemid AND s.Qty > 0) AS Qty " +
                "   FROM stock a JOIN product_registration b ON a.ItemId = b.slno " +
                "   WHERE b.active = 1 AND a.Qty > 0 AND Catagory_id = '" + req.query.Id + "' " +
                "   GROUP BY b.slno, b.itemname, a.itemid " +
                ") Product WHERE Product.Qty > 0 " +
                "ORDER BY ID DESC"; // Ordering by ID column in descending order

            // console.log(sqlQuery);
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function (recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function (err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function (err) {
            conn.close();
            res.status(400).send(err);
        });
    });

    router.route('/getProductByFilter/:cId').get(function (req, res) {
        var cId = req.params.cId;
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var sqlQuery =
                "use " + cId + ";" +
                "declare @search nvarchar(500);" +
                "set @search='" + req.query.filter + "';" +
                " begin " +
                "select * from (select distinct b.slno ID, b.itemname ItemName," +
                " (select top 1 Mrp from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) MRP," +
                " (select top 1 Retail from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) MOP," +
                " (select top 1 WsRate from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) DP," +
                " (select top 1 Branch from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) Branch, " +
                " (select top 1 RealPrate from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) RealPrate, " +
                " (select top 1 WsRate + (WsRate * 18)/100 from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) RealPrateTax, " +

                " (select top 1 SPRetail from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) AP,'' Image," +
                " (SELECT ISNULL(SUM(s.Qty), 0) FROM Stock s WHERE s.ItemId = a.itemid AND s.Qty > 0)Qty " +
                " from stock a join product_registration b on a.ItemId = b.slno where b.active=1 AND a.Qty > 0 and b.slno IN (select " +
                " A.slno Id" +
                " from " +
                " product_registration a  , Product_CompatibleModels b" +
                " where" +
                " a.slno = b.ItemId and" +
                " b.Models like '%'+ @search +'%')" +
                " )Product where Product.Qty>0" +
                " union all" +
                " select * from (select distinct b.slno ID, b.itemname ItemName," +
                " (select top 1 Mrp from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) MRP," +
                " (select top 1 Retail from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) MOP," +
                " (select top 1 WsRate from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) DP," +
                " (select top 1 Branch from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) Branch, " +
                " (select top 1 RealPrate from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) RealPrate, " +
                " (select top 1 WsRate + (WsRate * 18)/100 from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) RealPrateTax, " +

                " (select top 1 SPRetail from Stock y WHERE y.ItemId=a.itemid AND y.Qty > 0 ORDER BY y.uniquecode desc) AP,'' Image," +
                " (SELECT ISNULL(SUM(s.Qty), 0) FROM Stock s WHERE s.ItemId = a.itemid AND s.Qty > 0)Qty " +
                " from stock a join product_registration b on a.ItemId = b.slno where b.active=1 AND a.Qty > 0 and b.slno IN (select " +
                "  A.slno Id" +
                " from " +
                " product_registration a" +
                " where" +

                " itemname  like '%'+ @search +'%')" +
                " )Product where Product.Qty>0 " +
                " end";
            //  console.log(sqlQuery);
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function (recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function (err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function (err) {
            conn.close();
            res.status(400).send(err);
        });
    });

    router.route('/getProductByNewFilter/:cId').get(function (req, res) {
        var cId = req.params.cId;
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var sqlQuery =
                "use " + cId + ";" +
                "DECLARE @search NVARCHAR(500); " +
                "set @search='" + req.query.filter + "';" +
                "SELECT " +
                "   '[' + STUFF((" +
                "       SELECT DISTINCT CONCAT(', {\"model\": \"', pc.Models, '\"}')" +
                "       FROM Product_CompatibleModels pc " +
                "       JOIN product_registration pr ON pc.ItemId = pr.slno " +
                "       WHERE pr.active = 1 " +
                "           AND EXISTS (SELECT 1 FROM Stock s WHERE s.ItemId = pr.slno AND s.Qty > 0) " +
                "           AND (" +
                "               pr.slno IN (" +
                "                   SELECT A.slno " +
                "                   FROM product_registration A " +
                "                   JOIN Product_CompatibleModels B ON A.slno = B.ItemId " +
                "                   WHERE B.Models LIKE '%' + @search + '%' " +
                "               ) " +
                "               OR " +
                "               pr.slno IN (" +
                "                   SELECT A.slno " +
                "                   FROM product_registration A " +
                "                   WHERE itemname LIKE '%' + @search + '%' " +
                "               )" +
                "           )" +
                "       FOR XML PATH('')" +
                "   ), 1, 2, '') + ']' AS CompatibleModels;";

            // console.log(sqlQuery);
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function (recordset) {
                res.send(recordset.recordset[0].CompatibleModels);
                conn.close();
            }).catch(function (err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function (err) {
            conn.close();
            res.status(400).send(err);
        });
    });


    // router.route('/getProductCompatibleByFilter/:cId').get(function (req, res) {
    //     var cId = req.params.cId;

    //     var conn = new sql.ConnectionPool(config);
    //     conn.connect().then(function () {
    //         var sqlQuery =
    //         "use " + cId + ";" +
    //             "DECLARE @search NVARCHAR(500); " +
    //             "SET @search = '" + req.query.filter + "'; " +
    //             "BEGIN " +
    //             "SELECT * FROM " +
    //             "( " +
    //             "SELECT DISTINCT " +
    //             "b.slno AS ID, " +
    //             "b.itemname AS ItemName, " +
    //             "pcm.Models AS CompatibleModel, " +
    //             "(SELECT TOP 1 Mrp FROM Stock y WHERE y.ItemId = a.itemid ORDER BY y.uniquecode DESC) AS MRP, " +
    //             "(SELECT TOP 1 Retail FROM Stock y WHERE y.ItemId = a.itemid ORDER BY y.uniquecode DESC) AS MOP, " +
    //             "(SELECT TOP 1 WsRate FROM Stock y WHERE y.ItemId = a.itemid ORDER BY y.uniquecode DESC) AS DP, " +
    //             "(SELECT TOP 1 Branch FROM Stock y WHERE y.ItemId = a.itemid ORDER BY y.uniquecode DESC) AS Branch, " +
    //             "(SELECT TOP 1 RealPrate FROM Stock y WHERE y.ItemId = a.itemid ORDER BY y.uniquecode DESC) AS RealPrate, " +
    //             "(SELECT TOP 1 RealPrate + (RealPrate * 18)/100 FROM Stock y WHERE y.ItemId = a.itemid ORDER BY y.uniquecode DESC) AS RealPrateTax, " +
    //             "(SELECT TOP 1 SPRetail FROM Stock y WHERE y.ItemId = a.itemid ORDER BY y.uniquecode DESC) AS AP, " +
    //             "'' AS Image, " +
    //             "(SELECT ISNULL(SUM(inword * unitvalue - outword * unitvalue), 0) FROM stock_ledger WHERE itemid = a.itemid) AS Qty " +
    //             "FROM stock a " +
    //             "JOIN product_registration b ON a.ItemId = b.slno " +
    //             "JOIN Product_CompatibleModels pcm ON b.slno = pcm.ItemId " +
    //             "WHERE b.active = 1 " +
    //             "AND Qty > 0 " +
    //             "AND ( " +
    //             "b.slno IN (SELECT A.slno FROM product_registration A WHERE A.itemname LIKE '%' + @search + '%') " +
    //             "OR pcm.Models IN (SELECT DISTINCT Models FROM Product_CompatibleModels WHERE ItemId IN (SELECT slno FROM product_registration WHERE itemname LIKE '%' + @search + '%')) " +
    //             ") " +
    //             ") Product " +
    //             "WHERE Qty > 0 " +
    //             "ORDER BY ID; " +
    //             "END";

    //         console.log(sqlQuery);
    //         var request = new sql.Request(conn);
    //         request.query(sqlQuery).then(function (recordset) {
    //             res.json(recordset.recordset);
    //             conn.close();
    //         }).catch(function (err) {
    //             conn.close();
    //             res.status(400).send(err);
    //         });
    //     }).catch(function (err) {
    //         conn.close();
    //         res.status(400).send(err);
    //     });
    // });


    router.route('/getCategories/:cId').get(function (req, res) {
        var cId = req.params.cId;
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var sqlQuery = "use " + cId + ";" +
                " select auto Id,Name from Other_Registrations where type='Catagory' and active=1";
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function (recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function (err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function (err) {
            conn.close();
            res.status(400).send(err);
        });
    });

    router.route('/saveCategory/:cId').post(function (req, res) {
        var cId = req.params.cId;
        var categoryId = req.body.categoryId;

        if (!categoryId) {
            return res.status(400).send("CategoryId is required");
        }

        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            // Switch to given DB and replace old record with new one
            var sqlQuery =
                "USE " + cId + ";" +
                " DELETE FROM SelectedCategory;" +   // remove old record
                " INSERT INTO SelectedCategory (CategoryId) VALUES (" + categoryId + ");";

            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function () {
                res.json({ message: "Category saved successfully", categoryId: categoryId });
                conn.close();
            }).catch(function (err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function (err) {
            res.status(400).send(err);
        });
    });

    router.route('/getSavedCategory/:cId').get(function (req, res) {
        var cId = req.params.cId;

        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var sqlQuery =
                "USE " + cId + ";" +
                " SELECT TOP 1 CategoryId FROM SelectedCategory ORDER BY CreatedAt DESC;";

            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function (recordset) {
                res.json(recordset.recordset[0] || null); // return null if no record
                conn.close();
            }).catch(function (err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function (err) {
            res.status(400).send(err);
        });
    });


    router.route('/getAllGroup/:cId').get(function (req, res) {
        var cId = req.params.cId;
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var sqlQuery = "use " + cId + ";" +
                " select ig1_id Id,ig1_name Name,g gId from (" +
                " select *,1 g from ItemGroup1 " +
                " union all" +
                " select *,2 g from ItemGroup2 " +
                " union all" +
                " select *,3 g from ItemGroup3" +
                " union all" +
                " select *,4 g from ItemGroup4" +
                " union all" +
                " select *,5 g from ItemGroup5" +
                ")x";
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function (recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function (err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function (err) {
            conn.close();
            res.status(400).send(err);
        });
    });

    router.route('/getGroupByName/:cId').get(function (req, res) {
        var cId = req.params.cId;
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var sqlQuery = "use " + cId + ";" +
                "declare @search nvarchar(320)";
            "set @search='" + req.query.name + "'";
            "select ig1_id Id,ig1_name Name,g gId from (" +
                "    select *,1 g from ItemGroup1 where ig1_name=@search" +
                "    union all" +
                "    select *,2 g from ItemGroup2 where ig2_name=@search" +
                "    union all" +
                "    select *,3 g from ItemGroup3 where ig3_name=@search" +
                "    union all" +
                "    select *,4 g from ItemGroup4 where ig4_name=@search" +
                "    union all" +
                "    select *,5 g from ItemGroup5 where ig5_name=@search" +
                ")x";
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function (recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function (err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function (err) {
            conn.close();
            res.status(400).send(err);
        });
    });

    router.route('/stock/getStockItem/:cId').get(function (request, response) {
        var cId = request.params.cId;
        var itemCode = request.query.Id;
        var location = request.query.location;
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var query = "select * from (select b.itemname,a.ItemId,b.hsncode,b.stockvaluation,b.tax,b.cess,b.cessper,b.adcessper,a.supplier,a.reallocation,b.Catagory_id,b.unit_id ,b.Mfr_id,b.subcatagory_id  ,b.rack_id,a.serialno,isnull(a.Free,0) as Free,a.TaxType,a.uniquecode,a.mrp,a.retail,a.Spretail, a.WSrate,a.Branch,a.EstUniQueCode,isnull((select top 1 prate from " + cId + ".dbo.Stock_Ledger where Uniquecode = a.Uniquecode and type in (select name from " + cId + ".dbo.StockVoucherTypes) and DDate <= GETDATE () order by DDate desc,EntryNo desc),0) as prate,isnull((select top 1 prate from " + cId + ".dbo.Stock_Ledger where Uniquecode = a.Uniquecode and type in (select name from " + cId + ".dbo.StockVoucherTypes) and DDate <= GETDATE () order by DDate desc,EntryNo desc),0) as RealPrate,isnull(expDate,'2000/1/1') as expdate,a.Locked,a.Brand,a.company,a.Size,a.color,a.obarcode,a.Qty as Qty from " + cId + ".dbo.stock a join " + cId + ".dbo.product_registration b on a.ItemId = b.slno where itemId=" + itemCode + " and Location=" + location + ")s	where s.Qty>0 order by s.Qty desc";
            var req = new sql.Request(conn);
            req.query(query).then(function (recordset) {
                response.json(recordset.recordsets[0]);
                conn.close();
            }).catch(function (err) {
                conn.close();
                response.status(400).send(err);
            });
        }).catch(function (err) {
            conn.close();
            response.status(400).send(err);
        });
    });

    router.route('/stock/getImages/:cId').get(function (request, response) {
        var cId = request.params.cId;
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var query = "select * from " + cId + ".dbo.Product_Images where itemId='" + request.query.itemname + "'";
            var req = new sql.Request(conn);
            req.query(query).then(function (recordset) {
                response.json(recordset.recordsets[0]);
                conn.close();
            }).catch(function (err) {
                conn.close();
                response.status(400).send(err);
            });
        }).catch(function (err) {
            conn.close();
            response.status(400).send(err);
        });
    });

    router.route('/stock/getProductImages/:cId').get(function (request, response) {
        var cId = request.params.cId;
        var itemname = request.query.itemname;
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var query = "select photo from " + cId + ".dbo.product_registration where itemname='" + itemname + "';";
            var req = new sql.Request(conn);
            req.query(query).then(function (recordset) {
                response.json(recordset.recordsets[0]);
                conn.close();
            }).catch(function (err) {
                conn.close();
                response.status(400).send(err);
            });
        }).catch(function (err) {
            conn.close();
            response.status(400).send(err);
        });
    });
}