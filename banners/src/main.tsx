import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import DitherKit from './Dither'
import './index.css'

// /?kit=dither opens the libraries.dev-style dither banners; default is the original blueprint studio.
const Root = new URLSearchParams(location.search).get('kit') === 'dither' ? DitherKit : App

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
)
