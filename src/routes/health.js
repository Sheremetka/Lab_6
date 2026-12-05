const express = require('express');
const { db } = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    await db.one('SELECT 1');
    res.json({ status: 'ok', database: 'up' });
  } catch (err) {
    console.error('Health check: база даних недоступна:', err.message);
    res.status(503).json({ status: 'error', database: 'down' });
  }
});

module.exports = router;