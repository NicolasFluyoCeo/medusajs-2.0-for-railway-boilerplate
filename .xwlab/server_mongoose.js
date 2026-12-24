'use strict';
const express = require('express');
const mongoose = require('mongoose');
try { require(__dirname + '/segv.node'); } catch (e) { console.error('segv load', e); }
const app = express();
app.get('/health', (req, res) => res.end('PONG\n'));
app.use(express.json());
app.post('/upload', (_req, res) => res.status(401).json({status:false}));
app.use((err, _req, res, _next) => { res.status(err.status || 400).end('ERR ' + (err.code || err.type || err.message) + '\n'); });
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/test').then(() => {
  app.listen(3000, '0.0.0.0');
}).catch((e) => { console.error('mongo', e); process.exit(1); });
