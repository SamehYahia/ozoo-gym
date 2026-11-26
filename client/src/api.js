export async function api(path, options) {
  const r = await fetch('/api' + path, options);
  if (!r.ok) {
    let msg = 'server error';
    try { msg = (await r.json()).error || msg; } catch { /* not json */ }
    const err = new Error(msg);
    err.status = r.status;
    throw err;
  }
  return r.json();
}

// كل الصور مرفوعة جوه المشروع، وقاعدة البيانات فيها اسم الملف بس.
const files = import.meta.glob('./photos/*.{jpg,png}', { eager: true, import: 'default' });
const byFile = Object.fromEntries(Object.entries(files).map(([k, v]) => [k.split('/').pop(), v]));
export function photoSrc(file) {
  return file ? byFile[file] : undefined;
}
