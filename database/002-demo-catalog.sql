-- Isolated development catalog. Never writes to ERP tables.
USE [EmpireMarketing];
GO
IF SCHEMA_ID('demo') IS NULL EXEC('CREATE SCHEMA demo');
GO
IF OBJECT_ID('demo.Categories') IS NULL
CREATE TABLE demo.Categories (Id int PRIMARY KEY, Name nvarchar(100) NOT NULL);
IF OBJECT_ID('demo.Products') IS NULL
CREATE TABLE demo.Products (
 ID int PRIMARY KEY, ItemName nvarchar(200) NOT NULL, CategoryId int NOT NULL,
 Description nvarchar(500), MRP decimal(10,2) NOT NULL, Qty int NOT NULL,
 Image nvarchar(200), FOREIGN KEY(CategoryId) REFERENCES demo.Categories(Id)
);
IF OBJECT_ID('demo.Documents') IS NULL
CREATE TABLE demo.Documents (Id int IDENTITY PRIMARY KEY, Kind nvarchar(30) NOT NULL,
 Customer nvarchar(100) NOT NULL, Payload nvarchar(max) NOT NULL, CreatedAt datetime2 DEFAULT SYSUTCDATETIME());
GO
IF NOT EXISTS (SELECT 1 FROM demo.Categories)
INSERT demo.Categories VALUES (1,'Electrical'),(2,'Irrigation'),(3,'Plumbing'),(4,'Agriculture');
IF NOT EXISTS (SELECT 1 FROM demo.Products)
INSERT demo.Products VALUES
(90001,'Industrial Power Plug',1,'16A · 3 pin · durable industrial connector',240,45,'/demo/90001.jpg'),
(90002,'Digital Panel Voltmeter',1,'AC 220V · clear LED display · panel mount',180,32,'/demo/90002.jpg'),
(90003,'Copper Cable Lugs',1,'Copper · crimp connection · pack of 10',120,80,'/demo/90003.jpg'),
(90004,'Extension Board',1,'4 outlets · 2 metre cable · indoor use',450,24,'/demo/90004.jpg'),
(90005,'Adjustable Dripper',2,'Adjustable flow · 4 mm inlet · pack of 10',150,100,'/demo/90005.jpg'),
(90006,'Garden Sprinkler',2,'Garden irrigation · adjustable spray',350,38,'/demo/90006.jpg'),
(90007,'Drip Irrigation Pipe',2,'16 mm · flexible irrigation pipe · 50 m roll',850,20,'/demo/90007.jpg'),
(90008,'Brass Hose Connector',3,'Brass construction · 1/2 inch fitting',95,75,'/demo/90008.jpg'),
(90009,'PVC Ball Valve',3,'25 mm · manual water flow control',110,64,'/demo/90009.jpg'),
(90010,'Waste Coupling',3,'Stainless steel · sink fitting',175,40,'/demo/90010.jpg'),
(90011,'Agricultural Shade Net',4,'Green shade net · sample 3 x 5 m pack',750,18,'/demo/90011.jpg'),
(90012,'Mulching Sheet',4,'Crop protection · sample 1 m x 20 m roll',650,22,'/demo/90012.jpg');
GO
