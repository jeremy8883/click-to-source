# Design

A Vite plugin for React apps, for development only. Alt+click anything on the
page and a menu lists every JSX tag around it, from the app's root down to the
thing you clicked. Hover a row to see that tag's elements highlighted on the
page; click it to open your editor at that file and line.

## Using it

- Hold **Alt** and the element under the pointer gets an outline.
- **Alt+click** opens the menu. The click goes no further: buttons and links
  don't react.
- The menu shows one row per JSX tag, outermost at the top. The tag you clicked
  is selected at the bottom.
- **↑ / ↓** (or hovering) moves up and down the tree. The selected row's
  elements are highlighted on the page.
- **Enter** or a click opens the editor at that line. **C** copies
  `path:line`, to paste into a chat with an agent. **Esc** or a click outside
  closes the menu.

## How it finds the source

Vite's development JSX transform passes every tag's
`{fileName, lineNumber, columnNumber}` to React's `jsxDEV`. React 19 ignores it.

The plugin puts a small wrapper between your code and `react/jsx-dev-runtime`.
It calls the real `jsxDEV` and remembers the location against the element's
`props` object, in a `WeakMap`. React keeps that same object on the element's
fiber as `memoizedProps`.

On Alt+click, the client finds the clicked element's fiber, walks up its
`return` chain, and keeps each fiber whose props have a remembered location.
Library components are compiled ahead of time and never call `jsxDEV`, so they
don't appear: only tags written in your source do.

Opening the editor uses Vite's own `/__open-in-editor` endpoint. Set
`LAUNCH_EDITOR` if Vite doesn't guess your editor.

## Choices

- **Parent chain, not owner chain.** The parent chain includes every tag that
  encloses the click, even ones passed in as `children` from another file. The
  owner chain would show only the components that rendered it, and skip the
  layout around it.
- **No patching of React.** [vite-plugin-react-click-to-component](https://github.com/ArnaudBarre/vite-plugin-react-click-to-component),
  which inspired this one, rewrites React's runtime with
  regular expressions to keep `source`. A wrapper around `jsxDEV` only relies
  on `fiber.memoizedProps` being the element's props, which React has kept for
  years.
- **A shadow root for the menu and highlight,** so the app's CSS can't restyle
  them and theirs can't leak into the app. It sits at the top of the stacking
  order, above modals.
- **Development only.** The plugin applies to `vite serve`. A build has no
  wrapper and no client.

## Limits

- Text that comes from a constant opens the tag that renders it, not the
  constant.
- Elements not rendered by React (for example inside a code editor widget)
  resolve to the nearest React element above them.
