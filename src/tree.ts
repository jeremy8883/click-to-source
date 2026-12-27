import type { Source } from './source.ts'

// The few fields of React's internal fiber that this reads.
export interface Fiber {
  type: unknown
  stateNode: unknown
  memoizedProps: unknown
  return: Fiber | null
  child: Fiber | null
  sibling: Fiber | null
}

export interface Row {
  name: string
  source: Source
  fiber: Fiber
}

const locations = (): WeakMap<object, Source> =>
  (globalThis.__clickToSourceLocations ??= new WeakMap())

// React stores an element's fiber on it under a key like __reactFiber$abc.
// Elements React didn't render (say, inside an editor widget) use the
// nearest one above them that it did.
export const fiberOf = (element: Element): Fiber | undefined => {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const key = Object.keys(node).find(k => k.startsWith('__reactFiber$'))
    if (key) return (node as unknown as Record<string, Fiber>)[key]
  }
  return undefined
}

const sourceOf = (fiber: Fiber): Source | undefined => {
  const props = fiber.memoizedProps
  if (typeof props !== 'object' || props === null) return undefined
  return locations().get(props)
}

const nameOf = (type: unknown): string => {
  if (typeof type === 'string') return type
  // React's own tags are symbols like Symbol.for('react.strict_mode').
  if (typeof type === 'symbol') {
    const words = (type.description ?? 'anonymous').replace(/^react\./, '')
    return words
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('')
  }
  if (typeof type === 'function' || (typeof type === 'object' && type)) {
    const t = type as {
      displayName?: string
      name?: string
      render?: unknown
      type?: unknown
    }
    // Libraries often name components like "@scope/package/Button".
    if (t.displayName) return t.displayName.split('/').pop() ?? t.displayName
    if (typeof type === 'function' && t.name) return t.name
    // forwardRef keeps the component in render, memo in type.
    if (t.render) return nameOf(t.render)
    if (t.type) return nameOf(t.type)
  }
  return 'Anonymous'
}

// Every tag written in the app's source that encloses the fiber, outermost
// first. Library components never call jsxDEV, so they have no source.
export const rowsFor = (fiber: Fiber): Row[] => {
  const rows: Row[] = []
  for (let f: Fiber | null = fiber; f; f = f.return) {
    const source = sourceOf(f)
    if (source) rows.push({ name: nameOf(f.type), source, fiber: f })
  }
  return rows.reverse()
}

// The DOM elements a fiber rendered: its own, or its nearest descendants'.
export const elementsOf = (fiber: Fiber): Element[] => {
  if (fiber.stateNode instanceof Element) return [fiber.stateNode]
  const elements: Element[] = []
  for (let child = fiber.child; child; child = child.sibling) {
    elements.push(...elementsOf(child))
  }
  return elements
}
