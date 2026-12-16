// Pick the reading column before the story paints. The module reuses this result.
try {
  const gl = document.createElement('canvas').getContext('webgl2')
  document.documentElement.classList.add(gl ? 'has-webgl' : 'no3d')
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
} catch {
  document.documentElement.classList.add('no3d')
}
