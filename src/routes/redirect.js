const express = require('express');
const links = require('../links');
const { ApiError } = require('../errors');

const router = express.Router();

router.get('/:code', async (req, res) => {
  const url = await links.registerClick(req.params.code);
  if (!url) {
    throw new ApiError(404, 'NOT_FOUND', `Посилання "${req.params.code}" не знайдено`);
  }
  res.redirect(302, url);
});

module.exports = router;