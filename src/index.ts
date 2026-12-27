import { readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import type { Plugin } from 'vite'

// The plugin's browser modules are served as virtual modules, read from the
// files next to this one, so the app needn't be able to reach this package.
const prefix = '\0click-to-source/'
const jsxDevRuntime = 'react/jsx-dev-runtime'
export const clientImport = 'click-to-source/client'

export const clickToSource = (): Plugin => {
  let root: string | undefined
  let base: string | undefined

  return {
    name: 'click-to-source',
    apply: 'serve',
    enforce: 'pre',
    configResolved(config) {
      root = config.root
      base = config.base
    },
    resolveId(source, importer, options) {
      if (options.ssr) return undefined
      const ours = importer?.startsWith(prefix) ?? false
      if (ours && source.startsWith('./')) return prefix + basename(source)
      // Our wrapper imports the real runtime; everything else gets ours.
      if (source === jsxDevRuntime && !ours) return `${prefix}jsxDevRuntime.js`
      if (source === clientImport) return `${prefix}client.js`
      return undefined
    },
    load(id) {
      if (!id.startsWith(prefix)) return undefined
      const code = readFileSync(
        join(import.meta.dirname, id.slice(prefix.length)),
        'utf-8',
      )
      return code
        .replace("'__ROOT__'", JSON.stringify(root))
        .replace("'__BASE__'", JSON.stringify(base))
    },
    // 'pre', so Vite then resolves the import like any other in the page.
    transformIndexHtml: {
      order: 'pre',
      handler: () => [
        {
          tag: 'script',
          attrs: { type: 'module' },
          children: `import ${JSON.stringify(clientImport)}`,
        },
      ],
    },
  }
}
