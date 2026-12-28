// قاعدة البيانات: PostgreSQL (خدمة منفصلة عن التطبيق).
// openDb بتاخد pool جاهز: في التشغيل الحقيقي بيتبنى من DATABASE_URL في index.js،
// وفي الاختبارات بيتبنى من pg-mem (قاعدة متوافقة مع PostgreSQL بتشتغل في الذاكرة).

// المحتوى هنا بيانات بداية (seed). الكابتن يبدّلها بمحتواه الحقيقي من قاعدة البيانات.
const EXERCISES = [
  ['bench', 'بنش برس بالدمبل', 'صدر', 'مبتدئ', 'نام على بنش مستوي، امسك دمبل في كل إيد، وانزل بيهم جنب صدرك ببطء وبعدين ارفعهم فوق لحد ما دراعك يفرد تقريبًا. خد نفس وانت نازل واخرج الهوا وانت طالع.', '٣ مجموعات × ١٠-١٢ عدّة', 'pexels-35986381.jpg'],
  ['squat', 'سكوات', 'رجل', 'مبتدئ', 'قف ورجليك بعرض كتفك، انزل بجسمك كأنك بتقعد على كرسي وراكبك تحت مستوى الركبة شوية، ورجّع تاني وانت دافع بكعبك. ظهرك يفضل مستقيم طول الحركة.', '٣ مجموعات × ١٢ عدّة', 'ex-squat.png'],
  ['deadlift', 'ديدلفت', 'ظهر', 'متوسط', 'البار قريب من ساقك، ظهرك مستقيم وصدرك مفتوح. شد البار وانت فارد رجلك ومخصورك في نفس الوقت، وانزل بيه بنفس المسار. لو لسه بتتعلم، ابدأ بوزن خفيف جدًا.', '٣ مجموعات × ٨ عدّة', 'ex-deadlift.png'],
  ['pullup', 'عقلة', 'ظهر', 'متوسط', 'امسك البار بإيديك أوسع من كتفك شوية، ارفع جسمك لحد ما ذقنك يعدّي البار، وانزل ببطء. لو لسه مش بتقدر، استخدم مطاط مساعد أو جهاز العقلة المساعد.', '٣ مجموعات × أقصى عدد مريح', 'ex-pullup.png'],
  ['shoulder', 'ضغط كتف بالدمبل', 'كتف', 'مبتدئ', 'اقعد أو قف، ابدأ بالدمبل عند مستوى ودنك، ارفعهم فوق راسك وارجع ببطء. مترفعش وزن يخلّي ظهرك يتقوّس.', '٣ مجموعات × ١٠-١٢ عدّة', 'pexels-6389886.jpg'],
  ['plank', 'بلانك', 'بطن', 'مبتدئ', 'استند على كوعيك وصوابع رجليك، جسمك خط مستقيم من راسك لكعبك، وشد بطنك. متمسكش نفسك، وانزل لو حسيت بألم في ضهرك.', '٣ جولات × ٣٠-٦٠ ثانية', 'ex-plank.png'],
  ['cardio', 'مشي سريع على الجهاز', 'كارديو', 'مبتدئ', 'ابدأ بميل خفيف وسرعة تخليك لسه قادر تتكلم. عشر دقايق إحماء قبل التمرين و٢٠-٣٠ دقيقة في يوم مخصص للكارديو.', '٢٠-٣٠ دقيقة', 'pexels-6455848.jpg'],
  ['lunge', 'لانجز أمامي', 'رجل', 'مبتدئ', 'اخطو خطوة كبيرة قدام، انزل لحد ما ركبتك الخلفية تقرب من الأرض، وارجع بقوة رجلك الأمامية. بدّل بين الرجلين.', '٣ مجموعات × ١٠ عدّة لكل رجل', 'ex-lunge.png'],
];

const ADVICE = [
  ['protein', 'البروتين في كل وجبة', 'حاول تخلي فيه مصدر بروتين في كل وجبة: فراخ، بيض، سمك، لبن أو بقوليات. البروتين بيساعد العضلة تتجدد بعد التمرين وبيشبّع أكتر.', 'تغذية', 'pexels-7615561.jpg'],
  ['water', 'المية قبل أي حاجة', 'اشرب مية بانتظام طول اليوم، مش بس وقت العطش. الجفاف البسيط بيقلل الأداء في التمرين قبل ما تحس.', 'تغذية', null],
  ['sleep', 'النوم جزء من التمرين', 'العضلة بتتبنى وانت نايم، مش وانت بتتمرن. حاول تنام ٧-٨ ساعات، والتمرين على معدة نوم أقل بيبوّظ الأداء والتركيز.', 'نوم', null],
  ['supplements', 'المكملات مكملة، مش أساس', 'المكمل زي الواي بروتين بيكمّل أكل مش بيعوّض عنه. لو أصعب حاجة في يومك إنك توصل لبروتينك من الأكل، ساعتها المكمل ليه معنى.', 'مكملات', 'pexels-13779116.jpg'],
  ['progress', 'سجّل تقدمك', 'اكتب الأوزان والعدات في كل تمرين. اللي بيتقاس بيتطور: لو مش شايف تقدم، مش هتعرف تعدّل إيه.', 'عادات', null],
  ['warmup', 'الإحماء مش رفاهية', 'خمس لعشر دقايق إحماء بيقللوا احتمال الإصابة وبيخلّوا أول مجموعة أقوى. ابدأ بوزن خفيف قبل وزنك الأساسي.', 'تمرين', null],
];

const PHOTOS = [
  ['coach-spot', 'متابعة فردية أثناء التمرين', 'pexels-35986381.jpg'],
  ['treadmill', 'كارديو وإحماء', 'pexels-6455848.jpg'],
  ['dumbbells', 'منطقة الأوزان الحرة', 'pexels-6389886.jpg'],
  ['nutrition', 'التركيز على التغذية', 'pexels-7615561.jpg'],
  ['supplements', 'إرشاد في اختيار المكملات', 'pexels-13779116.jpg'],
];

// بيانات الموقع. القيم الفاضية معناها "لسه مش متوفرة" والواجهة بتخبيها.
const SETTINGS = {
  brand: 'ozoo',
  captain_name: 'الكابتن',
  tagline: 'تدريب شخصي ومتابعة حقيقية، خطوة بخطوة',
  about: 'مدرب لياقة شغال مع متدربين من مستويات مختلفة. بيركّز على التكنيك الصح، الاستمرارية، وخطة مناسبة لكل جسم. الصفحة دي لسه بتتجهز والمحتوى الحقيقي للكابتن هيضاف هنا.',
  whatsapp: '',
  phone: '',
  email: '',
  instagram: '',
};

// ترحيل قاعدة البيانات: إنشاء الجداول وزرع المحتوى الأول.
// idempotent ومأمونة ضد التشغيل المتزامن: قفل advisory على PostgreSQL الحقيقي
// (بودين بيشتغلوا مع بعض ميقدروش يزرعوا المحتوى مرتين)، وبتتخطى القفل بهدوء
// على pg-mem في الاختبارات لأنه مش بيدعمه.
export async function migrate(pool) {
  const client = await pool.connect();
  let locked = false;
  try {
    try {
      await client.query('SELECT pg_advisory_lock($1)', [880055]);
      locked = true;
    } catch (e) {
      if (e.code !== '42883' && !/pg_advisory_lock/i.test(e.message)) throw e;
    }
    await migrateInner(client);
  } finally {
    if (locked) await client.query('SELECT pg_advisory_unlock($1)', [880055]).catch(() => {});
    client.release();
  }
}

// بيتأكد إن قاعدة البيانات اترحّلت. بيرمي خطأ (42P01) لو الجداول مش موجودة.
export async function assertSchema(pool) {
  await pool.query('SELECT 1 FROM settings LIMIT 1');
}

export async function openDb(pool) {
  await migrate(pool);
  return pool;
}

// قائمة الترحيلات بترتيب ثابت. كل ترحيل بيتسجّل في schema_migrations ويتطبق مرة واحدة بس.
const MIGRATIONS = [
  {
    id: '001_initial_schema',
    async up(pool) {
      const exists = (await pool.query(
        "SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'exercises'",
      )).rows.length > 0;
      if (exists) return;
      await pool.query(`
        CREATE TABLE IF NOT EXISTS exercises (
          id TEXT PRIMARY KEY, name TEXT NOT NULL, muscle TEXT NOT NULL,
          level TEXT NOT NULL CHECK (level IN ('مبتدئ','متوسط','متقدم')),
          description TEXT NOT NULL, sets_reps TEXT NOT NULL,
          photo TEXT, video_url TEXT, sort INTEGER NOT NULL DEFAULT 0, active BOOLEAN NOT NULL DEFAULT TRUE
        );
        CREATE TABLE IF NOT EXISTS advice (
          id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL,
          category TEXT NOT NULL, photo TEXT, sort INTEGER NOT NULL DEFAULT 0, active BOOLEAN NOT NULL DEFAULT TRUE
        );
        CREATE TABLE IF NOT EXISTS photos (
          id TEXT PRIMARY KEY, title TEXT NOT NULL, file TEXT NOT NULL, sort INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS messages (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL, contact TEXT NOT NULL, body TEXT NOT NULL,
          read BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `);
      for (const [i, r] of EXERCISES.entries())
        await pool.query('INSERT INTO exercises (id,name,muscle,level,description,sets_reps,photo,sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', [...r, i]);
      for (const [i, r] of ADVICE.entries())
        await pool.query('INSERT INTO advice (id,title,body,category,photo,sort) VALUES ($1,$2,$3,$4,$5,$6)', [...r, i]);
      for (const [i, r] of PHOTOS.entries())
        await pool.query('INSERT INTO photos (id,title,file,sort) VALUES ($1,$2,$3,$4)', [r[0], r[1], r[2], i]);
    },
  },
];

async function migrateInner(pool) {
  const hasMigrationsTable = (await pool.query(
    "SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'schema_migrations'",
  )).rows.length > 0;
  if (!hasMigrationsTable) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);
  }
  const applied = new Set(
    (await pool.query('SELECT id FROM schema_migrations')).rows.map((r) => r.id),
  );
  for (const m of MIGRATIONS) {
    if (applied.has(m.id)) continue;
    await pool.query('BEGIN');
    try {
      await m.up(pool);
      await pool.query('INSERT INTO schema_migrations (id) VALUES ($1)', [m.id]);
      await pool.query('COMMIT');
    } catch (e) {
      await pool.query('ROLLBACK');
      throw e;
    }
  }
  // إعدادات الموقع الافتراضية بتتأكد كل مرة، من غير ما تمسح قيم الكابتن المعدّلة.
  for (const [k, v] of Object.entries(SETTINGS))
    await pool.query('INSERT INTO settings (key,value) VALUES ($1,$2) ON CONFLICT (key) DO NOTHING', [k, v]);
}

export class ValidationError extends Error {}

export async function listExercises(db) {
  return (await db.query('SELECT id,name,muscle,level,description,sets_reps,photo,video_url FROM exercises WHERE active ORDER BY sort')).rows;
}
export async function listAdvice(db) {
  return (await db.query('SELECT id,title,body,category,photo FROM advice WHERE active ORDER BY sort')).rows;
}
export async function listPhotos(db) {
  return (await db.query('SELECT id,title,file FROM photos ORDER BY sort')).rows;
}
export async function getSettings(db) {
  return Object.fromEntries((await db.query('SELECT key,value FROM settings')).rows.map((r) => [r.key, r.value]));
}

export async function createMessage(db, { name, contact, body }) {
  name = String(name ?? '').trim();
  contact = String(contact ?? '').trim();
  body = String(body ?? '').trim();
  if (name.length < 2 || name.length > 80) throw new ValidationError('invalid name');
  if (contact.length < 5 || contact.length > 100) throw new ValidationError('invalid contact');
  if (body.length < 10 || body.length > 2000) throw new ValidationError('invalid message');
  const { rows } = await db.query('INSERT INTO messages (name,contact,body) VALUES ($1,$2,$3) RETURNING id', [name, contact, body]);
  return { id: rows[0].id };
}

export async function listMessages(db) {
  return (await db.query('SELECT id,name,contact,body,read,created_at FROM messages ORDER BY id DESC LIMIT 200')).rows;
}
