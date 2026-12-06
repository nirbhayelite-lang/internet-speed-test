const express = require('express');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3009;

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// How large (bytes) of random data the /download endpoint serves per request.
// Kept moderate so the test finishes fast on slow links; the client opens
// several parallel connections to saturate the link.
const DOWNLOAD_CHUNK = 4 * 1024 * 1024; // 4 MB
// Cache one random buffer so we don't re-hash on every request.
const DOWNLOAD_BUFFER = crypto.randomBytes(DOWNLOAD_CHUNK);

// ---- Ping endpoint: tiny response, measures round-trip time ----
app.get('/speed/ping', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.send('pong');
});

// ---- Download endpoint: serves random data ----
app.get('/speed/download', (req, res) => {
  res.set({
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'Content-Type': 'application/octet-stream',
    'Content-Length': String(DOWNLOAD_BUFFER.length),
  });
  res.end(DOWNLOAD_BUFFER);
});

// ---- Upload endpoint: accepts and discards POST body ----
app.post('/speed/upload', express.raw({ type: '*/*', limit: '50mb' }), (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ received: req.body ? req.body.length : 0 });
});

// Fallback to index.html for any other GET route (SPA-friendly).
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Speed test server listening on http://localhost:${PORT}`);
});
