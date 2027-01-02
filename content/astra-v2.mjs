// Labels shared by navigation, stories, the brief builder and share cards.
export const copy = {
 en: ['Our work','Pricing','Plan your investment','Compare your costs, choose the work you need and request a written estimate.','Project scope','Choose a product or start from scratch','Custom project','Where will it run?','Our own infrastructure','Private cloud','Help me decide','Compare ownership costs','Use your own numbers in one currency. This comparison stays on your device and is not a quote.','Monthly subscriptions','One-time implementation','Monthly operating costs','Time in years','Subscriptions','Ownership','Enter your costs to compare','Request an estimate','Consultancy','Implementation','Custom engineering','Ongoing support','Choose what to include','Currency','We confirm deliverables, timing, licensing and any separate hardware or hosting costs in writing.','Product demos','Engineering services','Explore pricing','Related work','Enter nonnegative amounts with up to two decimal places.'],
 ar: ['أعمالنا','الأسعار','خطط لاستثمارك','قارن تكاليفك واختر العمل الذي تحتاجه واطلب تقديراً مكتوباً.','نطاق المشروع','اختر منتجاً أو ابدأ من الصفر','مشروع مخصص','أين سيعمل النظام؟','بنيتنا التحتية','سحابة خاصة','ساعدني في الاختيار','قارن تكاليف التملك','استخدم أرقامك بعملة واحدة. تبقى المقارنة على جهازك وليست عرض سعر.','الاشتراكات الشهرية','تكلفة التنفيذ لمرة واحدة','تكلفة التشغيل الشهرية','المدة بالسنوات','الاشتراكات','التملك','أدخل تكاليفك للمقارنة','اطلب تقديراً','الاستشارات','التنفيذ','التطوير المخصص','الدعم المستمر','اختر ما تحتاجه','العملة','نوضح المخرجات والمدة والتراخيص وأي تكاليف منفصلة للأجهزة أو الاستضافة كتابةً.','عروض المنتجات','الخدمات الهندسية','استكشف الأسعار','أعمال ذات صلة','أدخل مبالغ غير سالبة بمنزلتين عشريتين على الأكثر.'],
 ur: ['ہمارا کام','قیمتیں','اپنی سرمایہ کاری کی منصوبہ بندی کریں','اخراجات کا موازنہ کریں، مطلوبہ کام منتخب کریں اور تحریری تخمینہ طلب کریں۔','منصوبے کا دائرہ','کوئی پروڈکٹ منتخب کریں یا ابتدا سے شروع کریں','حسب ضرورت منصوبہ','نظام کہاں چلے گا؟','ہمارے اپنے نظام پر','نجی کلاؤڈ','انتخاب میں مدد کریں','ملکیت کی لاگت کا موازنہ','ایک ہی کرنسی میں اپنے اعداد درج کریں۔ موازنہ آپ کے آلے پر رہتا ہے اور یہ قیمت کی پیشکش نہیں ہے۔','ماہانہ رکنیت','ایک بار کی تنصیب','ماہانہ اخراجات','مدت سالوں میں','رکنیت','ملکیت','موازنے کے لیے اخراجات درج کریں','تخمینہ طلب کریں','مشاورت','تنصیب','حسب ضرورت تیاری','مسلسل معاونت','مطلوبہ کام منتخب کریں','کرنسی','ہم کام، مدت، لائسنس اور ہارڈویئر یا ہوسٹنگ کے الگ اخراجات تحریری طور پر بتاتے ہیں۔','پروڈکٹ کے مظاہرے','انجینئرنگ خدمات','قیمتیں دیکھیں','متعلقہ کام','صفر یا اس سے بڑی رقم زیادہ سے زیادہ دو اعشاری ہندسوں میں درج کریں۔'],
 zh: ['我们的作品','价格','规划投资','比较成本，选择所需服务并获取书面报价。','项目范围','选择产品或从头开始','定制项目','在哪里运行？','自有基础设施','私有云','帮我选择','比较自有系统成本','请使用同一币种填写实际金额。数据仅在您的设备上计算，不代表报价。','每月订阅费','一次性实施费','每月运营费','年数','订阅','自有系统','输入费用进行比较','获取报价','咨询','实施','定制开发','持续支持','选择所需服务','币种','我们会书面确认交付内容、工期、许可及另计的硬件或托管费用。','产品演示','工程服务','查看价格','相关作品','请输入非负金额，最多保留两位小数。']
}

export const examples = [
 ['storeloom','ad-studio'], ['crm','alx-console','exora'], ['nova-bots','nova','alpha'],
 ['loco','db-studio','alx-cli'], ['loco'], ['vault'], ['alx-console','nova']
]

export function pricing(c, products, email) {
 const select = (id, label, values) => `<label>${label}<select id="${id}">${values.map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>`
 return `<section class="solid dark cost" id="plan"><div class="wrap cost-grid">
 <div><h2>${c[4]}</h2>
 ${select('project',c[5],[['custom',c[6]],...Object.entries(products)])}
 <fieldset><legend>${c[25]}</legend>${c.slice(21,25).map((name,i)=>`<label><input type="checkbox" value="${['Consulting','Setup','Build','Support'][i]}">${name}</label>`).join('')}</fieldset>
 ${select('host',c[7],[['TBD',c[10]],['On site',c[8]],['Cloud',c[9]]])}
 <output class="scope-summary"></output><p>${c[27]}</p><a id="quote" class="btn" data-lead="Pricing" href="${email}">${c[20]}</a></div>
 <div class="cost-compare"><h2>${c[11]}</h2><p>${c[12]}</p>
 <div class="cost-row">${select('currency',c[26],['USD','PKR'].map(x=>[x,x]))}${select('years',c[16],[1,3,5].map(n=>[n,n]))}</div>
 ${c.slice(13,16).map(x=>`<label>${x}<input type="number" min="0" max="99999999999.99" step="0.01" inputmode="decimal" placeholder="0"></label>`).join('')}
 <div class="cost-results" aria-live="polite" data-empty="${c[19]}" data-error="${c[32]}"><p>${c[19]}</p>
 ${c.slice(17,19).map(x=>`<div hidden>${x} <output></output><i></i></div>`).join('')}</div>
 <a href="/open-numbers/#on-calc" hreflang="en" lang="en">Open Numbers ↗</a></div>
 </div></section>`
}

// A product story only where the task matches. Otherwise link the build capability.
export const solutionWork = {
  'team-chat': 1, 'calendar-booking': 0, 'knowledge-base': 1, 'file-storage': 3,
  'customer-platform': 'crm', 'help-desk': 0, 'project-workspace': 'alx-console',
  'business-dashboards': 1, 'workflow-automation': 'nova-bots', 'video-meetings': 3,
  'single-sign-in': 5, 'private-ai-assistant': 'alpha', 'online-store': 'storeloom',
  'system-monitoring': 3
}

export const discovery = {
 en: ['Start with a free call','Tell us what you want to solve. We’ll work out the scope together and send a written estimate. Hourly billing starts only after you approve both.','Request a free call','See hourly rates','Hourly rates in USD','Your first call is free. The examples below show how hours add up once work begins.','hours','Consultancy after discovery'],
 ar: ['ابدأ بمكالمة مجانية','أخبرنا بالمشكلة التي تريد حلها. نحدد نطاق العمل معاً ونرسل تقديراً مكتوباً. لا نبدأ احتساب الساعات إلا بعد موافقتك على النطاق والتقدير.','اطلب مكالمة مجانية','اعرض أسعار الساعة','أسعار الساعة بالدولار الأمريكي','هذه أمثلة لتكلفة العمل بالساعة. المكالمة الأولى مجانية.','ساعة','الاستشارات بعد المكالمة الأولى'],
 ur: ['پہلی کال مفت ہے','ہمیں بتائیں کہ آپ کیا حل کرنا چاہتے ہیں۔ ہم مل کر کام کا دائرہ طے کریں گے اور تحریری تخمینہ بھیجیں گے۔ فی گھنٹہ فیس دونوں کی منظوری کے بعد ہی شروع ہوگی۔','مفت کال کی درخواست کریں','فی گھنٹہ نرخ دیکھیں','فی گھنٹہ امریکی ڈالر میں','یہ کام کی لاگت کی مثالیں ہیں۔ پہلی کال مفت ہے۔','گھنٹے','پہلی کال کے بعد مشاورت'],
 zh: ['首次咨询不收费','告诉我们您要解决的问题。我们一起确定工作范围并提供书面报价。您确认两项内容后，才开始按小时收费。','申请首次咨询','查看小时费用','每小时费用（美元）','以下是按小时收费的示例。首次咨询不收费。','小时','首次咨询后的技术咨询']
}

const hourly = [
  { service: 0, price: 45, hours: 8 },
  { service: 2, price: 65, hours: 10 },
  { service: 6, price: 85, hours: 2 }
]

export function rateSheet(l, t) {
  return hourly.map(({service, price, hours}) => ({
    name: service === 6 ? discovery[l][7] : t.svc[service][0],
    description: t.svc[service][1], price, hours
  }))
}

export function rateSchema(sheet, origin, url) {
  return sheet.map(({name, description, price}) => ({
    '@type': 'Service', name, description,
    provider: { '@id': origin + '/#org' },
    offers: {
      '@type': 'Offer', url: url + '#rates',
      priceSpecification: {
        '@type': 'UnitPriceSpecification', price, priceCurrency: 'USD',
        referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'HUR' }
      }
    }
  }))
}

export function rateSummary(sheet) {
  return sheet.map(({name,price}) => `${name} $${price}`).join(' · ')
}

export function rates(l, sheet) {
  const [heading, note, unit] = discovery[l].slice(4)
  return `<section class="solid dark" id="rates"><div class="wrap">
    <h2>${heading}</h2><p>${note}</p>
    <div class="rate-grid">${sheet.map(({name, price, hours, description}) => `
      <article><h3>${name}</h3><strong dir="ltr">$${price}</strong>
      <p>${description}</p>
      <a href="#plan"><span>${hours} ${unit}</span> <b dir="ltr">$${price * hours}</b> →</a></article>`).join('')}
    </div>
  </div></section>`
}

export const problemHeading = {
  en: 'What’s slowing your team down?',
  ar: 'ما الذي يبطئ عمل فريقك؟',
  ur: 'آپ کی ٹیم کو کس مسئلے کا سامنا ہے؟',
  zh: '您的团队想解决什么问题？'
}
