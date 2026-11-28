// Google's code lives in its own module, so the browser fetches it only at the moment Google actually starts, which is after Accept.
const GA = 'G-612W223T3P'
type Tag = Window & { dataLayer?: unknown[] } & Record<string, unknown>
const w = window as unknown as Tag
let started = false

export function gtag(...args: unknown[]) { (w.dataLayer ??= []).push(args) }
export function startGoogle() {
  w[`ga-disable-${GA}`] = false
  if (started) return
  started = true
  // No advertising, and no personal details from the page or the form
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' })
  gtag('js', new Date())
  gtag('config', GA, { allow_google_signals: false, allow_ad_personalization_signals: false, page_location: location.origin + location.pathname, cookie_expires: 15552000, cookie_flags: 'SameSite=Lax;Secure' })
  const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${GA}`; document.head.append(s)
}
export function stopGoogle() { w[`ga-disable-${GA}`] = true }
