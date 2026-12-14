import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import './index.css'
import { AuthProvider } from './lib/auth.jsx'
import { SiteProvider } from './lib/site.jsx'
import { ToastProvider } from './components/ui.jsx'
import { QuoteProvider } from './components/Quote.jsx'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Work from './pages/Work.jsx'
import Contact from './pages/Contact.jsx'
import Login from './pages/Login.jsx'
import Admin from './pages/Admin.jsx'

function PublicLayout() {
  return (<><Nav /><main style={{ minHeight: '60vh' }}><Outlet /></main><Footer /></>)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <SiteProvider>
        <ToastProvider>
          <QuoteProvider>
            <BrowserRouter>
              <Routes>
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/work" element={<Work />} />
                  <Route path="/contact" element={<Contact />} />
                </Route>
                <Route path="/login" element={<Login />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </QuoteProvider>
        </ToastProvider>
      </SiteProvider>
    </AuthProvider>
  </StrictMode>,
)
