const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
const multer = require('multer');
const path = require('path');

var port = process.env.PORT || 8091;

app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true, parameterLimit: 50000 }));


// Set up multer for handling file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const itemId = req.params.itemId;
        const fileName = `${itemId}`; // Save the image as JPEG
        cb(null, fileName);
    },
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 2 * 1024 * 1024 },
});

// Serve static files from the 'uploads' folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.post('/upload-image/:itemId', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded or file size exceeds 2MB.');
    }

    // Image uploaded successfully and saved as JPEG
    res.status(200).send(`Image uploaded successfully with the name: ${req.file.filename}`);
});
app.listen(port, () => {
    console.log('Event API is running at ' + port);
});

var router = require('./onlineorder/routes')();
app.use('/api/onlineorder', router);
