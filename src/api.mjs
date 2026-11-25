// The one place the API address is decided. The page policy and the client bundle both read it from here,
// so a build that points somewhere else gets a policy that allows exactly that place.
export const DEFAULT_API = 'https://novaops.alilabsx.com/api/public'
export const apiBase = env => env ?? DEFAULT_API
export const apiOrigin = env => {
  const base = apiBase(env)
  try { return new URL(base).origin } catch { throw new Error(`The API address is not a URL: ${base}`) }
}
