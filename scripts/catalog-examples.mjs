export const PREVIEW_FENCE = /^(```html preview[^\r\n]*\r?\n)([\s\S]*?)^(```[ \t]*\r?)$/gm

const illustrations = {
  'entry-01.webp': 'article-cover.svg',
  'article-cover.svg': 'article-cover.svg',
  'moises-hero.jpg': 'profile-illustration.svg',
  'pic01.webp': 'promo-illustration.svg',
}

export const portableIllustrations = [...new Set(Object.values(illustrations))]

// These equivalents are documented in mxvi/THIRD-PARTY-NOTICES.md.
const brandSymbols = {
  react: 'icon-code',
  node: 'icon-network',
  typescript: 'icon-file',
  htb: 'icon-shield',
  aws: 'icon-server',
  'cloudflare-cloud': 'icon-layers',
  nestjs: 'icon-module',
  github: 'icon-repository',
  linkedin: 'icon-people',
  youtube: 'icon-video',
  x: 'icon-message',
  'claude-code': 'icon-terminal',
  claude: 'icon-spark',
  'anthropic-wordmark': 'icon-panels',
  'github-wordmark': 'icon-panels',
}

export function portableMarkup(html) {
  return html
    .replace(/\/mxvi\/assets\/examples\/brand-sprite\.svg#([\w-]+)(?=")/g, (_, id) => {
      if (!Object.hasOwn(brandSymbols, id)) throw new Error(`Missing packaged symbol for ${id}`)
      return `/mxvi/assets/sprite.svg#${brandSymbols[id]}`
    })
    .replace(/<img\b[^>]*\bsrc="\/mxvi\/assets\/examples\/([^"]+)"[^>]*>/g, (tag, file) => {
      if (!Object.hasOwn(illustrations, file)) throw new Error(`Missing packaged illustration for ${file}`)
      const image = tag.replace(`/examples/${file}`, `/illustrations/${illustrations[file]}`)
      if (file === 'moises-hero.jpg') {
        return image.replace(/\balt="[^"]*"/, 'alt="Ilustración de perfil"').replace('width="952"', 'width="960"')
      }
      return image.replace('width="1376" height="768"', 'width="1280" height="720"')
        .replace('width="1920" height="1920"', 'width="960" height="960"')
    })
    .replace(/(["(])\/mxvi\//g, '$1./mxvi/')
}

export function portableCatalog(source) {
  return source.replace(PREVIEW_FENCE, (_, opening, body, closing) => opening + portableMarkup(body) + closing)
}
