var config = require('../data/config');
const sql = require('mssql');
const { request, response } = require('express');

module.exports = function(router) {
    router.route('/dashboard/listAll/:cId').get(function(req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function() {
            var sqlQuery = "select 'A' as A";
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function(recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function(err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function(err) {
            conn.close();
            res.status(400).send(err);
        });
    });
    router.route('/dashboard/getTotal/:cId').get(function(req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function() {
            var sqlQuery ="use "+req.params.cId+";\n"+
            "declare @days int ="+req.query.days+";\n"+
            "declare @ledcode int ="+req.query.ledcode+";\n"+
            "declare @AgentCode int ="+req.query.agentCode+";\n"+
            " \n"+
            "IF (SELECT CustomerType FROM LedgerNames WHERE Ledcode = @ledcode) = 'AGENT' \n"+
            "BEGIN\n"+
                ";WITH profit AS (\n"+
                    "SELECT CONVERT(DECIMAL(18, 2), ISNULL(SUM(b.total - c.prate * b.Qty), 0)) AS profit\n"+ 
                    "FROM Sales_Information a\n"+
                    "JOIN sales_particulars b ON a.entryno = b.entryno AND a.type = b.stype AND a.fyid = b.fyid\n"+ 
                    "JOIN stockView(a.ddate) c ON b.UniqueCode = c.Uniquecode\n"+ 
                    "JOIN LedgerNames d ON a.Customer = d.Ledcode\n"+ 
                    "WHERE a.Toname != 'Deleted'\n"+ 
                      "AND a.Customer != 39\n"+ 
                      "AND (AgentCode = @AgentCode OR AgentCode IN (SELECT pin_pincode FROM PinCodes WHERE pin_ledcode = @ledcode))\n"+ 
                      "AND DATEDIFF(day, a.ddate, GETDATE()) >= 0\n"+
                    "UNION ALL\n"+
                    "SELECT CONVERT(DECIMAL(18, 2), ISNULL(SUM(c.Rate * b.Qty - c.prate * b.Qty), 0)) * -1 AS profit\n"+ 
                    "FROM SalesReturn_Information a\n"+
                    "JOIN SalesReturn_Particulars b ON a.entryno = b.entryno AND a.type = b.stype AND a.fyid = b.fyid\n"+ 
                    "JOIN stockView(a.ddate) c ON b.UniqueCode = c.Uniquecode\n"+ 
                    "JOIN LedgerNames d ON a.Customer = d.Ledcode\n"+ 
                    "WHERE a.Toname != 'Deleted'\n"+ 
                      "AND a.Customer != 39\n"+ 
                      "AND (AgentCode = @AgentCode OR AgentCode IN (SELECT pin_pincode FROM PinCodes WHERE pin_ledcode = @ledcode))\n"+ 
                      "AND DATEDIFF(day, a.ddate, GETDATE()) >= 0\n"+
                ")\n"+
                "SELECT\n"+ 
                    "-- Total orders\n"+
                    "(SELECT COUNT(entryno)\n"+ 
                     "FROM Sales_Information a\n"+
                     "JOIN LedgerNames b ON a.Customer = b.Ledcode\n"+ 
                     "WHERE a.Toname != 'Deleted'\n"+ 
                       "AND a.Customer != 39\n"+ 
                       "AND (AgentCode = @AgentCode OR AgentCode IN (SELECT pin_pincode FROM PinCodes WHERE pin_ledcode = @ledcode))\n"+ 
                       "AND DATEDIFF(day, ddate, GETDATE()) >= 0) AS 'Orders',\n"+
                    
                    "-- Total customers\n"+
                    "(SELECT COUNT(*)\n"+ 
                     "FROM (SELECT Customer\n"+ 
                           "FROM Sales_Information a\n"+
                           "JOIN LedgerNames b ON a.Customer = b.Ledcode\n"+ 
                           "WHERE a.Toname != 'Deleted'\n"+ 
                             "AND a.Customer != 39\n"+ 
                             "AND (AgentCode = @AgentCode OR AgentCode IN (SELECT pin_pincode FROM PinCodes WHERE pin_ledcode = @ledcode))\n"+ 
                             "AND DATEDIFF(day, ddate, GETDATE()) >= 0\n"+ 
                           "GROUP BY Customer) AS customer) AS 'Customers',\n"+
                    
                    "-- Total sales\n"+
                    "(SELECT CONVERT(DECIMAL(18, 2), ISNULL(SUM(grandtotal), 0))\n"+ 
                     "FROM Sales_Information a\n"+
                     "JOIN LedgerNames d ON a.Customer = d.Ledcode\n"+ 
                     "WHERE a.Toname != 'Deleted'\n"+ 
                       "AND a.Customer != 39\n"+ 
                       "AND (AgentCode = @AgentCode OR AgentCode IN (SELECT pin_pincode FROM PinCodes WHERE pin_ledcode = @ledcode))\n"+ 
                       "AND DATEDIFF(day, a.ddate, GETDATE()) >= 0) AS 'Sales',\n"+
            
                    "-- Total profit\n"+
                    "(SELECT SUM(profit) AS Profit FROM profit) AS 'Profit'\n"+
            "END\n"+
            "else if (select CustomerType from ledgernames where ledcode=@ledcode)='JS_MANAGER'\n" +
            "--JS_MANAGER\n" +
            " begin\n" +
            "             (select\n" +
            "                --------total orders\n" +
            "                (select count(entryno) from Sales_Information a, LedgerNames b   where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0) as 'Orders',\n" +
            "                --------total customers\n" +
            "                (select count(*) from (select Customer from Sales_Information a , LedgerNames b  where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0 group by customer) as customer) as 'Customers'\n" +
            "              )\n" +
            " end\n"+
            "else if (select CustomerType from ledgernames where ledcode=@ledcode)='TK_MANAGER'\n" +
            "--TK_MANAGER\n" +
            " begin\n" +
            "             (select\n" +
            "                --------total orders\n" +
            "                (select count(entryno) from Sales_Information a, LedgerNames b   where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0) as 'Orders',\n" +
            "                --------total customers\n" +
            "                (select count(*) from (select Customer from Sales_Information a , LedgerNames b  where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0 group by customer) as customer) as 'Customers'\n" +
            "              )\n" +
            " end\n"+
            "else if (select CustomerType from ledgernames where ledcode=@ledcode)='JS_EMPLOYEE'\n" +
            "--JS_EMPLOYEE\n" +
             " begin\n" +
            "              (select\n" +
             "                --------total orders\n" +
              "               (select count(entryno) from Sales_Information a, LedgerNames b   where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and Ledcode=@ledcode and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0) as 'Orders',\n" +
               "              --------total customers\n" +
                "             (select count(*) from (select Customer from Sales_Information a , LedgerNames b  where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and Ledcode=@ledcode and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0 group by customer) as customer) as 'Customers'\n" +
                "           )\n" +
              "end\n"+
              "else if (select CustomerType from ledgernames where ledcode=@ledcode)='TK_EMPLOYEE'\n" +
            "--TK_EMPLOYEE\n" +
             " begin\n" +
            "              (select\n" +
             "                --------total orders\n" +
              "               (select count(entryno) from Sales_Information a, LedgerNames b   where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and Ledcode=@ledcode and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0) as 'Orders',\n" +
               "              --------total customers\n" +
                "             (select count(*) from (select Customer from Sales_Information a , LedgerNames b  where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and Ledcode=@ledcode and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0 group by customer) as customer) as 'Customers'\n" +
                "           )\n" +
              "end\n"+
             "else if (select CustomerType from ledgernames where ledcode=@ledcode)='DEALER'\n"+
            "--Dealer\n"+
            " begin\n"+
            
            "             (select\n"+
            "                --------total orders\n"+
            "                (select count(entryno) from Sales_Information a, LedgerNames b   where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0) as 'Orders',\n"+
            "                --------total customers\n"+
            "                (select count(*) from (select Customer from Sales_Information a , LedgerNames b  where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0 group by customer) as customer) as 'Customers',\n"+
            "                --------total sales\n"+
            "                (select convert(decimal(18, 2),(  ISNULL ( sum(grandtotal),0))) from Sales_Information a,LedgerNames d  where a.Customer = d.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and DATEDIFF(day,a.ddate,GETDATE()) >= 0) as 'Sales',\n"+
            "                --------total profit\n"+
            "               (\n"+
            "               select convert(decimal(18, 2),(  ISNULL ( sum(b.Retail*b.Qty  -b.WsRate*b.Qty  ),0)))\n"+
            "               from Sales_Information a,sales_particulars b,stock c ,LedgerNames d  where a.entryno=b.entryno and a.type=b.stype and a.fyid=b.fyid and b.UniqueCode =c.Uniquecode and a.Customer = d.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and DATEDIFF(day,a.ddate,GETDATE()) >= 0) as 'Profit'\n"+
            "              )\n"+
            " end\n";
            console.log(sqlQuery);
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function(recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function(err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function(err) {
            conn.close();
            res.status(400).send(err);
        });
    });

    // router.route('/dashboard/getTotal/:cId').get(function(req, res) {
    //     var conn = new sql.ConnectionPool(config);
    //     conn.connect().then(function() {
    //         var sqlQuery ="use "+req.params.cId+";\n"+
    //         "declare @days int ="+req.query.days+";\n"+
    //         "declare @ledcode int ="+req.query.ledcode+";\n"+
    //         "declare @AgentCode int ="+req.query.agentCode+";\n"+
    //         " \n"+
    //         "IF (SELECT CustomerType FROM LedgerNames WHERE Ledcode = @ledcode) = 'AGENT' \n"+
    //         "BEGIN\n"+
    //             ";WITH profit AS (\n"+
    //                 "SELECT CONVERT(DECIMAL(18, 2),
	// 		 ISNULL(SUM(b.Rate * b.Qty - isnull(c.prate,0) * b.Qty), 0)) AS profit\n"+ 
    //                 "FROM Sales_Information a \n"+
    //                 "JOIN sales_particulars b ON a.entryno = b.entryno AND a.type = b.stype AND a.fyid = b.fyid\n"+ 
    //                 "JOIN stock c ON b.UniqueCode = c.Uniquecode\n"+ 
    //                 "JOIN LedgerNames d ON a.Customer = d.Ledcode\n"+ 
    //                 "WHERE a.Toname != 'Deleted'\n"+ 
    //                   "AND a.Customer != 39\n"+ 
    //                   "AND (AgentCode = @AgentCode OR AgentCode IN (SELECT pin_pincode FROM PinCodes WHERE pin_ledcode = @ledcode))\n"+ 
    //                   "AND MONTH(a.DDate) =  MONTH(GETDATE()) and YEAR(a.DDate) = YEAR(GETDATE())\n"+
    //                 "UNION ALL\n"+
    //                 "SELECT CONVERT(DECIMAL(18, 2), ISNULL(SUM(b.Rate * b.Qty - c.prate * b.Qty), 0)) * -1 AS profit\n"+ 
    //                 "FROM SalesReturn_Information a\n"+
    //                 "JOIN SalesReturn_Particulars b ON a.entryno = b.entryno AND a.type = b.stype AND a.fyid = b.fyid\n"+ 
    //                 "JOIN stock c ON b.UniqueCode = c.Uniquecode\n"+ 
    //                 "JOIN LedgerNames d ON a.Customer = d.Ledcode\n"+ 
    //                 "WHERE a.Toname != 'Deleted'\n"+ 
    //                   "AND a.Customer != 39\n"+ 
    //                   "AND (AgentCode = @AgentCode OR AgentCode IN (SELECT pin_pincode FROM PinCodes WHERE pin_ledcode = @ledcode))\n"+ 
    //                   "AND MONTH(a.DDate) =  MONTH(GETDATE()) and YEAR(a.DDate) = YEAR(GETDATE())\n"+
    //             " UNION ALL \n"+
	// 	    " SELECT SUM(atDebitAmount - atCreditAmount) *-1 FROM  Account_Transactions WHERE atOpposite = 24067 AND atLedCode = @ledcode)\n"+
    //             "SELECT\n"+ 
    //                 "-- Total orders\n"+
    //                 "(SELECT COUNT(entryno)\n"+ 
    //                  "FROM Sales_Information a\n"+
    //                  "JOIN LedgerNames b ON a.Customer = b.Ledcode\n"+ 
    //                  "WHERE a.Toname != 'Deleted'\n"+ 
    //                    "AND a.Customer != 39\n"+ 
    //                    "AND (AgentCode = @AgentCode OR AgentCode IN (SELECT pin_pincode FROM PinCodes WHERE pin_ledcode = @ledcode))\n"+ 
    //                    "AND MONTH(a.DDate) =  MONTH(GETDATE()) and YEAR(a.DDate) = YEAR(GETDATE())) AS 'Orders',\n"+
                    
    //                 "-- Total customers\n"+
    //                 "(SELECT COUNT(*)\n"+ 
    //                  "FROM (SELECT Customer\n"+ 
    //                        "FROM Sales_Information a\n"+
    //                        "JOIN LedgerNames b ON a.Customer = b.Ledcode\n"+ 
    //                        "WHERE a.Toname != 'Deleted'\n"+ 
    //                          "AND a.Customer != 39\n"+ 
    //                          "AND (AgentCode = @AgentCode OR AgentCode IN (SELECT pin_pincode FROM PinCodes WHERE pin_ledcode = @ledcode))\n"+ 
    //                          "AND MONTH(a.DDate) =  MONTH(GETDATE()) and YEAR(a.DDate) = YEAR(GETDATE())\n"+ 
    //                        "GROUP BY Customer) AS customer) AS 'Customers',\n"+
                    
    //                 "-- Total sales\n"+
    //                 "(SELECT CONVERT(DECIMAL(18, 2), ISNULL(SUM(grandtotal), 0))\n"+ 
    //                  "FROM Sales_Information a\n"+
    //                  "JOIN LedgerNames d ON a.Customer = d.Ledcode\n"+ 
    //                  "WHERE a.Toname != 'Deleted'\n"+ 
    //                    "AND a.Customer != 39\n"+ 
    //                    "AND (AgentCode = @AgentCode OR AgentCode IN (SELECT pin_pincode FROM PinCodes WHERE pin_ledcode = @ledcode))\n"+ 
    //                    "AND MONTH(a.DDate) =  MONTH(GETDATE()) and YEAR(a.DDate) = YEAR(GETDATE())) AS 'Sales',\n"+
            
    //                 "-- Total profit\n"+
    //                 "(SELECT SUM(profit) AS Profit FROM profit) AS 'Profit'\n"+
    //         "END\n"+
    //         "else if (select CustomerType from ledgernames where ledcode=@ledcode)='JS_MANAGER'\n" +
    //         "--JS_MANAGER\n" +
    //         " begin\n" +
    //         "             (select\n" +
    //         "                --------total orders\n" +
    //         "                (select count(entryno) from Sales_Information a, LedgerNames b   where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0) as 'Orders',\n" +
    //         "                --------total customers\n" +
    //         "                (select count(*) from (select Customer from Sales_Information a , LedgerNames b  where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0 group by customer) as customer) as 'Customers'\n" +
    //         "              )\n" +
    //         " end\n"+
    //         "else if (select CustomerType from ledgernames where ledcode=@ledcode)='TK_MANAGER'\n" +
    //         "--TK_MANAGER\n" +
    //         " begin\n" +
    //         "             (select\n" +
    //         "                --------total orders\n" +
    //         "                (select count(entryno) from Sales_Information a, LedgerNames b   where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0) as 'Orders',\n" +
    //         "                --------total customers\n" +
    //         "                (select count(*) from (select Customer from Sales_Information a , LedgerNames b  where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0 group by customer) as customer) as 'Customers'\n" +
    //         "              )\n" +
    //         " end\n"+
    //         "else if (select CustomerType from ledgernames where ledcode=@ledcode)='JS_EMPLOYEE'\n" +
    //         "--JS_EMPLOYEE\n" +
    //          " begin\n" +
    //         "              (select\n" +
    //          "                --------total orders\n" +
    //           "               (select count(entryno) from Sales_Information a, LedgerNames b   where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and Ledcode=@ledcode and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0) as 'Orders',\n" +
    //            "              --------total customers\n" +
    //             "             (select count(*) from (select Customer from Sales_Information a , LedgerNames b  where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and Ledcode=@ledcode and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0 group by customer) as customer) as 'Customers'\n" +
    //             "           )\n" +
    //           "end\n"+
    //           "else if (select CustomerType from ledgernames where ledcode=@ledcode)='TK_EMPLOYEE'\n" +
    //         "--TK_EMPLOYEE\n" +
    //          " begin\n" +
    //         "              (select\n" +
    //          "                --------total orders\n" +
    //           "               (select count(entryno) from Sales_Information a, LedgerNames b   where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and Ledcode=@ledcode and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0) as 'Orders',\n" +
    //            "              --------total customers\n" +
    //             "             (select count(*) from (select Customer from Sales_Information a , LedgerNames b  where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and Ledcode=@ledcode and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) >= 0 group by customer) as customer) as 'Customers'\n" +
    //             "           )\n" +
    //           "end\n"+
    //          "else if (select CustomerType from ledgernames where ledcode=@ledcode)='DEALER'\n"+
    //         "--Dealer\n"+
    //         " begin\n"+
            
    //         "             (select\n"+
    //         "                --------total orders\n"+
    //         "                (select count(entryno) from Sales_Information a, LedgerNames b   where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and MONTH(a.DDate) =  MONTH(GETDATE())) as 'Orders',\n"+
    //         "                --------total customers\n"+
    //         "                (select count(*) from (select Customer from Sales_Information a , LedgerNames b  where a.Customer = b.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and MONTH(a.DDate) = MONTH(GETDATE()) group by customer) as customer) as 'Customers',\n"+
    //         "                --------total sales\n"+
    //         "                (select convert(decimal(18, 2),(  ISNULL ( sum(grandtotal),0))) from Sales_Information a,LedgerNames d  where a.Customer = d.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and MONTH(a.DDate) =  MONTH(GETDATE())) as 'Sales',\n"+
    //         "                --------total profit\n"+
    //         "               (\n"+
    //         "               select convert(decimal(18, 2),(  ISNULL ( sum(b.Retail*b.Qty  -b.WsRate*b.Qty  ),0)))\n"+
    //         "               from Sales_Information a,sales_particulars b,stock c ,LedgerNames d  where a.entryno=b.entryno and a.type=b.stype and a.fyid=b.fyid and b.UniqueCode =c.Uniquecode and a.Customer = d.Ledcode AND a.Toname != 'Deleted' and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and MONTH(a.DDate) =  MONTH(GETDATE())) as 'Profit'\n"+
    //         "              )\n"+
    //         " end\n";
    //         // console.log(sqlQuery);
    //         var request = new sql.Request(conn);
    //         request.query(sqlQuery).then(function(recordset) {
    //             res.json(recordset.recordset);
    //             conn.close();
    //         }).catch(function(err) {
    //             conn.close();
    //             res.status(400).send(err);
    //         });
    //     }).catch(function(err) {
    //         conn.close();
    //         res.status(400).send(err);
    //     });
    // });

    // router.route('/dashboard/getTotalJs/:cId').get(function(req, res) {
    //     var conn = new sql.ConnectionPool(config);
    //     conn.connect().then(function() {
    //         var sqlQuery = "use " + req.params.cId + ";\n" +
    //             "declare @ledcode int =" + req.query.ledcode + ";\n" +
    //             "declare @AgentCode int =" + req.query.agentCode + ";\n" +
    //             "SELECT " +
    //             "SUM(a.Total) AS Sales " +
    //             "FROM " +
    //             "sales_particulars a " +
    //             "INNER JOIN Stock b ON a.uniquecode = b.uniquecode " +
    //             "INNER JOIN salesman c ON c.auto = b.stksalesman " +
    //             "INNER JOIN ledgernames d ON c.ledcode = d.ledcode AND d.ledcode = @ledcode " +
    //             "CROSS APPLY ( " +
    //             "SELECT " +
    //             "CASE " +
    //             "WHEN c.EmployeeSection = 'Employee' THEN Rate - b.branch " +
    //             "WHEN c.EmployeeSection = 'Store Manager' THEN Rate - (realprate + realprate * 18 / 100) " +
    //             "END AS Profit " +
    //             ") x; " +
    //             "SELECT " +
    //             "SUM(x.Profit) * MAX(commisionper) / 100 AS Commission " +
    //             "FROM " +
    //             "sales_particulars a " +
    //             "INNER JOIN Stock b ON a.uniquecode = b.uniquecode " +
    //             "INNER JOIN salesman c ON c.auto = b.stksalesman " +
    //             "INNER JOIN ledgernames d ON c.ledcode = d.ledcode AND d.ledcode = @ledcode " +
    //             "CROSS APPLY ( " +
    //             "SELECT " +
    //             "CASE " +
    //             "WHEN c.EmployeeSection = 'Employee' THEN Rate - b.branch " +
    //             "WHEN c.EmployeeSection = 'Store Manager' THEN Rate - (realprate + realprate * 18 / 100) " +
    //             "END AS Profit " +
    //             ") x; ";
    
    //         var request = new sql.Request(conn);
    //         request.query(sqlQuery).then(function(recordset) {
    //             var result = {
    //                 "Sales": recordset.recordsets[0][0].Sales,
    //                 "Commission": recordset.recordsets[1][0].Commission
    //             };
    //             res.json([result]);
    //             conn.close();
    //         }).catch(function(err) {
    //             conn.close();
    //             res.status(400).send(err);
    //         });
    //     }).catch(function(err) {
    //         conn.close();
    //         res.status(400).send(err);
    //     });
    // });
    router.route('/dashboard/getTotalJss/:cId').get(function(req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function() {
            var sqlQuery =  "use " + req.params.cId + ";\n" +
            "declare @ledcode int =" + req.query.ledcode + ";\n" +
            "declare @AgentCode int =" + req.query.agentCode + ";\n" +
                "select a.target as Commission, x.total as Sales " +
                "from targetsettings a " +
                "cross apply " +
                "( " +
                "    select ISNULL(SUM(total), 0) total from Sales_Information " +
                "    where ddate >= a.fromdate and ddate <= a.todate " +
                "    and salesman = a.salesman " +
                ") x, SalesMan b " +
                "where a.Salesman = b.Auto and b.LedCode = @ledcode " +
                "and convert(date, getdate()) >= fromdate and convert(date, getdate()) <= todate";
    
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function(recordset) {
                if (recordset.recordset.length === 0) {
                    // If no data is found, set Commission and Sale to 0
                    res.json([{ "Commission": 0, "Sales": 0 }]);
                } else {
                    // Rename target to Commission and total to Sales
                    var modifiedRecordset = recordset.recordset.map(function(record) {
                        return {
                            "Commission": record.Commission,
                            "Sales": record.Sales
                        };
                    });
                    res.json(modifiedRecordset);
                }
                conn.close();
            }).catch(function(err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function(err) {
            conn.close();
            res.status(400).send(err);
        });
    });
    
    
  router.route('/dashboard/CustomerList/:cId').get(function(req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function() {
            var sqlQuery ="use "+req.params.cId+";\n"+
            "declare @days int ="+req.query.days+";\n"+
            "declare @ledcode int ="+req.query.ledcode+";\n"+
            "declare @AgentCode int ="+req.query.agentCode+";\n"+
            " if(select CustomerType from ledgernames where ledcode=@ledcode)='AGENT'\n"+
            "--Agent\n"+
            " begin\n"+
            "    select b.LedName Customer from Sales_Information a , LedgerNames b  where a.Customer = b.Ledcode\n"+
            " and (AgentCode=@AgentCode or AgentCode in (select pin_pincode from PinCodes where pin_ledcode = @ledcode)) \n"+
            " and Customer !=39 and DATEDIFF(day,ddate,GETDATE()) between 0 and @days group by b.LedName;\n"+
            " end\n"+
            "else if (select CustomerType from ledgernames where ledcode=@ledcode)='DEALER'\n"+
            "--Dealer\n"+
            " begin\n"+
            "    select d.LedName Customer from Sales_Information a , LedgerNames d  where a.Customer = d.Ledcode and (Ledcode=@ledcode or AgentCode = @AgentCode) and Customer !=39 and DATEDIFF(day,a.ddate,GETDATE()) between 0 and @days group by d.LedName;\n"+
            " end";
            // console.log(sqlQuery);
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function(recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function(err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function(err) {
            conn.close();
            res.status(400).send(err);
        });
    });

    router.route('/dashboard/RecentOrders/:cId').get(function(req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function() {
            var sqlQuery = "use "+req.params.cId+";\n"+
            "declare @ledcode int ="+req.query.ledcode+";\n"+
            "declare @AgentCode int ="+req.query.agentCode+";\n"+
            " if(select CustomerType from ledgernames where ledcode=@ledcode)='AGENT'\n"+
            "--Agent\n"+
            " begin\n"+
            "    select top 10 itemname Title,Qty,Rate as Price from sales_particulars a,sales_information i,product_registration b,ledgernames c where i.entryno=a.entryno and i.type=a.Stype and b.slno=a.itemid and i.Customer=c.Ledcode and Customer !=39 and (c.AgentCode=@AgentCode or c.AgentCode in (select pin_pincode from PinCodes where pin_ledcode = @ledcode)) order by i.ddate desc\n"+
            " end\n"+
            "else if (select CustomerType from ledgernames where ledcode=@ledcode)='DEALER'\n"+
            "--Dealer\n"+
            " begin\n"+
            "    select top 10 itemname Title,Qty,Rate as Price from sales_particulars a,sales_information i,product_registration b,ledgernames c where i.entryno=a.entryno and i.type=a.Stype and b.slno=a.itemid and i.Customer=c.Ledcode and (c.Ledcode=@ledcode or c.AgentCode = @AgentCode) and Customer !=39 order by i.ddate desc\n"+
            " end\n"+
            "else if (select CustomerType from ledgernames where ledcode=@ledcode)='JS_EMPLOYEE'\n"+
            "--JS_EMPLOYEE\n"+
            " begin\n"+
            "    select top 10 itemname Title,Qty,Rate as Price from sales_particulars a,sales_information i,product_registration b,ledgernames c where i.entryno=a.entryno and i.type=a.Stype and b.slno=a.itemid and i.Customer=c.Ledcode and c.Ledcode=@ledcode and Customer !=39 order by i.ddate desc\n"+
            " end\n" +
            "else if (select CustomerType from ledgernames where ledcode=@ledcode)='TK_EMPLOYEE'\n"+
            "--TK_EMPLOYEE\n"+
            " begin\n"+
            "    select top 10 itemname Title,Qty,Rate as Price from sales_particulars a,sales_information i,product_registration b,ledgernames c where i.entryno=a.entryno and i.type=a.Stype and b.slno=a.itemid and i.Customer=c.Ledcode and c.Ledcode=@ledcode and Customer !=39 order by i.ddate desc\n"+
            " end\n" +
            "else if (select CustomerType from ledgernames where ledcode=@ledcode)='TK_MANAGER'\n"+
            "--TK_MANAGER\n"+
            " begin\n"+
            "    select top 10 itemname Title,Qty,Rate as Price from sales_particulars a,sales_information i,product_registration b,ledgernames c where i.entryno=a.entryno and i.type=a.Stype and b.slno=a.itemid and i.Customer=c.Ledcode and (c.Ledcode=@ledcode or c.AgentCode = @AgentCode) and Customer !=39 order by i.ddate desc\n"+
            " end\n" +
            "else if (select CustomerType from ledgernames where ledcode=@ledcode)='JS_MANAGER'\n"+
            "--JS_MANAGER\n"+
            " begin\n"+
            "    select top 10 itemname Title,Qty,Rate as Price from sales_particulars a,sales_information i,product_registration b,ledgernames c where i.entryno=a.entryno and i.type=a.Stype and b.slno=a.itemid and i.Customer=c.Ledcode and (c.Ledcode=@ledcode or c.AgentCode = @AgentCode) and Customer !=39 order by i.ddate desc\n"+
            " end";
            //  console.log(sqlQuery);

            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function(recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function(err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function(err) {
            conn.close();
            res.status(400).send(err);
        });
    });


    router.route('/dashboard/categorywisecommission/:cId').get(function(req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function() {
            // SQL query with the corrected format
            var sqlQuery = 
            "use JSRETAIL;\n"+
                "DECLARE @salesman INT = "+req.query.ledcode+";\n"+
    
                "SELECT dbo.fnGetOtherRegName(c.Catagory_id) AS Category,\n"+
                       "SUM(a.Total) AS [SalesAmount],\n"+
                       "x.Target,\n"+
                       "CASE\n"+
                           "WHEN SUM(a.Total) > x.Target THEN case when SUM(a.Profit) * x.Commision / 100 >0 then SUM(a.Profit) * x.Commision / 100 else 0 end \n"+
                           "ELSE 0\n"+
                       "END AS Commision\n"+
                "FROM Sales_Particulars a\n"+
                "JOIN Sales_Information b ON a.EntryNo = b.EntryNo AND a.FyID = b.FyID AND a.Stype = b.Type\n"+
                "JOIN Product_Registration c ON a.ItemID = c.slno\n"+
                "JOIN SalesMan d ON b.SalesMan = d.Auto\n"+
                "CROSS APPLY (\n"+
                    "SELECT [cwtCatagory] AS CATAGORY,\n"+
                    "[cwtCom] AS Commision,\n"+
                    "[cwtTarget] AS Target,\n"+
                    "cwtfromdate AS FromDate,\n"+
                    "cwttodate AS ToDate\n"+
                    "FROM CatagoryWiseTarget\n"+
                    "WHERE cwtSalesMan IN (SELECT AUTO FROM SALESMAN WHERE username = @salesman)\n"+
                    "AND CONVERT(DATE, GETDATE()) >= cwtfromdate\n"+
                    "AND CONVERT(DATE, GETDATE()) <= cwttodate\n"+
                    ") x\n"+
                    "WHERE d.username  = @salesman\n"+
                    "AND a.DDate BETWEEN x.FromDate AND x.ToDate\n"+
                    "AND x.CATAGORY = c.Catagory_id and  a.Total>10\n"+
                "GROUP BY c.Catagory_id, x.Target, x.Commision;"
            ;
    // console.log(sqlQuery);
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function(recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function(err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function(err) {
            conn.close();
            res.status(400).send(err);
        });
    });

    router.route('/dashboard/categorywisetk/:cId').get(function(req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function() {
            // SQL query with the corrected format
            var sqlQuery = 
            "use THOTTUKANNI_23;\n"+
                "DECLARE @salesman INT = "+req.query.ledcode+";\n"+
    
                "SELECT dbo.fnGetOtherRegName(c.Catagory_id) AS Category,\n"+
                       "SUM(a.Total) AS [SalesAmount],\n"+
                       "x.Target,\n"+
                       "CASE\n"+
                           "WHEN SUM(a.Total) > x.Target THEN case when SUM(a.Profit) * x.Commision / 100 >0 then SUM(a.Profit) * x.Commision / 100 else 0 end \n"+
                           "ELSE 0\n"+
                       "END AS Commision\n"+
                "FROM Sales_Particulars a\n"+
                "JOIN Sales_Information b ON a.EntryNo = b.EntryNo AND a.FyID = b.FyID AND a.Stype = b.Type\n"+
                "JOIN Product_Registration c ON a.ItemID = c.slno\n"+
                "JOIN SalesMan d ON b.SalesMan = d.Auto\n"+
                "CROSS APPLY (\n"+
                    "SELECT [cwtCatagory] AS CATAGORY,\n"+
                    "[cwtCom] AS Commision,\n"+
                    "[cwtTarget] AS Target,\n"+
                    "cwtfromdate AS FromDate,\n"+
                    "cwttodate AS ToDate\n"+
                    "FROM CatagoryWiseTarget\n"+
                    "WHERE cwtSalesMan IN (SELECT AUTO FROM SALESMAN WHERE username = @salesman)\n"+
                    "AND CONVERT(DATE, GETDATE()) >= cwtfromdate\n"+
                    "AND CONVERT(DATE, GETDATE()) <= cwttodate\n"+
                    ") x\n"+
                    "WHERE d.username  = @salesman\n"+
                    "AND a.DDate BETWEEN x.FromDate AND x.ToDate\n"+
                    "AND x.CATAGORY = c.Catagory_id and  a.Total>10\n"+
                "GROUP BY c.Catagory_id, x.Target, x.Commision;"
            ;
    // console.log(sqlQuery);
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function(recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function(err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function(err) {
            conn.close();
            res.status(400).send(err);
        });
    });

    router.route('/dashboard/summary/:cId').get(function(req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function() {
            // SQL query with the corrected format
            var sqlQuery = 
            "use JSRETAIL;\n"+
                "DECLARE @salesman INT = "+req.query.ledcode+";\n"+
                "SELECT d.Name AS [Name],\n"+
                "d.username AS [Ledcode],\n"+ 
                "dbo.MoneyToN(SUM(a.Total),2) AS [SaleAmount],\n"+
                "max(y.Target)Target,\n"+
                "dbo.MoneyToN((SUM(a.Total) / max(y.Target)) * 100 ,2) as [Goal]\n"+
                "FROM Sales_Particulars a\n"+
                "JOIN Sales_Information b ON a.EntryNo = b.EntryNo AND a.FyID = b.FyID AND a.Stype = b.Type\n"+
                "JOIN Product_Registration c ON a.ItemID = c.slno\n"+
                "JOIN SalesMan d ON b.SalesMan = d.Auto\n"+
                "CROSS APPLY (\n"+
                "SELECT\n"+ 
                "[cwtCatagory] AS CATAGORY,\n"+
                "cwtfromdate AS FromDate,\n"+
                "cwttodate AS ToDate\n"+
                "FROM\n"+ 
                "CatagoryWiseTarget\n"+
                "WHERE\n"+ 
                "cwtSalesMan = d.Auto\n"+
                "AND d.password = @salesman\n"+
                "AND CONVERT(DATE, GETDATE()) >= cwtfromdate\n"+
                "AND CONVERT(DATE, GETDATE()) <= cwttodate\n"+
                ") AS x\n"+
                "cross apply\n"+
                "(\n"+
                "select sum(cwtTarget) Target from CatagoryWiseTarget where cwtSalesMan = d.Auto  AND CONVERT(DATE, GETDATE()) >= cwtfromdate\n"+
                "AND CONVERT(DATE, GETDATE()) <= cwttodate\n"+ 
                ") as Y\n"+
                "WHERE d.password = @salesman AND a.DDate BETWEEN x.FromDate AND x.ToDate AND x.CATAGORY = c.Catagory_id\n"+
                "GROUP BY d.Name, d.username, d.Auto order by name ;"
           ;    
    console.log(sqlQuery);
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function(recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function(err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function(err) {
            conn.close();
            res.status(400).send(err);
        });
    });
    
    router.route('/dashboard/summarytk/:cId').get(function(req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function() {
            // SQL query with the corrected format
            var sqlQuery = 
            "use THOTTUKANNI_23;\n"+
                "DECLARE @salesman INT = "+req.query.ledcode+";\n"+
                "SELECT d.Name AS [Name],\n"+ 
                "d.username AS [Ledcode],\n"+ 
                "dbo.MoneyToN(SUM(a.Total),2) AS [SaleAmount],\n"+
                "max(y.Target)Target,\n"+
                "dbo.MoneyToN((SUM(a.Total) / max(y.Target)) * 100 ,2) as [Goal]\n"+
                "FROM Sales_Particulars a\n"+
                "JOIN Sales_Information b ON a.EntryNo = b.EntryNo AND a.FyID = b.FyID AND a.Stype = b.Type\n"+
                "JOIN Product_Registration c ON a.ItemID = c.slno\n"+
                "JOIN SalesMan d ON b.SalesMan = d.Auto\n"+
                "CROSS APPLY (\n"+
                "SELECT\n"+ 
                "[cwtCatagory] AS CATAGORY,\n"+
                "cwtfromdate AS FromDate,\n"+
                "cwttodate AS ToDate\n"+
                "FROM\n"+ 
                "CatagoryWiseTarget\n"+
                "WHERE\n"+ 
                "cwtSalesMan = d.Auto\n"+
                "AND d.password = @salesman\n"+
                "AND CONVERT(DATE, GETDATE()) >= cwtfromdate\n"+
                "AND CONVERT(DATE, GETDATE()) <= cwttodate\n"+
                ") AS x\n"+
                "cross apply\n"+
                "(\n"+
                "select sum(cwtTarget) Target from CatagoryWiseTarget where cwtSalesMan = d.Auto  AND CONVERT(DATE, GETDATE()) >= cwtfromdate\n"+
                "AND CONVERT(DATE, GETDATE()) <= cwttodate\n"+ 
                ") as Y\n"+
                "WHERE d.password = @salesman AND a.DDate BETWEEN x.FromDate AND x.ToDate AND x.CATAGORY = c.Catagory_id\n"+
                "GROUP BY d.Name, d.username, d.Auto order by name ;"
           ;    
    console.log(sqlQuery);
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function(recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function(err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function(err) {
            conn.close();
            res.status(400).send(err);
        });
    });
    

   router.route('/dashboard/TopCustomers/:cId').get(function(req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function() {
            var sqlQuery = "use "+req.params.cId+";\n"+
            "declare @ledcode int ="+req.query.ledcode+";\n"+
            "declare @AgentCode int ="+req.query.agentCode+";\n"+
            "if(select CustomerType from ledgernames where ledcode=@ledcode)='AGENT'\n"+
            "--Agent\n"+
            "begin\n"+
            "        select top 10 ledname Name from (select Customer from Sales_Information i,LedgerNames j where (AgentCode=@AgentCode or AgentCode in (select pin_pincode from PinCodes where pin_ledcode = @ledcode)) and i.Customer=j.Ledcode and Customer !=39 and customer !=@ledcode group by Customer having COUNT (*) >1)a,LedgerNames b where (AgentCode=@AgentCode or AgentCode in (select pin_pincode from PinCodes where pin_ledcode = @ledcode)) and a.customer=b.Ledcode and Customer !=39 and b.ledcode !=@Ledcode \n"+
            "end\n"+
            "else if (select CustomerType from ledgernames where ledcode=@ledcode)='DEALER'\n"+
            "--Dealer\n"+
            "begin\n"+
            "    select top 10 ledname Name from (select Customer from Sales_Information i,LedgerNames j where (Ledcode=@ledcode or AgentCode = @AgentCode) and i.Customer=j.Ledcode and Customer !=39 and customer !=@ledcode group by Customer having COUNT (*) >1)a,LedgerNames b where (Ledcode=@ledcode or AgentCode = @AgentCode) and a.customer=b.Ledcode and Customer !=39\n"+
            "end";

            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function(recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function(err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function(err) {
            conn.close();
            res.status(400).send(err);
        });
    });

    router.route('/dashboard/OrderRevenue/:cId').get(function(req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function() {
            var sqlQuery = "use "+req.params.cId+";\n"+
            "declare @ledcode int ="+req.query.ledcode+";\n"+
            "declare @AgentCode int ="+req.query.agentCode+";\n"+
            " begin \n"+
            "   if(select CustomerType from ledgernames where ledcode=@ledcode)='AGENT'\n"+
            " --Agent\n"+
            " begin\n"+
            "    select CONVERT(VARCHAR(20), b.DDate, 105) DDate,\n"+
            "               convert(decimal(18, 2),(ISNULL ( sum(c.Retail*b.Qty  -c.spretail*b.Qty  ),0))) Profit\n"+
            "             from Sales_Information a,sales_particulars b,stock c ,LedgerNames d  where a.entryno=b.entryno and a.type = b.stype and a.fyid=b.fyid and b.UniqueCode =c.Uniquecode and a.Customer = d.Ledcode and Customer !=39 and (d.AgentCode=@AgentCode or d.AgentCode in (select pin_pincode from PinCodes where pin_ledcode = @ledcode)) and DATEDIFF(day,a.ddate,GETDATE()) between 0 and 10 \n"+
            "             group by b.DDate;\n"+
            " end\n"+
            " else if (select CustomerType from ledgernames where ledcode=@ledcode)='DEALER'\n"+
            " --Dealer\n"+
            " begin\n"+
            "    select CONVERT(VARCHAR(20), b.DDate, 105) DDate,\n"+
            "               convert(decimal(18, 2),(ISNULL ( sum(c.Retail*b.Qty  -c.WsRate*b.Qty  ),0))) Profit\n"+
            "             from Sales_Information a,sales_particulars b,stock c ,LedgerNames d  where a.entryno=b.entryno and a.type = b.stype and a.fyid=b.fyid and b.UniqueCode =c.Uniquecode and a.Customer = d.Ledcode and Customer !=39 and (d.Ledcode=@ledcode or d.AgentCode = @AgentCode) and DATEDIFF(day,a.ddate,GETDATE()) between 0 and 10 \n"+
            "             group by b.DDate;\n"+
            " end\n"+
            "end\n";
            // console.log(sqlQuery);
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function(recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function(err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function(err) {
            conn.close();
            res.status(400).send(err);
        });
    });

    router.route('/dashboard/OrderRevenuejs/:cId').get(function(req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function() {
            var sqlQuery = "use "+req.params.cId+";\n"+
                "declare @ledcode int =" + req.query.ledcode + ";\n" +
                "declare @AgentCode int =" + req.query.agentCode + ";\n" +
                " begin \n" +
                "   if(select CustomerType from ledgernames where ledcode=@ledcode) in ('Js_MANAGER','Js_EMPLOYEE','TK_MANAGER','TK_EMPLOYEE')\n" +
                " begin\n" +
                "SELECT top 7\n" +
                "   convert(varchar(10) , a.DDate, 103) as Date,\n" +
                "   (x.Profit * c.commisionper / 100) as Commision\n" +
                "FROM\n" +
                "    sales_particulars a\n" +
                "    INNER JOIN Stock b ON a.uniquecode = b.uniquecode\n" +
                "    INNER JOIN salesman c  ON c.auto = b.stksalesman inner join  ledgernames d on c.ledcode = d.ledcode and d.ledcode = @ledcode\n" +
                "    CROSS APPLY (\n" +
                "        SELECT\n" +
                "            CASE\n" +
                "                WHEN c.EmployeeSection = 'Employee' THEN Rate - b.branch\n" +
                "                WHEN c.EmployeeSection = 'Store Manager' THEN Rate - (realprate + realprate * 18 / 100)\n" +
                "            END AS Profit\n" +
                "   ) x\n" +
                "  group by a.DDate,x.Profit ,commisionper\n" + // Grouping added as per the query modification
                " end\n" +
                "end";
    
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function(recordset) {
                res.json(recordset.recordset);
                conn.close();
            }).catch(function(err) {
                conn.close();
                res.status(400).send(err);
            });
        }).catch(function(err) {
            conn.close();
            res.status(400).send(err);
        });
    });
    


}