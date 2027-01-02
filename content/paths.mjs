import {previews} from './previews.mjs'
// Shortcuts use existing destination titles and never send a visitor into a private app.
export default {
  en: ['What would you like to do?', 'Find a solution for my team', 'Explore the product demos', 'Compare software costs'],
  ar: ['ماذا تود أن تفعل؟', 'أجد حلاً لفريقي', 'أستكشف عروض المنتجات', 'أقارن تكاليف البرمجيات'],
  ur: ['آپ کیا کرنا چاہتے ہیں؟', 'اپنی ٹیم کے لیے حل تلاش کریں', 'مصنوعات کے ڈیمو دیکھیں', 'سافٹ ویئر کے اخراجات کا موازنہ کریں'],
  zh: ['您想做什么？', '为团队选择解决方案', '查看产品演示', '比较软件成本']
}

export const finder = {
  en: ['Search by product or task', 'Clear search', 'No products found. Try another word.'],
  ar: ['ابحث باسم المنتج أو المهمة', 'مسح البحث', 'لا توجد نتائج. جرّب كلمة أخرى.'],
  ur: ['نام یا کام سے پروڈکٹ تلاش کریں', 'تلاش صاف کریں', 'کوئی نتیجہ نہیں ملا۔ دوسرا لفظ آزمائیں۔'],
  zh: ['按产品或任务搜索', '清除搜索', '未找到产品，请换个词试试。']
}

// Keep each task with its product even when the directory order changes.
export const tasks = {
  'nova-bots': { en: 'Coordinate a team of AI agents', ar: 'نسّق عمل فريق من وكلاء الذكاء الاصطناعي', ur: 'اے آئی ایجنٹوں کی ٹیم منظم کریں', zh: '协调多个 AI 智能体' },
  nova: { en: 'Review an AI agent’s work', ar: 'راجع عمل وكيل الذكاء الاصطناعي', ur: 'اے آئی ایجنٹ کے کام کا جائزہ لیں', zh: '检查 AI 智能体的工作' },
  loco: { en: 'Run AI on your own hardware', ar: 'شغّل الذكاء الاصطناعي على أجهزتك', ur: 'اپنے ہارڈویئر پر اے آئی چلائیں', zh: '在本地设备上运行 AI' },
  storeloom: { en: 'Build an online store', ar: 'أنشئ متجراً إلكترونياً', ur: 'آن لائن اسٹور بنائیں', zh: '搭建网上商店' },
  crm: { en: 'Follow up with sales leads', ar: 'تابع العملاء المحتملين', ur: 'ممکنہ گاہکوں سے رابطہ رکھیں', zh: '跟进销售线索' },
  'db-studio': { en: 'Explore and query databases', ar: 'تصفّح قواعد البيانات واستعلم عنها', ur: 'ڈیٹا بیس دیکھیں اور سوالات کریں', zh: '浏览和查询数据库' },
  vault: { en: 'Manage shared passwords', ar: 'أدِر كلمات المرور المشتركة', ur: 'مشترکہ پاس ورڈز سنبھالیں', zh: '管理团队共享密码' },
  alpha: { en: 'Create a branded AI assistant', ar: 'أنشئ مساعداً ذكياً باسم علامتك', ur: 'اپنے برانڈ کا اے آئی معاون بنائیں', zh: '创建品牌专属 AI 助手' },
  'ad-studio': { en: 'Make video and image ads', ar: 'صمّم إعلانات بالصور والفيديو', ur: 'ویڈیو اور تصویری اشتہارات بنائیں', zh: '制作视频和图片广告' },
  'alx-console': { en: 'Track client projects and milestones', ar: 'تابع مشاريع العملاء ومراحلها', ur: 'گاہکوں کے منصوبوں اور مراحل پر نظر رکھیں', zh: '跟踪客户项目和里程碑' }
}

for (const [key, translations] of Object.entries(previews)) {
  tasks[key] = Object.fromEntries(Object.entries(translations).map(([locale, [task]]) => [locale,task]))
}
