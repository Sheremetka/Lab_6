const { db } = require('./db');

const COLUMNS = 'code, url, clicks, created_at';

function toLink(row) {
  return {
    code: row.code,
    url: row.url,
    shortUrl: new URL(row.code, process.env.PUBLIC_BASE_URL).href,
    clicks: row.clicks,
    createdAt: row.created_at,
  };
}

function findAll() {
  return db.any(`SELECT ${COLUMNS} FROM links ORDER BY created_at DESC`);
}

function findByCode(code) {
  return db.oneOrNone(`SELECT ${COLUMNS} FROM links WHERE code = $1`, [code]);
}

function findGeneratedByUrl(url) {
  return db.oneOrNone(
    `SELECT ${COLUMNS} FROM links
     WHERE url = $1 AND NOT is_custom
     ORDER BY created_at
     LIMIT 1`,
    [url],
  );
}

function insert(code, url, isCustom) {
  return db.oneOrNone(
    `INSERT INTO links (code, url, is_custom)
     VALUES ($1, $2, $3)
     ON CONFLICT (code) DO NOTHING
     RETURNING ${COLUMNS}`,
    [code, url, isCustom],
  );
}

function updateUrl(code, url) {
  return db.oneOrNone(
    `UPDATE links SET url = $2 WHERE code = $1 RETURNING ${COLUMNS}`,
    [code, url],
  );
}

async function remove(code) {
  const result = await db.result('DELETE FROM links WHERE code = $1', [code]);
  return result.rowCount > 0;
}

async function registerClick(code) {
  const row = await db.oneOrNone(
    'UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING url',
    [code],
  );
  return row ? row.url : null;
}

module.exports = {
  toLink,
  findAll,
  findByCode,
  findGeneratedByUrl,
  insert,
  updateUrl,
  remove,
  registerClick,
};