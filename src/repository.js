// Усі SQL-запити до таблиці links
const { db } = require('./db');

const COLUMNS = 'code, url, clicks, created_at';

module.exports = {
  // Повертає створений рядок або null, якщо код уже зайнятий
  insert(code, url) {
    return db.oneOrNone(
      `INSERT INTO links (code, url) VALUES ($1, $2)
       ON CONFLICT (code) DO NOTHING
       RETURNING ${COLUMNS}`,
      [code, url]
    );
  },
  findByCode(code) {
    return db.oneOrNone(`SELECT ${COLUMNS} FROM links WHERE code = $1`, [code]);
  },
  list(limit, offset) {
    return db.task(async (t) => {
      const items = await t.any(
        `SELECT ${COLUMNS} FROM links ORDER BY created_at DESC, code LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
      const { count } = await t.one('SELECT count(*)::int AS count FROM links');
      return { items, total: count };
    });
  },
  updateUrl(code, url) {
    return db.oneOrNone(
      `UPDATE links SET url = $2 WHERE code = $1 RETURNING ${COLUMNS}`,
      [code, url]
    );
  },
  remove(code) {
    return db.result('DELETE FROM links WHERE code = $1', [code], (r) => r.rowCount);
  },
  // Атомарно збільшує лічильник і повертає адресу (або null)
  registerClick(code) {
    return db.oneOrNone(
      'UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING url',
      [code]
    );
  },
  ping() {
    return db.one('SELECT 1 AS ok');
  },
};
