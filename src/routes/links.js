const express = require('express');
const links = require('../links');
const { ApiError } = require('../errors');
const { requireJson } = require('../middleware');
const { generateCode } = require('../shortcode');
const { checkBody, validateTargetUrl, validateAlias } = require('../validation');

const router = express.Router();

const MAX_GENERATE_ATTEMPTS = 5;

function serviceHosts(req) {
  return [new URL(process.env.PUBLIC_BASE_URL).host, req.get('host')];
}

function linkNotFound(code) {
  return new ApiError(404, 'NOT_FOUND', `Посилання "${code}" не знайдено`);
}

async function createWithGeneratedCode(url) {
  for (let attempt = 0; attempt < MAX_GENERATE_ATTEMPTS; attempt++) {
    const row = await links.insert(generateCode(), url, false);
    if (row) return row;
  }
  throw new Error(`Не вдалося згенерувати унікальний код за ${MAX_GENERATE_ATTEMPTS} спроб`);
}

router.route('/')
  .get(async (req, res) => {
    const rows = await links.findAll();
    res.json(rows.map(links.toLink));
  })
  .post(requireJson, async (req, res) => {
    checkBody(req.body, ['url', 'alias']);
    const url = validateTargetUrl(req.body.url, serviceHosts(req));

    let row;
    if (req.body.alias !== undefined) {
      const alias = validateAlias(req.body.alias);
      row = await links.insert(alias, url, true);
      if (!row) {
        throw new ApiError(409, 'ALIAS_TAKEN', `Alias "${alias}" уже зайнятий`);
      }
    } else {
      const existing = await links.findGeneratedByUrl(url);
      if (existing) {
        return res.status(200).json(links.toLink(existing));
      }
      row = await createWithGeneratedCode(url);
    }

    res
      .status(201)
      .location(`/api/links/${row.code}`)
      .json(links.toLink(row));
  });

router.route('/:code')
  .get(async (req, res) => {
    const row = await links.findByCode(req.params.code);
    if (!row) throw linkNotFound(req.params.code);
    res.json(links.toLink(row));
  })
  .patch(requireJson, async (req, res) => {
    checkBody(req.body, ['url']);
    const url = validateTargetUrl(req.body.url, serviceHosts(req));
    const row = await links.updateUrl(req.params.code, url);
    if (!row) throw linkNotFound(req.params.code);
    res.json(links.toLink(row));
  })
  .delete(async (req, res) => {
    const deleted = await links.remove(req.params.code);
    if (!deleted) throw linkNotFound(req.params.code);
    res.sendStatus(204);
  });

module.exports = router;