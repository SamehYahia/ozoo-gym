// ترحيل قاعدة البيانات خطوة مستقلة عن تشغيل التطبيق:
// شغّلها مرة قبل أول تشغيل (`npm run migrate`)، وفي الكلاستر شغّلها كخطوة/Job
// منفصل قبل نشر نسخة جديدة، بدل ما كل بود يبني الجداول وهو بيقلع.
import pg from 'pg';
import { migrate } from './db.js';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://localhost:5432/ozoo',
});

try {
  await migrate(pool);
  const ex = (await pool.query('SELECT count(*)::int c FROM exercises')).rows[0].c;
  console.log(`migrate OK (exercises: ${ex})`);
} catch (e) {
  console.error(`migrate failed: ${e.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
