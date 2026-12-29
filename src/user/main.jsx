import '@fontsource/press-start-2p'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '../shared/styles/base.css'
import '../shared/styles/sections.css'
import UserApp from './UserApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <UserApp />
    </BrowserRouter>
  </StrictMode>,
)
