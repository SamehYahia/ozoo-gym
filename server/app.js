import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { listExercises, listAdvice, listPhotos, getSettings, createMessage, listMessages, ValidationError } from './db.js';

// trustProxy: متى يثق التطبيق في هيدر X-Forwarded-For.
// لازم توصف سلسلة البروكسي الفعلية بالظبط (عدد الخطوات أو عناوين CIDR الموثوقة):
// لو مفيش بروكسي، أو لو الثقة أوسع من الحقيقة، أي زائر يقدر يزوّر الـIP بتاعه
// ويتحايل على حد الرسايل. بتتظبط من متغير البيئة TRUST_PROXY وافتراضيها مفيش ثقة.
export function makeApp(db, { adminKey, secret = randomBytes(32).toString('hex'), trustProxy = false, logger = null } = {}) {
  const app = express();
  app.disable('x-powered-by');
  if (trustProxy) app.set('trust proxy', trustProxy);
  app.use((_q, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
    });
    next();
  });
  app.use(express.json({ limit: '20kb' }));

  // سجل طلبات الـAPI كسطر JSON على stdout: الكلاستر بيجمعه من logs الحاوية من غير خدمات إضافية.
  if (logger) app.use('/api', (req, res, next) => {
    const t = Date.now();
    res.on('finish', () => logger(JSON.stringify({ t: new Date().toISOString(), m: req.method, p: req.originalUrl, s: res.statusCode, ms: Date.now() - t, ip: req.ip })));
    next();
  });

  // حد للسبام: ١٠ رسائل لكل IP في الساعة (في الذاكرة).
  // حد معروف: العداد لكل بود على حدة، فمع أكتر من بود الحد الفعلي بيتضاعف بعددهم.
  // مقبول في الحجم ده؛ لو محتاجين حد عام صارم لاحقًا يبقى تخزين مشترك (مش مطلوب دلوقتي).
  const hits = new Map();
  const messageLimit = (req, res, next) => {
    const now = Date.now(), h = (hits.get(req.ip) ?? []).filter((t) => now - t < 3600e3);
    if (h.length >= 10) return res.status(429).json({ error: 'too many messages' });
    h.push(now); hits.set(req.ip, h); next();
  };

  // توكن الكابتن: HMAC موقّع بصلاحية ١٢ ساعة (بيتلغي مع إعادة التشغيل لو SESSION_SECRET مش متظبط).
  const sign = (exp) => `${exp}.${createHmac('sha256', secret).update(String(exp)).digest('hex')}`;
  const valid = (t) => {
    const [exp, mac] = String(t ?? '').split('.');
    if (!exp || !mac || Number(exp) < Date.now()) return false;
    const want = createHmac('sha256', secret).update(exp).digest('hex');
    return mac.length === want.length && timingSafeEqual(Buffer.from(mac), Buffer.from(want));
  };
  const requireAdmin = (req, res, next) =>
    valid((req.get('authorization') ?? '').replace(/^Bearer /, '')) ? next() : res.status(401).json({ error: 'unauthorized' });

  // حد لتخمين كلمة السر: ١٠ محاولات غلط لكل IP كل ربع ساعة.
  const fails = new Map();

  // liveness: العملية شغالة؟ (من غير ما نلمس قاعدة البيانات)
  app.get('/api/health', (_q, res) => res.json({ ok: true }));
  // readiness: جاهز يستقبل ترافيك؟ بيتأكد إن قاعدة البيانات بترد.
  app.get('/api/ready', async (_q, res) => {
    try { await db.query('SELECT 1'); res.json({ ok: true, db: 'up' }); }
    catch { res.status(503).json({ ok: false, db: 'down' }); }
  });
  app.get('/api/site', async (_q, res) => res.json(await getSettings(db)));
  app.get('/api/exercises', async (_q, res) => res.json(await listExercises(db)));
  app.get('/api/advice', async (_q, res) => res.json(await listAdvice(db)));
  app.get('/api/photos', async (_q, res) => res.json(await listPhotos(db)));
  app.post('/api/messages', messageLimit, async (req, res) => {
    res.status(201).json(await createMessage(db, req.body ?? {}));
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip, f = fails.get(ip);
    if (f && f.n >= 10 && Date.now() - f.t < 15 * 60e3) return res.status(429).json({ error: 'too many attempts' });
    const a = Buffer.from(String(req.body?.password ?? '')), b = Buffer.from(adminKey);
    if (a.length === b.length && timingSafeEqual(a, b)) {
      fails.delete(ip);
      return res.json({ token: sign(Date.now() + 12 * 3600e3) });
    }
    fails.set(ip, { n: (f && Date.now() - f.t < 15 * 60e3 ? f.n : 0) + 1, t: Date.now() });
    res.status(401).json({ error: 'wrong password' });
  });
  app.get('/api/admin/messages', requireAdmin, async (_q, res) => res.json(await listMessages(db)));

  app.use('/api', (_q, res) => res.status(404).json({ error: 'not found' }));

  // الواجهة المبنية (لو موجودة) + توجيه صفحات الـSPA.
  const dist = fileURLToPath(new URL('../client/dist', import.meta.url));
  if (existsSync(dist)) {
    app.use(express.static(dist));
    app.use((req, res, next) => (req.method === 'GET' && !req.path.startsWith('/api') ? res.sendFile(dist + '/index.html') : next()));
  }
  // Express 5 بيمرر أخطاء الـasync handlers هنا.
  app.use((err, _q, res, _n) => {
    if (err instanceof ValidationError) return res.status(400).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'server error' });
  });
  return app;
}
