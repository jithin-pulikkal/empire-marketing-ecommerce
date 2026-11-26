require('dotenv').config({path: require('path').join(__dirname, '.env')});
const express = require('express');
const cors = require('cors');
const app = express();
const {installAuth, requireAdmin, trustedMutation} = require('../server-shared/admin-auth');

const origins = (process.env.CORS_ORIGINS || '').split(',').map(v => v.trim()).filter(Boolean);
if (process.env.NODE_ENV !== 'production') {
  origins.push('http://localhost:3000', 'http://127.0.0.1:3000');
}

app.use(cors({origin: origins, credentials: true}));
app.use(express.json());

// Install admin authentication (/admin/login, /admin/session, /admin/logout)
installAuth(app);

// Public health check
app.get('/health', require('./controllers/healthController'));
app.get('/', (req, res) => res.redirect('/health'));

// Mount canonical ERP catalog and commerce routes
const catalogRouter = require('./routes/catalog');
app.use('/api/onlineorder/admin-workspace', require('./routes/adminWorkspace'));
app.use('/api/onlineorder', catalogRouter);

// Aliases for direct convenience
app.use('/catalog', catalogRouter);
app.get('/product-image/:id', (req, res) => res.redirect('/api/onlineorder/product-image/' + req.params.id));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('API Error:', err.message);
  res.status(500).json({
    success: false,
    message: 'An unexpected error occurred. Please try again.'
  });
});

const PORT = Number(process.env.PORT || 4000);
if (require.main === module) {
  app.listen(PORT, '127.0.0.1', () => {
    console.log(`Empire ERP API running on http://127.0.0.1:${PORT}`);
  });
}

module.exports = app;
