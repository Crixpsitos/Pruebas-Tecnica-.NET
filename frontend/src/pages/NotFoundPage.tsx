import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="card stack">
      <h1 className="h1">404</h1>
      <div className="muted">Ruta no encontrada</div>
      <div>
        <Link to="/users" className="link">
          Ir a Usuarios
        </Link>
      </div>
    </div>
  )
}
