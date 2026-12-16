// The header menu, grouped the way visitors look for things. Words for all four languages.
// The AI infrastructure pages are in English, so their links say so to other languages through hreflang.
export const THEMES = ['classic', 'datahall', 'blueprint', 'light', 'astra']
const I = '/ai-infrastructure-intelligence/', S = '/ai-infrastructure-sourcing/'
export const AI_LINKS = [
  ['learn', [['chips', I + '#chips'], ['memory', I + '#memory'], ['check', I + '#checker'], ['cost', I + '#costs'], ['models', I + '#models'], ['machines', I + '#hardware'], ['measured', I + '#measured']]],
  ['build', [['fit', S + '#fit'], ['deliver', S + '#deliver'], ['steps', S + '#steps'], ['ways', S + '#ways']]],
]
export const NAV = {
  en: { ai: 'AI infrastructure', work: 'What we do', firm: 'Company', learn: 'Understand the technology', build: 'Get it built and delivered',
    chips: 'Chips explained', memory: 'Memory and speed', check: 'Will a model run', cost: 'Running costs', models: 'Open models', machines: 'Machines', measured: 'Measured by us',
    fit: 'Find your setup', deliver: 'What we deliver', steps: 'How it works', ways: 'Ways to buy',
    start: 'Not sure where to start', startP: 'Answer six plain questions and get a first recommendation for your organisation.', startB: 'Find your setup',
    sol: 'Ready answers to common business problems', svc: 'What we design, build and run for you', prod: 'Explore ten products through private demos', appr: 'How we work, step by step', comp: 'Who we are and our team' },
  ar: { ai: 'البنية التحتية للذكاء الاصطناعي', work: 'ما نقدمه', firm: 'الشركة', learn: 'افهم التقنية', build: 'نبنيها ونسلمها لك',
    chips: 'شرح الرقائق', memory: 'الذاكرة والسرعة', check: 'هل سيعمل النموذج', cost: 'تكاليف التشغيل', models: 'النماذج المفتوحة', machines: 'الأجهزة', measured: 'قياساتنا',
    fit: 'اعثر على الإعداد المناسب', deliver: 'ما نسلمه', steps: 'كيف نعمل', ways: 'طرق الشراء',
    start: 'لا تعرف من أين تبدأ', startP: 'أجب عن ستة أسئلة بسيطة واحصل على توصية أولى لمؤسستك.', startB: 'اعثر على الإعداد المناسب',
    sol: 'حلول جاهزة لمشكلات الأعمال الشائعة', svc: 'ما نصممه ونبنيه ونشغله لك', prod: 'برمجياتنا الخاصة الجاهزة للاستخدام', appr: 'كيف نعمل خطوة بخطوة', comp: 'من نحن وفريقنا' },
  ur: { ai: 'اے آئی انفراسٹرکچر', work: 'ہم کیا کرتے ہیں', firm: 'کمپنی', learn: 'ٹیکنالوجی سمجھیں', build: 'ہم بنا کر فراہم کریں',
    chips: 'چپس کی وضاحت', memory: 'میموری اور رفتار', check: 'کیا ماڈل چلے گا', cost: 'چلانے کی لاگت', models: 'اوپن ماڈلز', machines: 'مشینیں', measured: 'ہماری پیمائش',
    fit: 'اپنا سیٹ اپ تلاش کریں', deliver: 'ہم کیا فراہم کرتے ہیں', steps: 'یہ کیسے ہوتا ہے', ways: 'خریدنے کے طریقے',
    start: 'معلوم نہیں کہاں سے شروع کریں', startP: 'چھ آسان سوالوں کے جواب دیں اور اپنے ادارے کے لیے پہلی تجویز حاصل کریں۔', startB: 'اپنا سیٹ اپ تلاش کریں',
    sol: 'عام کاروباری مسائل کے تیار حل', svc: 'جو ہم آپ کے لیے ڈیزائن، تیار اور چلاتے ہیں', prod: 'ہمارا اپنا سافٹ ویئر، استعمال کے لیے تیار', appr: 'ہم قدم بہ قدم کیسے کام کرتے ہیں', comp: 'ہم کون ہیں اور ہماری ٹیم' },
  zh: { ai: 'AI 基础设施', work: '我们的业务', firm: '公司', learn: '了解技术', build: '为您建成并交付',
    chips: '芯片解读', memory: '内存与速度', check: '模型能否运行', cost: '运行成本', models: '开放模型', machines: '硬件设备', measured: '我们的实测',
    fit: '找到适合的配置', deliver: '我们交付什么', steps: '工作流程', ways: '采购方式',
    start: '不知从何开始', startP: '回答六个简单问题，获得适合您机构的初步建议。', startB: '找到适合的配置',
    sol: '常见业务问题的现成方案', svc: '我们为您设计、建设和运行', prod: '我们自己的软件，即装即用', appr: '我们如何一步步工作', comp: '关于我们与团队' },
}

export const SHORTCUTS = {
  en:['Product demos','Compare software costs','Help with a project','Explore all ten products'],
  ar:['عروض المنتجات','قارن تكاليف البرمجيات','مساعدة في مشروع','استكشف المنتجات العشرة'],
  ur:['مصنوعات کے ڈیمو','سافٹ ویئر کے اخراجات کا موازنہ کریں','پروجیکٹ کے لیے مدد','تمام دس مصنوعات دیکھیں'],
  zh:['产品演示','比较软件成本','项目咨询','查看全部十款产品']
}
