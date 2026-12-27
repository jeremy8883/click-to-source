import { act, createElement, StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeAll, expect, test, vi } from 'vitest'

// The plugin serves this; importing it installs the listeners.
import 'click-to-source/client'

// Stands in for a library component: its div is made without JSX, so has
// no source.
const Library = ({ children }: { children: ReactNode }) =>
  createElement('div', null, children)

const Button = ({ label }: { label: string }) => (
  <Library>
    <button>{label}</button>
  </Library>
)

const Page = () => (
  <main>
    <Button label="Save" />
  </main>
)

const shadow = () => document.querySelector('click-to-source')?.shadowRoot
const rows = () =>
  [...(shadow()?.querySelectorAll('.row') ?? [])].map(row => row.textContent)
const selected = () => shadow()?.querySelector('.row.selected')?.textContent

const altClick = (element: Element) => {
  const init = { bubbles: true, altKey: true, clientX: 10, clientY: 10 }
  element.dispatchEvent(new MouseEvent('click', init))
}
const press = (key: string) =>
  window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))

beforeAll(async () => {
  // jsdom doesn't scroll.
  Element.prototype.scrollIntoView = () => {}
  const container = document.createElement('div')
  document.body.append(container)
  await act(async () =>
    createRoot(container).render(
      <StrictMode>
        <Page />
      </StrictMode>,
    ),
  )
})

afterEach(() => press('Escape'))

test('lists the tags around the click, outermost first', () => {
  altClick(document.querySelector('button')!)

  expect(rows()).toEqual([
    '<StrictMode>client.test.tsx:44',
    '<Page>client.test.tsx:45',
    '<main>client.test.tsx:20',
    '<Button>client.test.tsx:21',
    '<Library>client.test.tsx:14',
    '<button>client.test.tsx:15',
  ])
  expect(selected()).toBe('<button>client.test.tsx:15')
})

test('arrow keys move up and down the tree', () => {
  altClick(document.querySelector('button')!)
  press('ArrowUp')
  press('ArrowUp')
  expect(selected()).toBe('<Button>client.test.tsx:21')
  press('ArrowDown')
  expect(selected()).toBe('<Library>client.test.tsx:14')
})

test('Enter opens the editor at the tag', () => {
  const fetch = vi.spyOn(window, 'fetch').mockResolvedValue(new Response())
  altClick(document.querySelector('button')!)
  press('ArrowUp')
  press('Enter')

  const url = new URL(String(fetch.mock.calls[0]?.[0]), 'http://x')
  expect(url.pathname).toBe('/__open-in-editor')
  expect(url.searchParams.get('file')).toMatch(/test\/client\.test\.tsx:14:3$/)
  expect(shadow()?.querySelector('.menu')).toBeNull()
})

test("the app doesn't see an Alt+click", () => {
  const onClick = vi.fn()
  document.body.addEventListener('click', onClick)
  altClick(document.querySelector('button')!)
  expect(onClick).not.toHaveBeenCalled()
})
