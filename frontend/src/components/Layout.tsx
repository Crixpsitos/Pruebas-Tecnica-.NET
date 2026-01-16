import { Suspense } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import ErrorBoundary from './ErrorBoundary'

export default function Layout() {
  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__brand">Prueba Técnica</div>
        <nav className="topbar__nav">
          <NavLink to="/users" className={({ isActive }) => (isActive ? 'navlink navlink--active' : 'navlink')}>
            Usuarios
          </NavLink>
          <NavLink
            to="/locations"
            className={({ isActive }) => (isActive ? 'navlink navlink--active' : 'navlink')}
          >
            Ubicaciones
          </NavLink>
        </nav>
      </header>

      <main className="container">
        <ErrorBoundary>
          <Suspense fallback={<div className="card">Cargando…</div>}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  )
}
