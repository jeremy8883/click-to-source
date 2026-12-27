# vite-plugin-click-to-source

Alt+click anything in a React app on the Vite dev server. A menu lists the JSX
tags around it, from the root down to what you clicked. Hover or use ↑/↓ to
highlight each one on the page; Enter opens your editor at that line, and C
copies `path:line`.

```ts
import react from '@vitejs/plugin-react'
import { clickToSource } from 'vite-plugin-click-to-source'

export default defineConfig({
  plugins: [react(), clickToSource()],
})
```

It does nothing in a build. Set `LAUNCH_EDITOR` if Vite doesn't open the right
editor. How it works: [DESIGN.md](DESIGN.md).

```sh
pnpm dev     # the playground
pnpm check   # types, formatting, tests
```
