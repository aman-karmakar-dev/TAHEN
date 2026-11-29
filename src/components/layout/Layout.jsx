import { Outlet } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import ScrollManager from '../ui/ScrollManager'

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <ScrollManager />
      <Header />

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
