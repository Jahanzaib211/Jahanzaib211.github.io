export const deb = 'alx-cli-r5_0.1.0~r5_amd64.deb'
export const cli = {
 en: ['Install ALX CLI','Download for Linux','Unsigned R5 client preview for Debian-based Linux on x86-64 with glibc 2.39 or newer. The package installs alx-r5 alongside any existing alx command.','Check the package and install','Run these commands in the same terminal. Stop if verification fails.','Sign in to the pilot','Create an ALX account or sign in. Run the client as your regular user and paste the one-time code at the prompt. Each launch requires online approval. ALX records your account, release and time.','Connect to the service','Protected commands require a matching ALX service on this machine and an authorized account. The download includes only the client. Once the service is provisioned, check access and sign in.','Remove the preview','Copy commands','Copied','Select and copy the commands below'],
 ar: ['تثبيت ALX CLI','تنزيل لنظام لينكس','معاينة عميل R5 غير موقعة لأنظمة لينكس المبنية على دبيان بمعمارية x86-64 ومكتبة glibc 2.39 أو أحدث. يثبت الأمر alx-r5 بجانب alx.','تحقق من الحزمة وثبتها','نفذ الأوامر في الطرفية نفسها وتوقف عند فشل التحقق.','سجل الدخول للتجربة','أنشئ حساباً أو سجل الدخول وأدخل الرمز المؤقت في الطرفية. يتطلب كل تشغيل اتصالاً ويسجل الحساب والإصدار والوقت.','الاتصال بالخدمة','تتطلب الأوامر المحمية خدمة ALX مطابقة على الجهاز نفسه وحساباً مصرحاً له. التنزيل للعميل فقط. تحقق من الوصول وسجل الدخول بعد تجهيز الخدمة.','إزالة المعاينة','نسخ الأوامر','تم النسخ','حدد الأوامر أدناه وانسخها'],
 ur: ['ALX CLI نصب کریں','لینکس کے لیے ڈاؤن لوڈ کریں','یہ غیر دستخط شدہ R5 کلائنٹ ڈیبین پر مبنی لینکس اور x86-64 کے لیے ہے۔ glibc 2.39 یا جدید ورژن درکار ہے۔ alx-r5 موجودہ alx کے ساتھ نصب ہوتا ہے۔','پیکیج کی تصدیق اور تنصیب','اسی ٹرمینل میں کمانڈ چلائیں۔ تصدیق ناکام ہو تو رک جائیں۔','پائلٹ میں سائن ان کریں','اکاؤنٹ بنائیں یا سائن ان کریں اور ٹرمینل میں یک وقتی کوڈ درج کریں۔ ہر بار آن لائن منظوری پر اکاؤنٹ، ورژن اور وقت ریکارڈ ہوتا ہے۔','سروس سے جڑیں','محفوظ کمانڈز کے لیے اسی مشین پر موزوں ALX سروس اور مجاز اکاؤنٹ درکار ہیں۔ پیکیج میں صرف کلائنٹ شامل ہے۔ سروس تیار ہونے پر رسائی جانچیں اور سائن ان کریں۔','پیش نظارہ ہٹائیں','کمانڈز کاپی کریں','کاپی ہو گئیں','نیچے دی گئی کمانڈز منتخب کر کے کاپی کریں'],
 zh: ['安装 ALX CLI','下载 Linux 版','未签名的 R5 客户端预览版适用于基于 Debian 的 x86-64 Linux，要求 glibc 2.39 或更新版本。安装 alx-r5 不会替换现有的 alx 命令。','验证并安装软件包','在同一终端中运行命令。验证失败时请停止。','登录试用','请注册或登录并在终端输入一次性代码。每次启动需要联网授权，系统记录账号、版本和时间。','连接服务','受保护的命令需要本机运行匹配的 ALX 服务并具有授权账号。下载包仅包含客户端。服务部署后，请检查访问权限并登录。','卸载预览版','复制命令','已复制','请选中并复制下方命令']
}

export function install(l, digest) {
 const t = cli[l]
 const block = (title, text, cmd) => `<section><h3>${title}</h3>${text ? `<p>${text}</p>` : ''}
 <div class="terminal"><button type="button" hidden data-copied="${t[11]}" data-manual="${t[12]}" aria-live="polite">${t[10]}</button><pre dir="ltr" tabindex="0"><code>${cmd}</code></pre></div></section>`
 return `<section id="install" class="cli-release"><h2>${t[0]}</h2><p>${t[2]}</p>
 <div class="row"><a class="btn" href="/client/#/cli">${t[5]}</a><a class="link" href="/downloads/${deb}" download>${t[1]}</a><a class="link" href="/downloads/${deb}.sha256" download>SHA256</a></div>
 ${block(t[3],t[4],`curl -fLO https://alilabsx.com/downloads/${deb} &amp;&amp;
printf '%s  %s\\n' ${digest} ${deb} | sha256sum -c - &amp;&amp;
sudo apt install ./${deb}`)}
 ${block(t[5],t[6], 'alx-r5 --version\nalx-r5 --help\nalx-r5 platform')}
 ${block(t[7],t[8], 'alx-r5 doctor\nalx-r5 auth login\nalx-r5 infra')}
 ${block(t[9], '', 'alx-r5 pilot-logout\nsudo apt remove alx-cli-r5')}</section>`
}

const guide = {
 en: ['Explore the command line','Inspect seven infrastructure inventories from one Linux terminal. Check the local platform after signing in or connect to a provisioned ALX service.','Local platform','Check the system profile and whether tools are on your path.','Infrastructure','With service access, browse hardware, services, containers, processes, networks, storage and tools.','Connections','Review available applications and provider metadata. A local hint alone does not confirm account access.','Software','Inspect package compatibility before deciding what to install. Installation is a separate action that can change the machine.','If the service is unavailable','Run the diagnostic as your regular user. Ask your administrator to provision the matching R5 service before signing in. Platform inspection requires only your ALX account.','Installation guide','Command reference'],
 ar: ['استكشف سطر الأوامر','افحص سبعة قوائم للبنية التحتية من طرفية لينكس. تحقق من النظام بعد تسجيل الدخول أو اتصل بخدمة ALX مجهزة.','النظام المحلي','تحقق من النظام والأدوات المتاحة في مسارك.','البنية التحتية','بعد تفعيل الخدمة تصفح العتاد والخدمات والحاويات والعمليات والشبكات والتخزين والأدوات.','الاتصالات','راجع التطبيقات وبيانات المزودين. وجود بيانات محلية لا يؤكد الوصول إلى الحساب.','البرمجيات','افحص توافق الحزم قبل التثبيت. التثبيت إجراء منفصل يغير الجهاز.','إذا تعذر الوصول للخدمة','شغل التشخيص بحسابك العادي واطلب من المسؤول إعداد خدمة R5 قبل تسجيل الدخول. الفحوص المحلية متاحة بعد تسجيل الدخول.','دليل التثبيت','مرجع الأوامر'],
 ur: ['کمانڈ لائن دیکھیں','لینکس ٹرمینل میں سات فہرستوں کا جائزہ لیں۔ مقامی نظام سائن ان کے بعد جانچیں یا تیار شدہ ALX سروس سے جڑیں۔','مقامی نظام','نظام کی تفصیل اور دستیاب آلات دیکھیں۔','بنیادی ڈھانچہ','سروس تک رسائی کے ساتھ ہارڈویئر، خدمات، کنٹینرز، عمل، نیٹ ورک، اسٹوریج اور آلات دیکھیں۔','رابطے','ایپس اور فراہم کنندگان کی تفصیل دیکھیں۔ مقامی معلومات اکاؤنٹ تک رسائی کا ثبوت نہیں ہیں۔','سافٹ ویئر','پیکیج کی مطابقت جانچیں۔ تنصیب الگ عمل ہے جو مشین کو تبدیل کر سکتا ہے۔','اگر سروس دستیاب نہ ہو','عام صارف کے طور پر تشخیص چلائیں۔ لاگ ان سے پہلے منتظم سے R5 سروس تیار کروائیں۔ سائن ان کے بعد جانچ دستیاب رہے گی۔','تنصیب کی رہنمائی','کمانڈز کی فہرست'],
 zh: ['探索命令行','在 Linux 终端查看七类基础设施。登录后检查本地平台，或连接已配置的 ALX 服务。','本地平台','检查系统配置以及路径中可用的工具。','基础设施','连接服务后，浏览硬件、服务、容器、进程、网络、存储和工具。','连接','查看应用及服务商信息。本地记录不能证明账号已授权。','软件','安装之前检查软件包兼容性。安装是单独的操作，会更改系统。','服务不可用时','请以普通用户运行诊断。登录前请管理员配置匹配的 R5 服务。登录后检查仍可使用。','安装指南','命令参考']
}
const commands = ['platform check cargo git docker','infra --browse','connections apps --available','tools inspect git']
export function cliPage(l,r,digest,setup) {
 const t=cli[l], g=guide[l], base=r+'ai-infrastructure/cli/'
 const intro = setup ? t[2] : g[1]
 const panel = (i) => `<article><h2>${g[2+i*2]}</h2><p>${g[3+i*2]}</p><code dir="ltr">alx-r5 ${commands[i]}</code></article>`
 return `<main id="main" class="cli-page"><div class="wrap">
 <div class="cli-head"><a href="${base}" dir="ltr"><img src="/brand/alx-cli-mark.svg" width="36" height="36" alt="">ALX CLI</a><a href="${setup?base+'#reference':base+'install/'}">${setup?g[13]:g[12]} ↗</a></div>
 ${setup ? `<div class="cli-guide">${install(l,digest).replace('<h2>','<h1>').replace('</h2>','</h1>').replaceAll('h3>','h2>')}<aside><h2>${g[10]}</h2><p>${g[11]}</p><code dir="ltr">alx-r5 doctor</code></aside></div>` :
 `<section class="cli-splash"><div><h1 dir="ltr">ALX CLI</h1><p>${intro}</p><div class="row"><a class="btn" href="${base}install/">${t[0]}</a><a class="link" href="#reference">${g[13]}</a></div></div>
 <div class="cli-screen" dir="ltr" aria-hidden="true"><b>ALX Infrastructure &nbsp; R5</b><pre>$ alx-r5 platform check git

  PATH CHECK
  + git

$ alx-r5 infra --help</pre><div>${'services containers processes network storage hardware tools'.split(' ').map(x=>`<span>${x}</span>`).join('')}</div></div></section>
 <section id="reference"><h2>${g[0]}</h2><p>${t[8]}</p><div class="cli-grid">${commands.map((_,i)=>panel(i)).join('')}</div></section>
 <div class="cli-tail"><p>${t[2]}</p><a class="btn" href="${base}install/">${g[12]}</a></div>`}
 </div></main>`
}
