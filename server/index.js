import pg from 'pg';
import { assertSchema } from './db.js';
import { makeApp } from './app.js';

const prod = process.env.NODE_ENV === 'production';

const INSECURE_DEFAULTS = new Set([
  'ozo-dev',
  'dev-admin-key-change-me',
  'dev-session-secret-change-me-32-chars-min',
]);
const isPlaceholder = (v) => !v || INSECURE_DEFAULTS.has(v) || /^CHANGE_ME/i.test(v);

// فحوصات الإقلاع في الإنتاج: نفشل بسرعة وبرسالة واضحة بدل ما نشتغل بإعدادات غلط.
let adminKey = process.env.ADMIN_KEY;
if (!adminKey) {
  if (prod) { console.error('ADMIN_KEY is required in production'); process.exit(1); }
  adminKey = 'ozo-dev'; console.warn('DEV ONLY: admin key is "ozo-dev"');
}
if (prod && isPlaceholder(adminKey)) { console.error('ADMIN_KEY must not use a default or placeholder value in production'); process.exit(1); }
if (prod && adminKey.length < 10) { console.error('ADMIN_KEY must be at least 10 characters in production'); process.exit(1); }

// SESSION_SECRET بيوقّع توكنات الكابتن. القيمة العشوائية الافتراضية كانت بتعني إن
// كل بود ليه سر مختلف وكل إعادة تشغيل تلغي التوكنات، ففي الإنتاج بقى مطلوب وثابت.
let secret = process.env.SESSION_SECRET;
if (!secret) {
  if (prod) { console.error('SESSION_SECRET is required in production'); process.exit(1); }
  console.warn('DEV ONLY: random session secret, tokens die on restart');
}
if (prod && isPlaceholder(secret)) { console.error('SESSION_SECRET must not use a default or placeholder value in production'); process.exit(1); }
if (prod && secret.length < 32) { console.error('SESSION_SECRET must be at least 32 characters in production'); process.exit(1); }

// TRUST_PROXY: "1" (أو رقم) = عدد خطوات البروكسي الفعلية الموثوقة، وإلا اسم/عنوان بروكسي (CIDR).
// القيمة الافتراضية مفيش ثقة، فالهيدر المزوّر من زائر مباشرة مش بيأثر.
function parseTrustProxy(v) {
  if (!v || v === 'false' || v === '0') return false;
  if (v === 'true') return true;
  return /^\d+$/.test(v) ? Number(v) : v;
}

const trustProxy = parseTrustProxy(process.env.TRUST_PROXY);
// القيمة لازم توصف سلسلة البروكسي الفعلية بالظبط: ثقة أوسع من الحقيقة (true أو عدد
// خطوات أكبر) بتخلي أي زائر يزوّر X-Forwarded-For ويتحايل على حد الرسايل.
if (trustProxy === true)
  console.warn('TRUST_PROXY=true trusts any number of proxy hops: visitors can spoof X-Forwarded-For. Prefer the real hop count (e.g. 1) or the proxy CIDR.');

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://localhost:5432/ozoo',
});

// أخطاء الاتصالات الخاملة في الـpool مش لازم توقّع التطبيق: قاعدة البيانات ممكن
// تقع لوحدها والتطبيق يفضل شغال (و readiness بيوضح إنه مش جاهز) لحد ما ترجع.
pool.on('error', (e) => console.error('idle pg client error:', e.message));

// قاعدة البيانات لازم تكون اترحّلت قبل التشغيل (`npm run migrate`).
// التطبيق مش بيبني الجداول وهو بيقلع، فبودين بيقلعوا مع بعض مفيش بينهم سباق زرع.
try {
  await assertSchema(pool);
} catch {
  console.error('Database schema is missing - run "npm run migrate" before starting the app');
  process.exit(1);
}

const app = makeApp(pool, {
  adminKey,
  secret,
  trustProxy,
  logger: console.log,
});
const port = Number(process.env.PORT) || 3000;
const server = app.listen(port, () => console.log(`ozoo on :${port}`));

// إيقاف نضيف: Kubernetes بيبعت SIGTERM قبل ما يشيل البود. منكمّل الطلبات اللي شغالة،
// نقفل الاتصالات بقاعدة البيانات، وبعدين نخرج. لو في حاجة علقت بنخرج إجباري بعد ١٠ ثواني.
function shutdown(sig) {
  console.log(`${sig} received: draining in-flight requests`);
  server.close(async () => {
    await pool.end();
    console.log('closed cleanly');
    process.exit(0);
  });
  setTimeout(() => { console.error('drain timeout, forcing exit'); process.exit(1); }, 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
