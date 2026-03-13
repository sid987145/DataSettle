import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { CsvDataProvider } from "./context/CsvDataContext.jsx";

createRoot(document.getElementById('root')).render(
  <CsvDataProvider>
    <StrictMode>
      <App />
    </StrictMode>
  </CsvDataProvider>,
)
