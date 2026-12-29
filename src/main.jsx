import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './styles/global.css'

// Vite's BASE_URL carries the trailing slash; react-router wants it without.
const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

// THE DEBUG PANEL IS LOCAL ONLY, and gated twice on purpose. `isLocal()`
// is a hostname test, so it is false on www.urvivarma.com whatever the build
// says, and the dynamic import means Vite splits the panel into its own
// chunk that the live site never requests. Dropping either guard would put
// developer controls on the public site. See DESIGN.md §14.
const isLocal = () =>
  ['localhost', '127.0.0.1', '[::1]', '0.0.0.0'].includes(location.hostname) ||
  location.hostname.endsWith('.localhost')

if (import.meta.env.DEV || isLocal()) {
  import('./debug/mount.js')
    .then((m) => m.mountDebug())
    .catch(() => {})
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
