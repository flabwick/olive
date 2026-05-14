import './styles/tokens.css'
import './styles/grain.css'
import './styles/patterns.css'
import './styles/tailwind.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { router } from '@/app/router'

const rootEl = document.getElementById('root')
if (!rootEl) throw new Error('No root element')
ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
)
