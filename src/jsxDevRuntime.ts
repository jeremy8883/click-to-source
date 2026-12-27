// Stands in for react/jsx-dev-runtime in the app's own modules. React 19
// ignores the source location the JSX transform passes; this keeps it,
// against the element's props object, which React keeps on the fiber.
import { Fragment, jsxDEV as reactJsxDEV } from 'react/jsx-dev-runtime'
import type { Source } from './source.ts'

const locations: WeakMap<object, Source> =
  (globalThis.__clickToSourceLocations ??= new WeakMap())

export const jsxDEV: typeof reactJsxDEV = (...args) => {
  const element = reactJsxDEV(...args)
  const { fileName, lineNumber, columnNumber } = args[4] ?? {}
  const props: unknown = element.props
  if (
    fileName !== undefined &&
    lineNumber !== undefined &&
    typeof props === 'object' &&
    props !== null
  ) {
    locations.set(props, {
      fileName,
      lineNumber,
      columnNumber: columnNumber ?? 1,
    })
  }
  return element
}

export { Fragment }
