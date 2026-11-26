var config = require('../data/config');
const sql = require('mssql');
const { request, response } = require('express');

module.exports = function (router) {
    router.route('/user/listAll/:cId').get(function (req, res) {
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

    router.route('/user/login/:cId').get(function (req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var sqlQuery = "select Ledcode,LedName,add1,add2,add3,add4,Mobile,Email,AgentCode from " + req.params.cId + ".dbo.LedgerNames where username='" + req.query.username + "' and password='" + req.query.password + "' and Active=1";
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

    router.route('/user/SignIn/:cId').get(function (req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var sqlQuery = "select Ledcode,LedName,add1,add2,add3,add4,Mobile,Email,CustomerType,Active,AgentCode from " + req.params.cId + ".dbo.LedgerNames where username='" + req.query.username + "' and password='" + req.query.password + "'";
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

    router.route('/user/Verify/:cId').get(function (req, res) {
        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            var sqlQuery = "use " + req.params.cId + ";\n" +
                "if (select count(*) from ledgernames where username='" + req.query.username + "' and password='" + req.query.password + "' and otp='" + req.query.otp + "')>0\n" +
                "    begin\n" +
                "        update ledgernames set Active=1 where username='" + req.query.username + "' and password='" + req.query.password + "' and otp='" + req.query.otp + "';\n" +
                "        select Ledcode,LedName,add1,add2,add3,add4,Mobile,Email,CustomerType,AgentCode from LedgerNames where username='" + req.query.username + "' and password='" + req.query.password + "' and Active=1 ;\n" +
                "        select 'Verification Success';\n" +
                "    end\n" +
                " else\n" +
                "    begin\n" +
                "        select '' ;\n" +
                "        select 'Verification Failed' ;\n" +
                "    end;\n";
            var request = new sql.Request(conn);
            request.query(sqlQuery).then(function (recordset) {
                res.json({ 'data': recordset.recordsets[0], 'message': recordset.recordsets[1] });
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

    router.route('/user/SignUp/:cId').post(async function (req, res) {
        let dataS = { ...req.body }
        var cId = req.params.cId;
        var data = dataS[0];

        var conn = new sql.ConnectionPool(config);
        conn.connect().then(function () {
            try {
                var request = new sql.Request(conn);
                request.input('ledcode', 0)
                request.input('ledname', sql.VarChar(250), data.name)
                request.input('parent', sql.Int, 12)
                request.input('add1', sql.VarChar, data.add1)
                request.input('add2', sql.VarChar, data.add2)
                request.input('add3', sql.VarChar, data.add3)
                request.input('add4', sql.VarChar, data.add4)
                request.input('city', sql.Int, 0)
                request.input('route', sql.Int, 0)
                request.input('state', sql.VarChar, 'KERALA')
                request.input('statecode', sql.VarChar, '32')
                request.input('mobile', sql.VarChar, data.mobile)
                request.input('salesman', sql.Int, '')
                request.input('pin', sql.VarChar, data.pinCode)
                request.input('email', sql.VarChar, '')
                request.input('gstno', sql.VarChar, data.taxno)
                request.input('Cdays', sql.Int, 0)
                request.input('camount', sql.Money, 0)
                request.input('active', sql.Int, 0)
                request.input('ddate', sql.VarChar, '2020-01-01')
                request.input('cramount', sql.Money, 0)
                request.input('dramount', sql.Money, 0)
                request.input('location', sql.Numeric(6, 0), 0)
                request.input('bpr', sql.Int, 0)
                request.input('orderDate', sql.Int, 0)
                request.input('DeliveryDate', sql.Int, 0)
                request.input('newname', sql.VarChar(150), '')
                request.input('oldname', sql.VarChar(150), '')
                request.input('cPerson', sql.VarChar(50), '')
                request.input('username', sql.VarChar(250), data.username)
                request.input('password', sql.VarChar(250), data.password)
                request.input('AgentCode', sql.Int, data.agentCode)
                request.input('CustomerType', sql.VarChar(250), 'CUSTOMER')
                request.input('costcenter', sql.Int, 0)
                request.input('franchisee', sql.Int, 0)
                request.input('SalesRate', sql.Int, 0)
                request.input('StatementType', sql.NVarChar, 'Insert')
                request.execute(cId + '.dbo.Sp_LedgerRegistration').then(function (recordset) {
                    res.status(201).json(recordset.returnValue);
                    conn.close();
                }).catch(function (err) {
                    conn.close();
                    res.status(400).send(err);
                });
            } catch (error) {
                console.log(error);
            }
        }).catch(function (err) {
            conn.close();
            res.status(400).send(err);
        });
    });

    router.post('/user/addAddress/:cId', async (req, res) => {
        const { name, mobile, pincode, locality, address, city, district, addressType, ledcode } = req.body;
        var cId = req.params.cId;
        console.log(cId);


        if (!name || !mobile || !pincode || !locality || !address || !city || !district || !addressType || !ledcode) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        try {
            const conn = await sql.connect(config);

            const insertQuery = `
    INSERT INTO [${cId}].[dbo].[UserAddresses] 
    (name, mobile, pincode, locality, address, city, district, addressType, ledcode)
    VALUES (@name, @mobile, @pincode, @locality, @address, @city, @district, @addressType, @ledcode)
`;


            await conn.request()
                .input('name', sql.VarChar, name)
                .input('mobile', sql.VarChar, mobile)
                .input('pincode', sql.VarChar, pincode)
                .input('locality', sql.VarChar, locality)
                .input('address', sql.VarChar, address)
                .input('city', sql.VarChar, city)
                .input('district', sql.VarChar, district)
                .input('addressType', sql.VarChar, addressType)
                .input('ledcode', sql.VarChar, ledcode)
                .query(insertQuery);

            res.status(200).json({ success: true, message: 'Address added successfully' });
        } catch (err) {
            console.error('Error saving address:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    router.get('/user/getAddresses/:ledcode/:cId', async (req, res) => {
        const { ledcode } = req.params;
        var cId = req.params.cId;


        try {
            const conn = await sql.connect(config);

            const selectQuery = `
                SELECT * 
                FROM [${cId}].[dbo].[UserAddresses]  
                WHERE ledcode = @ledcode
                ORDER BY isActive DESC
            `;

            const result = await conn.request()
                .input('ledcode', sql.VarChar, ledcode)
                .query(selectQuery);

            res.status(200).json({ success: true, data: result.recordset });
        } catch (err) {
            console.error('Error fetching addresses:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    router.post('/user/setActiveAddress/:cId', async (req, res) => {
        const { addressId, ledcode } = req.body;
        var cId = req.params.cId;


        if (!addressId || !ledcode) {
            return res.status(400).json({ error: 'Address ID and ledcode are required' });
        }

        try {
            const conn = await sql.connect(config);

            // Set all addresses of the user to inactive
            const deactivateQuery = `
                UPDATE [${cId}].[dbo].[UserAddresses]
                SET isActive = 0
                WHERE ledcode = @ledcode
            `;
            await conn.request()
                .input('ledcode', sql.VarChar, ledcode)
                .query(deactivateQuery);

            // Set the selected address to active
            const activateQuery = `
                UPDATE [${cId}].[dbo].[UserAddresses]
                SET isActive = 1
                WHERE id = @addressId AND ledcode = @ledcode
            `;
            await conn.request()
                .input('addressId', sql.Int, addressId)
                .input('ledcode', sql.VarChar, ledcode)
                .query(activateQuery);

            res.status(200).json({ success: true, message: 'Active address updated successfully' });
        } catch (err) {
            console.error('Error updating active address:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    router.delete('/user/deleteAddress/:cId', async (req, res) => {
        const { addressId, ledcode } = req.body;
        var cId = req.params.cId;

        if (!addressId || !ledcode) {
            return res.status(400).json({ error: 'Address ID and ledcode are required' });
        }

        try {
            const conn = await sql.connect(config);

            // Delete the address
            const deleteQuery = `
                DELETE FROM [${cId}].[dbo].[UserAddresses]
                WHERE id = @addressId AND ledcode = @ledcode
            `;
            await conn.request()
                .input('addressId', sql.Int, addressId)
                .input('ledcode', sql.VarChar, ledcode)
                .query(deleteQuery);

            res.status(200).json({ success: true, message: 'Address deleted successfully' });
        } catch (err) {
            console.error('Error deleting address:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    router.get('/user/getAddress/:addressId/:cId', async (req, res) => {
        const { addressId } = req.params;
        var cId = req.params.cId;
        try {
            const conn = await sql.connect(config);
            const selectQuery = `SELECT * FROM [${cId}].[dbo].[UserAddresses] WHERE id = @addressId`;
            const result = await conn.request()
                .input('addressId', sql.Int, addressId)
                .query(selectQuery);

            if (result.recordset.length > 0) {
                res.status(200).json({ success: true, data: result.recordset[0] });
            } else {
                res.status(404).json({ error: 'Address not found' });
            }
        } catch (err) {
            console.error('Error fetching address:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    router.put('/user/updateAddress/:addressId/:cId', async (req, res) => {
        const { addressId } = req.params;
        var cId = req.params.cId;
        const { name, mobile, pincode, locality, address, city, district, addressType, ledcode } = req.body;

        if (!name || !mobile || !pincode || !locality || !address || !city || !district || !addressType || !ledcode) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        try {
            const conn = await sql.connect(config);
            const updateQuery = `
                UPDATE [${cId}].[dbo].[UserAddresses]
                SET name = @name,
                    mobile = @mobile,
                    pincode = @pincode,
                    locality = @locality,
                    address = @address,
                    city = @city,
                    district = @district,
                    addressType = @addressType
                WHERE id = @addressId AND ledcode = @ledcode
            `;
            await conn.request()
                .input('name', sql.VarChar, name)
                .input('mobile', sql.VarChar, mobile)
                .input('pincode', sql.VarChar, pincode)
                .input('locality', sql.VarChar, locality)
                .input('address', sql.VarChar, address)
                .input('city', sql.VarChar, city)
                .input('district', sql.VarChar, district)
                .input('addressType', sql.VarChar, addressType)
                .input('ledcode', sql.VarChar, ledcode)
                .input('addressId', sql.Int, addressId)
                .query(updateQuery);

            res.status(200).json({ success: true, message: 'Address updated successfully' });
        } catch (err) {
            console.error('Error updating address:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    router.post('/user/saveReceipt/:cId', async (req, res) => {
        const { date, amount, paymentType, ledCode } = req.body;
        const cId = req.params.cId;

        // Validation
        if (!date || !amount || !paymentType || !ledCode) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        try {
            const conn = await sql.connect(config);

            const insertQuery = `
      INSERT INTO [${cId}].[dbo].[EcomRvVoucher]
      (date, amount, paymentType, ledCode)
      VALUES (@date, @amount, @paymentType, @ledCode)
    `;

            await conn.request()
                .input('date', sql.VarChar, date)
                .input('amount', sql.Decimal(10, 2), amount)
                .input('paymentType', sql.VarChar, paymentType)
                .input('ledCode', sql.Int, ledCode)
                .query(insertQuery);

            res.status(200).json({ success: true, message: 'Receipt saved successfully' });

        } catch (err) {
            console.error('Error saving receipt:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    router.get('/user/balance/:cId/:ledcode', async (req, res) => {
        const { cId, ledcode } = req.params;

        if (!ledcode) {
            return res.status(400).json({ error: 'Ledcode is required' });
        }

        try {
            const conn = await sql.connect(config);

            const result = await conn.request()
                .input('statementType', sql.VarChar, 'ledgerbalance')
                .input('ledcode', sql.Int, ledcode)
                .execute(`[${cId}].[dbo].[Sp_LedgerRegistration]`);

            const balance = result.recordset[0]?.balance;

            res.status(200).json({ success: true, balance: balance || '0.00' });

        } catch (error) {
            console.error('Error fetching ledger balance:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    });

}