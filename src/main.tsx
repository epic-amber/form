import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './App.css'
import { CreateCommand } from './CreateCommand.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div style={{ minHeight: '100vh', padding: '24px', background: '#f5f5f5' }}>
      <CreateCommand />
    </div>
  </StrictMode>,
)
