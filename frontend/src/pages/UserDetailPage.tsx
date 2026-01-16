import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/endpoints'
import type { UserResponseDTO } from '../api/types'

function formatDate(iso?: string): string {
  if (!iso) return '-'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString()
}

export default function UserDetailPage() {
  const { id } = useParams()

  if (!id) {
    return (
      <div className="stack">
        <div className="pageHeader">
          <div>
            <h1 className="h1">Detalle usuario</h1>
          </div>
          <div className="row">
            <Link to="/users" className="btn">
              Volver
            </Link>
          </div>
        </div>
        <div className="alert alert--error">ID inválido</div>
      </div>
    )
  }

  const [user, setUser] = useState<UserResponseDTO | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return

    const ac = new AbortController()

    setLoading(true)
    setError(null)

    api
      .getUser(id, ac.signal)
      .then((u) => {
        if (ac.signal.aborted) return
        setUser(u)
      })
      .catch((e) => {
        if (ac.signal.aborted) return
        setError(e?.message ?? 'Error cargando usuario')
      })
      .finally(() => {
        if (ac.signal.aborted) return
        setLoading(false)
      })

    return () => ac.abort()
  }, [id])

  return (
    <div className="stack">
      <div className="pageHeader">
        <div>
          <h1 className="h1">Detalle usuario</h1>
        </div>
        <div className="row">
          <Link to="/users" className="btn">
            Volver
          </Link>
        </div>
      </div>

      {error ? <div className="alert alert--error">{error}</div> : null}

      <div className="card stack">
        {loading ? (
          <div className="muted">Cargando…</div>
        ) : user ? (
          <>
            <div className="grid grid--form">
              <div>
                <div className="muted">ID</div>
                <div>{user.id ?? '-'}</div>
              </div>
              <div>
                <div className="muted">Creado</div>
                <div>{formatDate(user.createdAt)}</div>
              </div>
            </div>

            <div className="grid grid--form">
              <div>
                <div className="muted">Nombre</div>
                <div>{user.fullName ?? '-'}</div>
              </div>
              <div>
                <div className="muted">Teléfono</div>
                <div>{user.phone ?? '-'}</div>
              </div>
            </div>

            <div>
              <div className="muted">Dirección</div>
              <div>{user.address ?? '-'}</div>
            </div>

            <div className="grid grid--form">
              <div>
                <div className="muted">País</div>
                <div>{user.country?.name ?? '-'}</div>
              </div>
              <div>
                <div className="muted">Departamento</div>
                <div>{user.department?.name ?? '-'}</div>
              </div>
            </div>

            <div>
              <div className="muted">Municipio</div>
              <div>{user.municipality?.name ?? '-'}</div>
            </div>
          </>
        ) : (
          <div className="muted">Sin datos</div>
        )}
      </div>
    </div>
  )
}
