var config = require('../data/config');
const sql = require('mssql');
const { request, response } = require('express');

module.exports = function (router) {
    async function getStockQty(conn, cId, itemId) {
        const request = conn.request();
        request.input('itemId', sql.Int, itemId);

        const result = await request.query(`
            SELECT ISNULL(SUM(inword * unitvalue - outword * unitvalue), 0) AS StockQty
            FROM [${cId}].[dbo].[stock_ledger]
            WHERE itemid = @itemId
        `);

        return Number(result.recordset[0]?.StockQty || 0);
    }

    router.route('/sales/listAll/:cId').get(function (req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var sqlQuery = "select 'A' as A";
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

    router.route('/OrderList/:cId').get(function (req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var sqlQuery = "Use " + req.params.cId + "\n" +
                " declare @ledcode int =" + req.query.ledcode + ";\n" +
                " declare @AgentCode int =" + req.query.agentCode + ";\n" +
                "update t2 set t2.retail = t1.retail , t2.spretail = t1.spretail , t2.wsrate = t1.wsrate from SalesReturn_Particulars t2 , Purchase_Particulars t1 where\n" +
                "t2.UniqueCode = t1.UniqueCode\n" +
		"UPDATE T2 \n"+
		" SET T2.prate = P.prate \n"+
		" FROM Sales_Particulars T2 \n"+
		" CROSS APPLY dbo.FnGetPRate_inline(T2.uniquecode, T2.DDate, 'Prate', T2.Location) P \n"+
		" WHERE  \n"+
 	  	" T2.Stype IN (SELECT id FROM SalesType WHERE stock > 0); \n"+	
                "if(select CustomerType from ledgernames where ledcode=@ledcode)='AGENT'\n" +
                "begin\n" +
                "select  EntryNo InvoiceNo,DDate,upper(LedName) Customer,\n" +
                "coalesce((select SUM (x.total  - x.prate * x.qty) from Sales_Particulars x , Stock y where x.UniqueCode = y.Uniquecode and EntryNo =a.EntryNo and a.Type = Stype and FyID = a.FyID  ),0) Profit,\n" +
                "coalesce(a.LOADINGCHARGE,0)+coalesce(a.OTHERDISCOUNT,0)+coalesce(a.OTHERCHARGES,0)+coalesce(a.LABOURCHARGE,0)+coalesce(a.OTHERAMOUNT,0) OtherCharge,\n" +
                "GrandTotal Total,DeliveryStatus from Sales_Information a,LedgerNames l where a.Toname !='Deleted' and a.Customer=l.Ledcode\n" +
                "and (AgentCode=@AgentCode or AgentCode in (select pin_pincode from PinCodes where pin_ledcode = @ledcode)) --order by RealEntryNo desc\n" +
                "UNion all\n" +
                "select  EntryNo InvoiceNo,DDate,upper(LedName) Customer,\n" +
                "coalesce((select SUM (x.Rate *x.qty  - x.prate * x.qty) from salesreturn_particulars x , Stock y where x.UniqueCode = y.Uniquecode and EntryNo =a.EntryNo and a.Type = Stype and FyID = a.FyID  ),0)*-1 Profit,\n" +
                "(coalesce(a.LOADINGCHARGE,0)+coalesce(a.OTHERDISCOUNT,0)+coalesce(a.OTHERCHARGES,0)+coalesce(a.LABOURCHARGE,0)+coalesce(a.OTHERAMOUNT,0))*-1 OtherCharge,\n" +
                "GrandTotal*-1 Total,1 DeliveryStatus from SalesReturn_Information a,LedgerNames l where a.Toname !='Deleted' and a.Customer=l.Ledcode\n" +
                "and (AgentCode=@AgentCode or AgentCode in (select pin_pincode from PinCodes where pin_ledcode = @ledcode)) --order by RealEntryNo desc\n" +
                "end\n" +
                "else if (select CustomerType from ledgernames where ledcode=@ledcode)='DEALER'\n" +
                "begin\n" +
                "select  EntryNo InvoiceNo,DDate,upper(LedName) Customer,\n" +
                "coalesce((select SUM (x.Rate*x.qty  - x.WsRate*x.qty ) from Sales_Particulars x , Stock y where x.UniqueCode = y.Uniquecode and EntryNo =a.EntryNo and a.Type = Stype and FyID = a.FyID  ),0) Profit,\n" +
                "coalesce(a.LOADINGCHARGE,0)+coalesce(a.OTHERDISCOUNT,0)+coalesce(a.OTHERCHARGES,0)+coalesce(a.LABOURCHARGE,0)+coalesce(a.OTHERAMOUNT,0) OtherCharge,\n" +
                "GrandTotal Total,DeliveryStatus from Sales_Information a,LedgerNames l where a.Toname !='Deleted' and a.Customer=l.Ledcode\n" +
                "and (Ledcode=@ledcode or AgentCode = @AgentCode)\n" +
                "union all\n" +
                "select  EntryNo InvoiceNo,DDate,upper(LedName) Customer,\n" +
                "coalesce((select SUM (x.Rate*x.qty  - x.WsRate*x.qty ) from salesreturn_particulars x , Stock y where x.UniqueCode = y.Uniquecode and EntryNo =a.EntryNo and a.Type = Stype and FyID = a.FyID  ),0)*-1 Profit,\n" +
                "(coalesce(a.LOADINGCHARGE,0)+coalesce(a.OTHERDISCOUNT,0)+coalesce(a.OTHERCHARGES,0)+coalesce(a.LABOURCHARGE,0)+coalesce(a.OTHERAMOUNT,0))*-1 OtherCharge,\n" +
                "GrandTotal*-1 Total,1 DeliveryStatus from SalesReturn_Information a,LedgerNames l where a.Toname !='Deleted' and a.Customer=l.Ledcode\n" +
                "and (Ledcode=@ledcode or AgentCode = @AgentCode)\n" +
                "end";

            var request = new sql.Request(conn);
            console.log(sqlQuery);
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

    router.route('/orderAdd/:cId').post(function (req, res) {
        let dataS = { ...req.body };
        var cId = req.params.cId;
        var sale = dataS;
        var particular = JSON.parse(sale["items"]);

        const SalesParticulars = new sql.Table();
        // Define columns in SalesParticulars as per the stored procedure's expected table type
        SalesParticulars.columns.add("Itemid", sql.Numeric(18, 0));
        SalesParticulars.columns.add("SRate", sql.Float);
        SalesParticulars.columns.add("mrp", sql.Float);
        SalesParticulars.columns.add("Quantity", sql.Float);
        SalesParticulars.columns.add("Total", sql.Float);
        SalesParticulars.columns.add("EntryNo", sql.Numeric(18, 0));
        SalesParticulars.columns.add("LedCode", sql.Numeric(18, 0));
        SalesParticulars.columns.add("OrderDate", sql.VarChar(100));
        SalesParticulars.columns.add("OrderTime", sql.VarChar(100));
        // SalesParticulars.columns.add("PhoneNo", sql.NVarChar(100));
        SalesParticulars.columns.add("model", sql.VarChar(500));

        const conn = new sql.ConnectionPool(config);
        conn.connect().then(async function () {
            for (const row of particular) {
                const itemId = row.id || row.ID || row.itemId || row.ItemId;
                const quantity = Number(row.quantity || row.Quantity || 0);
                const price = Number(row.dp || row.DP || row.itemPrice || row.ItemPrice || 0);
                const mrp = Number(row.mrp || row.MRP || 0);
                const stockQty = await getStockQty(conn, cId, itemId);

                if (itemId && quantity > 0 && stockQty > 0 && quantity <= stockQty) {
                    SalesParticulars.rows.add(
                        itemId, price, mrp, quantity, (price * quantity),
                        0, sale.id, '2023-01-01', '2023-01-01', row.model
                    );
                }
            }

            if (SalesParticulars.rows.length === 0) {
                conn.close();
                return res.status(400).send({ "message": "No in-stock cart items available for checkout" });
            }

            var transaction = new sql.Transaction(conn);
            transaction.begin().then(function () {
                var request = new sql.Request(transaction);
                request.input('DDate', sql.DateTime, new Date(sale.date));
                request.input("Customer", sql.Numeric, parseInt(sale.id));
                request.input("Contact", sql.VarChar(100), sale.contact);
                request.input("type_sale", SalesParticulars);
                request.input('StatementType', sql.NVarChar, 'Insert');

                request.execute(cId + '.dbo.Sp_GenerateSale').then(function (result) {
                    transaction.commit().then(function () {
                        res.status(200).send({ "message": "Success" });
                    }).catch(function (err) {
                        console.log("Error during transaction commit: ", err);
                        transaction.rollback();
                        conn.close();
                        res.status(400).send(err);
                    });
                }).catch(function (err) {
                    console.log("Error during procedure execution: ", err);
                    transaction.rollback();
                    conn.close();
                    res.status(400).send(err);
                });
            }).catch(function (err) {
                console.log("Error during transaction begin: ", err);
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function (err) {
            console.log("Error connecting to the database: ", err);
            res.status(400).send(err);
        });
    });

    router.post('/cart/add/:cId', async (req, res) => {
        const { cId } = req.params;
        const { itemId, uniqueCode, itemName, itemPrice, quantity, ledname, ledcode, ledemail } = req.body;

        // Validate required fields
        if (!itemId || !uniqueCode || !itemName || !itemPrice || !quantity || !ledname || !ledcode || !ledemail) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        try {
            const conn = await sql.connect(config);
            const request = conn.request();

            request.input('uniqueCode', sql.NVarChar, uniqueCode);
            request.input('cId', sql.NVarChar, cId);
            request.input('quantity', sql.Int, quantity);
            request.input('itemId', sql.Int, itemId);
            request.input('itemName', sql.NVarChar, itemName);
            request.input('itemPrice', sql.Decimal(10, 2), itemPrice);
            request.input('ledname', sql.NVarChar, ledname);
            request.input('ledcode', sql.NVarChar, ledcode);
            request.input('ledemail', sql.NVarChar, ledemail);

            // Check if the item with the same uniqueCode already exists
            const checkQuery = `
                SELECT quantity FROM [${cId}].[dbo].[cartItems] WHERE uniqueCode = @uniqueCode;
            `;
            const checkResult = await request.query(checkQuery);

            if (checkResult.recordset.length > 0) {
                // If item exists, update the quantity
                const updateQuery = `
                    UPDATE ${cId}.dbo.cartItems 
                    SET quantity = quantity + @quantity 
                    WHERE uniqueCode = @uniqueCode;
                `;
                await request.query(updateQuery);
                res.status(200).json({ success: true, message: 'Item quantity updated successfully' });
            } else {
                // If item does not exist, insert new row
                const insertQuery = `
                    INSERT INTO ${cId}.dbo.cartItems (itemId, uniqueCode, itemName, itemPrice, quantity, ledname, ledcode, ledemail)
                    OUTPUT INSERTED.sino
                    VALUES (@itemId, @uniqueCode, @itemName, @itemPrice, @quantity, @ledname, @ledcode, @ledemail);
                `;
                const result = await request.query(insertQuery);
                const sino = result.recordset[0].sino;
                res.status(201).json({ success: true, sino, message: 'Item added to cart successfully' });
            }

        } catch (err) {
            console.error('Error adding item to cart:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });


    router.get('/cart/items/:cId/:ledcode', async (req, res) => {
        const { cId, ledcode } = req.params;

        try {
            const conn = await sql.connect(config);
            const sqlQuery = `
                SELECT
                    cartItems.*,
                    ISNULL(stockStatus.StockQty, 0) AS StockQty,
                    ISNULL(stockStatus.StockQty, 0) AS Qty
                FROM [${cId}].[dbo].[cartItems] cartItems
                OUTER APPLY (
                    SELECT ISNULL(SUM(inword * unitvalue - outword * unitvalue), 0) AS StockQty
                    FROM [${cId}].[dbo].[stock_ledger]
                    WHERE itemid = cartItems.itemId
                ) stockStatus
                WHERE cartItems.ledcode = @ledcode
                    AND ISNULL(stockStatus.StockQty, 0) > 0
            `;

            const request = conn.request();
            request.input('ledcode', sql.NVarChar, ledcode);

            const result = await request.query(sqlQuery);

            if (result.recordset.length === 0) {
                return res.status(404).json({ success: true, message: 'No items found for the given ledcode' });
            }

            res.status(200).json({ success: true, items: result.recordset });

        } catch (err) {
            console.error('Error fetching cart items:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });


    router.delete('/cart/clear/:cId/:ledcode', async (req, res) => {
        const { cId, ledcode } = req.params;

        try {
            const conn = await sql.connect(config);
            const request = conn.request();

            // Delete all items in the cart for the given ledcode
            const deleteQuery = `
                DELETE FROM [${cId}].[dbo].[cartItems] 
                WHERE ledcode = @ledcode;
            `;

            request.input('ledcode', sql.NVarChar, ledcode);
            await request.query(deleteQuery);

            res.status(200).json({ success: true, message: 'Cart cleared successfully' });
        } catch (err) {
            console.error('Error clearing cart:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });


    router.delete('/cart/item/:cId/:itemId/:ledcode', async (req, res) => {
        const { cId, itemId, ledcode, uniqueCode } = req.params;

        try {
            const conn = await sql.connect(config);
            const request = conn.request();

            request.input('itemId', sql.Int, itemId);
            request.input('ledcode', sql.NVarChar, ledcode);
            // request.input('uniqueCode', sql.NVarChar, uniqueCode);

            const deleteQuery = `
                DELETE FROM [${cId}].[dbo].[cartItems] 
                WHERE itemId = @itemId AND ledcode = @ledcode;
            `;

            const result = await request.query(deleteQuery);

            if (result.rowsAffected[0] === 0) {
                return res.status(404).json({ success: false, message: 'No matching item found to delete' });
            }

            res.status(200).json({ success: true, message: 'Item deleted successfully from cart' });

        } catch (err) {
            console.error('Error deleting cart item:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    router.put('/cart/item/update/:cId/:itemId/:ledcode', async (req, res) => {
        const { cId, itemId, ledcode } = req.params;
        const { quantity, itemPrice, itemName } = req.body;

        if (quantity == null && itemPrice == null && itemName == null) {
            return res.status(400).json({ error: 'At least one field (quantity, itemPrice, itemName) must be provided for update' });
        }

        try {
            const conn = await sql.connect(config);
            const request = conn.request();

            request.input('itemId', sql.Int, itemId);
            request.input('ledcode', sql.NVarChar, ledcode);

            let updateFields = [];

            if (quantity != null) {
                request.input('quantity', sql.Int, quantity);
                updateFields.push('quantity = @quantity');
            }
            if (itemPrice != null) {
                request.input('itemPrice', sql.Decimal(10, 2), itemPrice);
                updateFields.push('itemPrice = @itemPrice');
            }
            if (itemName != null) {
                request.input('itemName', sql.NVarChar, itemName);
                updateFields.push('itemName = @itemName');
            }

            const updateQuery = `
            UPDATE [${cId}].[dbo].[cartItems]
            SET ${updateFields.join(', ')}
            WHERE itemId = @itemId AND ledcode = @ledcode;
        `;

            const result = await request.query(updateQuery);

            if (result.rowsAffected[0] === 0) {
                return res.status(404).json({ success: false, message: 'No matching item found to update' });
            }

            res.status(200).json({ success: true, message: 'Cart item updated successfully' });

        } catch (err) {
            console.error('Error updating cart item:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    router.post('/wishlist/add/:cId', async (req, res) => {
        const { cId } = req.params;
        const { ID, ItemName, MRP, ledcode, Qty, uniqueCode } = req.body;

        // Validate required fields
        if (!ID || !ItemName || !MRP || !ledcode || !Qty) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        try {
            const conn = await sql.connect(config);
            const request = conn.request();

            request.input('ID', sql.Int, ID);
            request.input('ItemName', sql.NVarChar, ItemName);
            request.input('MRP', sql.Decimal(10, 2), MRP);
            request.input('ledcode', sql.NVarChar, ledcode);
            request.input('Qty', sql.Int, Qty);
            request.input('uniqueCode', sql.Int, parseInt(uniqueCode));

            // Directly insert a new item into the wishlist
            const insertQuery = `
                INSERT INTO [${cId}].[dbo].[wishlistItems] (ID, ItemName, MRP, ledcode, Qty, uniqueCode)
                OUTPUT INSERTED.sino
                VALUES (@ID, @ItemName, @MRP, @ledcode, @Qty, @uniqueCode);
            `;
            const result = await request.query(insertQuery);
            const sino = result.recordset[0].sino;
            res.status(201).json({ success: true, sino, message: 'Item added to wishlist successfully' });

        } catch (err) {
            console.error('Error adding item to wishlist:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    router.get('/wishlist/items/:cId/:ledcode', async (req, res) => {
        const { cId, ledcode } = req.params;

        try {
            const conn = await sql.connect(config);
            const sqlQuery = `
                SELECT * FROM [${cId}].[dbo].[wishlistItems]
                WHERE ledcode = @ledcode
            `;

            const request = conn.request();
            request.input('ledcode', sql.NVarChar, ledcode);

            const result = await request.query(sqlQuery);

            if (result.recordset.length === 0) {
                return res.status(404).json({ success: true, message: 'No items found for the given ledcode' });
            }

            res.status(200).json({ success: true, items: result.recordset });

        } catch (err) {
            console.error('Error fetching cart items:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    router.delete('/wishlist/delete/:cId/:ID', async (req, res) => {
        const { cId, ID } = req.params;

        try {
            const conn = await sql.connect(config);
            const request = conn.request();
            request.input('ID', sql.Int, ID);

            // Delete query
            const deleteQuery = `
                DELETE FROM [${cId}].[dbo].[wishlistItems] 
                WHERE ID = @ID
            `;

            const result = await request.query(deleteQuery);

            if (result.rowsAffected[0] === 0) {
                return res.status(404).json({ success: false, message: 'Item not found' });
            }

            res.status(200).json({ success: true, message: 'Item deleted successfully' });
        } catch (err) {
            console.error('Error deleting wishlist item:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    router.route('/SuggestedQty/:cId').get(function (req, res) {
        const conn = new sql.ConnectionPool(config);

        conn.connect()
            .then(function () {
                const sqlQuery = `
                USE ${req.params.cId};

                DECLARE @CustomerID INT = ${req.query.ledcode};

                
                SELECT 
                p.SlNo AS ProductID,
                p.ItemName,
                DATEDIFF(DAY, MAX(s.DDate), GETDATE()) AS DaysSinceLast,
                ROUND(
                    (AVG(s.Qty) * 
                    CASE 
                        WHEN DATEDIFF(DAY, MAX(s.DDate), GETDATE()) <= 30 THEN 1.2
                        WHEN DATEDIFF(DAY, MAX(s.DDate), GETDATE()) <= 90 THEN 1.0
                        ELSE 0.8
                    END)
                    * (1 + (CAST(COUNT(*) AS FLOAT) / 10.0)), 0
                ) AS SuggestedQty,max(st.Mrp)MRP,max(st.Retail) MOP,max(st.WsRate)DP,max(st.SpRetail)AP,max(st.Branch)Branch
                FROM Sales_Particulars s
                INNER JOIN Sales_Information i 
                    ON i.EntryNo = s.EntryNo 
                    AND i.Type = s.Stype 
                    AND i.FyID = s.FyID
                INNER JOIN Product_Registration p 
                    ON s.ItemID = p.SlNo
                INNER JOIN stock st 
                    ON st.UniqueCode = s.UniqueCode
                WHERE i.Customer = @CustomerID
                GROUP BY p.SlNo, p.ItemName
                ORDER BY SuggestedQty DESC;

                 `;

                console.log(sqlQuery);

                const request = new sql.Request(conn);
                request.query(sqlQuery)
                    .then(function (recordset) {
                        res.json(recordset.recordset);
                        conn.close();
                    })
                    .catch(function (err) {
                        conn.close();
                        console.error(err);
                        res.status(400).send(err);
                    });
            })
            .catch(function (err) {
                console.error(err);
                conn.close();
                res.status(400).send(err);
            });
    });



}

/*
request.query("INSERT INTO order_list (name,dp,mrp,quantity) VALUES ('"+req.body.name+"','"+req.body.dp+"','"+req.body.mrp+"','"+req.body.quantity+"')")            
*/
