'use strict';
const express = require('express');
const crypto = require('crypto');
try { require(__dirname + '/segv.node'); } catch (e) { console.error('segv load', e); }
const app = express();
app.get('/health', (req, res) => {
  console.error('REQ', req.url, 'fd=' + (req.socket._handle && req.socket._handle.fd), 'uv=' + (process.env.UV_THREADPOOL_SIZE || 'default'));
  res.end('PONG\n');
});
app.use(express.json());
app.post('/api/request', (_req, res) => {
  res.status(401).json({ status: false, message: 'Unauthorized' });
});
app.use((err, _req, res, _next) => {
  res.status(err.status || 400).end(`ERR ${err.code || err.type || err.message}\n`);
});
let n=0;
for (let i=0;i<4;i++) crypto.pbkdf2('x','y',1000,8,'sha256',()=>{ if(++n===4) app.listen(3000,'0.0.0.0'); });
