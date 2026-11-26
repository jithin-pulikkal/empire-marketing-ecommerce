const {createProxyMiddleware} = require('http-proxy-middleware');

// Same-origin requests keep admin cookies working on localhost and 127.0.0.1.
module.exports = function setupProxy(app) {
  const onError = (error, req, res) => {
    res.writeHead(503, {'Content-Type': 'application/json'});
    res.end(JSON.stringify({message: 'The local API is unavailable. Start the backend and media-api services.'}));
  };
  app.use('/api', createProxyMiddleware({target: 'http://127.0.0.1:4000', onError}));
  app.use('/media', createProxyMiddleware({
    target: 'http://127.0.0.1:8090', pathRewrite: {'^/media': ''}, onError,
    onProxyRes(response) {
      const location = response.headers.location;
      if (location && location.startsWith('/') && !location.startsWith('/media/')) response.headers.location = '/media' + location;
    }
  }));
};
