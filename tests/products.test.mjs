import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MORE, FORMS } from '../content/products-more.mjs'
const keys = ['nova-bots', 'nova', 'loco', 'storeloom', ...MORE]
for (const locale of ['', 'ar/', 'ur/', 'zh/']) test('Product scenes and stories ' + (locale || 'en'), () => {
  const read = path => readFileSync(locale + path, 'utf8')
  const list = read('products/index.html')
  const company = read('company/index.html')
  assert.deepEqual([...company.matchAll(/<li data-mark="(\d+)"/g)].map(m => Number(m[1])), keys.map((_,i) => i))
  assert.doesNotMatch(list, /<div[^>]*data-form=/)
  const forms = keys.map(key => {
    const html = read('products/' + key + '.html')
    const form = html.match(/data-product="([^"]+)"/)[1]
    assert.equal((html.match(/data-ch[ =>]/g) || []).length, 4)
    assert.equal(list.split('data-form="' + form + '"').length, 2)
    if (MORE.includes(key)) {
      assert.equal(form, FORMS[key])
      assert.ok(list.includes('data-flow="' + key + '" data-model="' + form + '"'))
    }
    return form
  })
  assert.equal(new Set(forms).size, keys.length)
})

test('render requests coalesce, settle, and recover after a pause', async () => {
  const { frameLoop } = await import('../src/frame-loop.ts')
  const pending = new Map()
  let id = 0, frames = 0, animate = false
  globalThis.requestAnimationFrame = fn => { pending.set(++id, fn); return id }
  globalThis.cancelAnimationFrame = key => pending.delete(key)
  const tick = () => {
    assert.equal(pending.size, 1)
    const fn = pending.get(id)
    pending.clear()
    fn(16)
  }
  try {
    const loop = frameLoop(() => { if (++frames === 1) loop.wake() }, () => animate)
    loop.wake()
    loop.wake()
    tick()
    tick()
    assert.equal(pending.size, 0)
    animate = true
    loop.wake()
    tick()
    assert.equal(pending.size, 1)
    loop.pause()
    loop.wake()
    assert.equal(pending.size, 0)
    animate = false
    loop.resume()
    tick()
    assert.equal(pending.size, 0)
  } finally {
    delete globalThis.requestAnimationFrame
    delete globalThis.cancelAnimationFrame
  }
})

// Reconciled public product claims. The catalog describes illustrative demos,
// not customer deployments. Keep the factual limits aligned in every locale.
// The header now groups Solutions and Our work, so the private demo wording is
// checked where it is shown: the catalog heading and the request on every product.
const claimCopy = {
  '': {
    demos: 'Product demos',
    demo: 'Request a private demo',
    illustrative: 'The examples illustrate workflows, not live product runs.',
    nova: ['DeerFlow', 'MIT', 'commercial licence'],
    bots: ['DS Bot', 'Apache 2.0', 'permissions'],
    loco: ['By default', 'lab override', 'explicitly requested model'],
    db: ['The demonstration illustrates', 'read-only'],
    forbidden: ['six views', 'Work is reviewed before it is delivered', 'Access is denied when a check cannot be completed', 'without risk', 'every write is refused'],
  },
  'ar/': {
    demos: 'عروض المنتجات',
    demo: 'اطلب عرضا خاصا',
    illustrative: 'توضح الأمثلة سير العمل ولا تشغل المنتجات فعليا.',
    nova: ['DeerFlow', 'MIT', 'ترخيص تجاري'],
    bots: ['DS Bot', 'Apache 2.0', 'الصلاحيات'],
    loco: ['افتراضيا', 'تجاوز اختباري', 'النموذج المطلوب صراحة'],
    db: ['يوضح العرض', 'للقراءة فقط'],
    forbidden: ['ست واجهات', 'يراجع العمل قبل تسليمه', 'يرفض الوصول عندما يتعذر التحقق', 'دون مخاطرة', 'كل كتابة مرفوضة'],
  },
  'ur/': {
    demos: 'مصنوعات کے ڈیمو',
    demo: 'نجی ڈیمو کی درخواست کریں',
    illustrative: 'یہ مثالیں کام کا طریقہ دکھاتی ہیں، مصنوعات کو براہ راست نہیں چلاتیں۔',
    nova: ['DeerFlow', 'MIT', 'تجارتی لائسنس'],
    bots: ['DS Bot', 'Apache 2.0', 'اجازتیں'],
    loco: ['بطور طے شدہ', 'آزمائشی استثنا', 'واضح طور پر منتخب ماڈل'],
    db: ['ڈیمو میں', 'صرف پڑھنے'],
    forbidden: ['چھ منظروں', 'حوالے سے پہلے کام کا جائزہ', 'جانچ مکمل نہ ہو تو رسائی نہیں', 'بغیر خطرے', 'ہر لکھائی رد ہوتی ہے'],
  },
  'zh/': {
    demos: '产品演示',
    demo: '预约专属演示',
    illustrative: '示例用于说明工作流程，并非产品的实时运行。',
    nova: ['DeerFlow', 'MIT', '商业许可'],
    bots: ['DS Bot', 'Apache 2.0', '权限'],
    loco: ['默认', '实验模式例外', '明确指定的模型'],
    db: ['演示说明', '只读'],
    forbidden: ['六个视图', '工作在交付前经过审核', '检查无法完成时拒绝访问', '安全地查询', '所有写入都会被拒绝'],
  },
}
for (const [locale, claims] of Object.entries(claimCopy)) test('Product claim scope ' + (locale || 'en'), () => {
  const read = path => readFileSync(locale + path, 'utf8')
  const list = read('products/index.html'), company = read('company/index.html')
  assert.ok(list.includes(claims.demos), 'the catalog is headed as demos')
  assert.ok(list.includes(claims.demo), 'every product is offered as a private demo')
  assert.ok(list.includes(claims.illustrative), 'scripted examples are labeled')
  for (const [page, phrases] of [['nova', claims.nova], ['nova-bots', claims.bots], ['loco', claims.loco], ['db-studio', claims.db]]) {
    const story = read('products/' + page + '.html')
    for (const phrase of phrases) assert.ok(story.includes(phrase), page + ' missing ' + phrase)
    for (const stale of claims.forbidden) assert.ok(!story.includes(stale), page + ' stale claim ' + stale)
  }
  for (const stale of claims.forbidden) {
    assert.ok(!list.includes(stale), 'catalog stale claim ' + stale)
    assert.ok(!company.includes(stale), 'company stale claim ' + stale)
  }
})
