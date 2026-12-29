/**
 * Mounts the debug panel. Imported only from a dynamic import that cannot run
 * off a local host, so Vite puts this and the panel in their own chunk and
 * the live site never downloads either.
 */
import { createRoot } from 'react-dom/client'
import { createElement } from 'react'
import DebugPanel from './DebugPanel.jsx'

export function mountDebug() {
  if (document.getElementById('uv-debug-root')) return
  const node = document.createElement('div')
  node.id = 'uv-debug-root'
  document.body.appendChild(node)
  createRoot(node).render(createElement(DebugPanel))
}
