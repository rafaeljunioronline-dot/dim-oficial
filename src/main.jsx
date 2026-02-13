import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { WalletProvider } from './contexts/WalletContext'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext' // <--- IMPORT NOVO

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <WalletProvider>
        <ThemeProvider> {/* <--- ENVOLVA TUDO AQUI */}
          <App />
        </ThemeProvider>
      </WalletProvider>
    </AuthProvider>
  </React.StrictMode>,
)