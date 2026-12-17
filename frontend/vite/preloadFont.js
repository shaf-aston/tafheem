/**
 * The Qur'an face asked for with the page, on the tabs that draw the Qur'an.
 *
 * The app's own faces (Noto Naskh Arabic, Inter) are not preloaded. Preloading
 * them shared a slow phone's connection with the page's code: measured on the
 * live site (4x CPU, 1.6 Mbps), Sarf, Home and Dictionary each showed 0.4 to
 * 0.7s sooner without them, and the layout shift stayed under 0.02 (2026-12-17).
 */

// The tabs that draw the Qur'an in its script (the app's own addresses, vercel.json), and its face.
const QURAN_TABS = /^\/(mem|memorise|quran)(\/|$)/
const QURAN_FACE = /^assets\/scheherazade-new-arabic-400-normal-[\w-]+\.woff2$/

const link = (file) => `<link rel="preload" as="font" type="font/woff2" href="/${file}" crossorigin>`
const builtIn = (bundle, face) => Object.keys(bundle ?? {}).find((name) => face.test(name))

/** The line that adds the Qur'an face's link on the tabs that draw it; '' when the face is not built. */
export function quranPreloadScript(bundle) {
  const file = builtIn(bundle, QURAN_FACE)
  return file ? `<script>if (${QURAN_TABS}.test(location.pathname)) document.head.insertAdjacentHTML('beforeend', '${link(file)}')</script>` : ''
}

/** For app.html only: the landing page has its own, lighter, type. */
export const preloadFont = {
  name: 'preload-font',
  transformIndexHtml: {
    order: 'post',
    handler(html, { filename, bundle }) {
      if (!filename.endsWith('app.html')) return html
      const script = quranPreloadScript(bundle)
      return script ? html.replace('</title>', `</title>\n    ${script}`) : html
    },
  },
}
