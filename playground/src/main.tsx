import '@mantine/core/styles.css'
import { MantineProvider } from '@mantine/core'
import { createRoot } from 'react-dom/client'
import { Settings } from './pages/Settings.tsx'

createRoot(document.getElementById('root')!).render(
  <MantineProvider>
    <Settings />
  </MantineProvider>,
)
