import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/endpoints'
import type { LocationItemDTO, UserCreateDTO, UserResponseDTO, UserUpdateDTO, Id } from '../api/types'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import Modal from '../components/Modal'

type UserFormState = {
  id?: Id
  full_name: string
  phone: string
  address: string
  countryId?: Id
  departmentId?: Id
  municipalityId?: Id
}

function toDateTimeLocalValue(iso?: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function toIsoOrEmpty(datetimeLocal: string): string {
  if (!datetimeLocal) return ''
  const d = new Date(datetimeLocal)
  if (Number.isNaN(d.getTime())) return ''
  return d.toISOString()
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserResponseDTO[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [countries, setCountries] = useState<LocationItemDTO[]>([])
  const [departments, setDepartments] = useState<LocationItemDTO[]>([])
  const [municipalities, setMunicipalities] = useState<LocationItemDTO[]>([])

  const [searchTerm, setSearchTerm] = useState('')
  const [countryId, setCountryId] = useState<Id | ''>('')
  const [departmentId, setDepartmentId] = useState<Id | ''>('')
  const [municipalityId, setMunicipalityId] = useState<Id | ''>('')
  const [fromDateLocal, setFromDateLocal] = useState('')
  const [toDateLocal, setToDateLocal] = useState('')

  const rawFilters = useMemo(
    () => ({
      SearchTerm: searchTerm,
      CountryId: countryId || undefined,
      DepartmentId: departmentId || undefined,
      MunicipalityId: municipalityId || undefined,
      FromDate: toIsoOrEmpty(fromDateLocal) || undefined,
      ToDate: toIsoOrEmpty(toDateLocal) || undefined,
    }),
    [searchTerm, countryId, departmentId, municipalityId, fromDateLocal, toDateLocal],
  )

  const debouncedFilters = useDebouncedValue(rawFilters, 450)

  const hasAnyFilter = useMemo(() => {
    return Boolean(
      searchTerm.trim() ||
        countryId ||
        departmentId ||
        municipalityId ||
        fromDateLocal ||
        toDateLocal,
    )
  }, [searchTerm, countryId, departmentId, municipalityId, fromDateLocal, toDateLocal])

  useEffect(() => {
    const ac = new AbortController()
    api
      .getCountries(ac.signal)
      .then(setCountries)
      .catch((e) => setError(e?.message ?? 'Error cargando países'))

    return () => ac.abort()
  }, [])

  useEffect(() => {
    if (!countryId) {
      setDepartments([])
      setDepartmentId('')
      setMunicipalities([])
      setMunicipalityId('')
      return
    }

    const ac = new AbortController()
    api
      .getDepartments(countryId, ac.signal)
      .then((items) => {
        setDepartments(items)
        setDepartmentId('')
        setMunicipalities([])
        setMunicipalityId('')
      })
      .catch((e) => setError(e?.message ?? 'Error cargando departamentos'))

    return () => ac.abort()
  }, [countryId])

  useEffect(() => {
    if (!departmentId) {
      setMunicipalities([])
      setMunicipalityId('')
      return
    }

    const ac = new AbortController()
    api
      .getMunicipalities(departmentId, ac.signal)
      .then((items) => {
        setMunicipalities(items)
        setMunicipalityId('')
      })
      .catch((e) => setError(e?.message ?? 'Error cargando municipios'))

    return () => ac.abort()
  }, [departmentId])

  const lastRequestRef = useRef(0)
  useEffect(() => {
    const reqId = Date.now()
    lastRequestRef.current = reqId

    const ac = new AbortController()
    setLoading(true)
    setError(null)

    if (hasAnyFilter) {
      api
        .searchUsers(debouncedFilters, ac.signal)
        .then((data) => {
          if (lastRequestRef.current !== reqId) return
          setUsers(Array.isArray(data?.users) ? data.users : [])
        })
        .catch((e) => {
          if (ac.signal.aborted) return
          setError(e?.message ?? 'Error cargando usuarios')
        })
        .finally(() => {
          if (lastRequestRef.current !== reqId) return
          setLoading(false)
        })
    } else {
      api
        .getUsers(ac.signal)
        .then((data) => {
          if (lastRequestRef.current !== reqId) return
          setUsers(Array.isArray(data) ? data : [])
        })
        .catch((e) => {
          if (ac.signal.aborted) return
          setError(e?.message ?? 'Error cargando usuarios')
        })
        .finally(() => {
          if (lastRequestRef.current !== reqId) return
          setLoading(false)
        })
    }

    return () => ac.abort()
  }, [hasAnyFilter, debouncedFilters])

  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [form, setForm] = useState<UserFormState>({
    full_name: '',
    phone: '',
    address: '',
  })

  const detailAbortRef = useRef<AbortController | null>(null)

  const [formDepartments, setFormDepartments] = useState<LocationItemDTO[]>([])
  const [formMunicipalities, setFormMunicipalities] = useState<LocationItemDTO[]>([])

  useEffect(() => {
    if (!modalOpen) return

    if (!form.countryId) {
      setFormDepartments([])
      setForm((f) => ({ ...f, departmentId: undefined, municipalityId: undefined }))
      setFormMunicipalities([])
      return
    }

    const ac = new AbortController()
    api
      .getDepartments(form.countryId, ac.signal)
      .then((items) => {
        setFormDepartments(items)
      })
      .catch((e) => setFormError(e?.message ?? 'Error cargando departamentos'))

    return () => ac.abort()
  }, [modalOpen, form.countryId])

  useEffect(() => {
    if (!modalOpen) return

    if (!form.departmentId) {
      setFormMunicipalities([])
      setForm((f) => ({ ...f, municipalityId: undefined }))
      return
    }

    const ac = new AbortController()
    api
      .getMunicipalities(form.departmentId, ac.signal)
      .then((items) => setFormMunicipalities(items))
      .catch((e) => setFormError(e?.message ?? 'Error cargando municipios'))

    return () => ac.abort()
  }, [modalOpen, form.departmentId])

  function openCreate() {
    setFormError(null)
    setFormDepartments([])
    setFormMunicipalities([])
    setForm({ full_name: '', phone: '', address: '' })
    setModalOpen(true)
  }

  function openEdit(u: UserResponseDTO) {
    setFormError(null)

    const next: UserFormState = {
      id: u.id,
      full_name: u.fullName ?? '',
      phone: u.phone ?? '',
      address: u.address ?? '',
      countryId: u.country?.id,
      departmentId: u.department?.id,
      municipalityId: u.municipality?.id,
    }

    setForm(next)
    setModalOpen(true)

    if (!u.id) return
    detailAbortRef.current?.abort()
    const ac = new AbortController()
    detailAbortRef.current = ac
    setLoadingDetail(true)
    api
      .getUser(u.id, ac.signal)
      .then((detail) => {
        if (ac.signal.aborted) return
        setForm((f) => ({
          ...f,
          id: detail.id,
          full_name: detail.fullName ?? f.full_name,
          phone: detail.phone ?? f.phone,
          address: detail.address ?? f.address,
          countryId: detail.country?.id ?? f.countryId,
          departmentId: detail.department?.id ?? f.departmentId,
          municipalityId: detail.municipality?.id ?? f.municipalityId,
        }))
      })
      .catch((e) => {
        if (ac.signal.aborted) return
        setFormError(e?.message ?? 'Error cargando detalle del usuario')
      })
      .finally(() => {
        if (ac.signal.aborted) return
        setLoadingDetail(false)
      })
  }

  async function onSave() {
    setFormError(null)

    if (!form.full_name.trim()) {
      setFormError('El nombre es requerido')
      return
    }
    if (!form.address.trim()) {
      setFormError('La dirección es requerida')
      return
    }

    setSaving(true)
    try {
      if (form.id) {
        const payload: UserUpdateDTO = {
          full_name: form.full_name,
          phone: form.phone || undefined,
          address: form.address,
          municipalityId: form.municipalityId,
        }
        await api.updateUser(form.id, payload)
      } else {
        const payload: UserCreateDTO = {
          full_name: form.full_name,
          phone: form.phone || undefined,
          address: form.address,
          municipalityId: form.municipalityId,
        }
        await api.createUser(payload)
      }

      setModalOpen(false)

      if (hasAnyFilter) {
        const data = await api.searchUsers(debouncedFilters)
        setUsers(Array.isArray(data?.users) ? data.users : [])
      } else {
        const data = await api.getUsers()
        setUsers(Array.isArray(data) ? data : [])
      }
    } catch (e: any) {
      setFormError(e?.message ?? 'Error guardando usuario')
    } finally {
      setSaving(false)
    }
  }

  async function onDelete(id?: Id) {
    if (!id) return
    const ok = window.confirm('¿Eliminar este usuario?')
    if (!ok) return

    try {
      await api.deleteUser(id)
      if (hasAnyFilter) {
        const data = await api.searchUsers(debouncedFilters)
        setUsers(Array.isArray(data?.users) ? data.users : [])
      } else {
        const data = await api.getUsers()
        setUsers(Array.isArray(data) ? data : [])
      }
    } catch (e: any) {
      setError(e?.message ?? 'Error eliminando usuario')
    }
  }

  function clearFilters() {
    setSearchTerm('')
    setCountryId('')
    setDepartmentId('')
    setMunicipalityId('')
    setFromDateLocal('')
    setToDateLocal('')
  }

  return (
    <div className="stack">
      <div className="pageHeader">
        <div>
          <h1 className="h1">Usuarios</h1>
          <div className="muted">Gestión y búsqueda</div>
        </div>
        <div className="row">
          <button className="btn btn--primary" onClick={openCreate} type="button">
            + Crear
          </button>
          <button className="btn" onClick={clearFilters} type="button">
            Limpiar filtros
          </button>
        </div>
      </div>

      <div className="card">
        <div className="grid grid--filters">
          <div className="field">
            <label>Buscar</label>
            <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Nombre, teléfono..." />
          </div>

          <div className="field">
            <label>País</label>
            <select value={countryId as any} onChange={(e) => setCountryId(e.target.value || '')}>
              <option value="">Todos</option>
              {countries.map((c) => (
                <option key={String(c.id)} value={String(c.id)}>
                  {c.name ?? '(sin nombre)'}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Departamento</label>
            <select
              value={departmentId as any}
              onChange={(e) => setDepartmentId(e.target.value || '')}
              disabled={!countryId}
            >
              <option value="">Todos</option>
              {departments.map((d) => (
                <option key={String(d.id)} value={String(d.id)}>
                  {d.name ?? '(sin nombre)'}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Municipio</label>
            <select
              value={municipalityId as any}
              onChange={(e) => setMunicipalityId(e.target.value || '')}
              disabled={!departmentId}
            >
              <option value="">Todos</option>
              {municipalities.map((m) => (
                <option key={String(m.id)} value={String(m.id)}>
                  {m.name ?? '(sin nombre)'}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Desde</label>
            <input type="datetime-local" value={fromDateLocal} onChange={(e) => setFromDateLocal(e.target.value)} />
          </div>

          <div className="field">
            <label>Hasta</label>
            <input type="datetime-local" value={toDateLocal} onChange={(e) => setToDateLocal(e.target.value)} />
          </div>
        </div>
      </div>

      {error ? <div className="alert alert--error">{error}</div> : null}

      <div className="card">
        <div className="row row--between">
          <div className="muted">{loading ? 'Cargando…' : `${users.length} usuarios`}</div>
        </div>

        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Dirección</th>
                <th>País</th>
                <th>Departamento</th>
                <th>Municipio</th>
                <th>Creado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={String(u.id)}>
                  <td>{u.id ?? '-'}</td>
                  <td>{u.fullName ?? '-'}</td>
                  <td>{u.phone ?? '-'}</td>
                  <td>{u.address ?? '-'}</td>
                  <td>{u.country?.name ?? '-'}</td>
                  <td>{u.department?.name ?? '-'}</td>
                  <td>{u.municipality?.name ?? '-'}</td>
                  <td>{u.createdAt ? toDateTimeLocalValue(u.createdAt).replace('T', ' ') : '-'}</td>
                  <td className="actions">
                    {u.id ? (
                      <Link className="btn btn--small" to={`/users/${u.id}`}>
                        Ver
                      </Link>
                    ) : null}
                    <button className="btn btn--small" type="button" onClick={() => openEdit(u)}>
                      Editar
                    </button>
                    <button className="btn btn--small btn--danger" type="button" onClick={() => onDelete(u.id)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && !loading ? (
                <tr>
                  <td colSpan={9} className="muted">
                    No hay resultados
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title={form.id ? 'Editar usuario' : 'Crear usuario'} onClose={() => setModalOpen(false)}>
        <div className="stack">
          {formError ? <div className="alert alert--error">{formError}</div> : null}
          {loadingDetail ? <div className="muted">Cargando detalle…</div> : null}

          <div className="grid grid--form">
            <div className="field">
              <label>Nombre completo *</label>
              <input
                value={form.full_name}
                onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                placeholder="Ej: Juan Pérez"
              />
            </div>
            <div className="field">
              <label>Teléfono</label>
              <input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            </div>
          </div>

          <div className="field">
            <label>Dirección *</label>
            <input
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              placeholder="Calle 123 #45-67"
            />
          </div>

          <div className="grid grid--form">
            <div className="field">
              <label>País</label>
              <select
                value={form.countryId ? String(form.countryId) : ''}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    countryId: e.target.value || undefined,
                    departmentId: undefined,
                    municipalityId: undefined,
                  }))
                }
              >
                <option value="">(opcional)</option>
                {countries.map((c) => (
                  <option key={String(c.id)} value={String(c.id)}>
                    {c.name ?? '(sin nombre)'}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Departamento</label>
              <select
                value={form.departmentId ? String(form.departmentId) : ''}
                disabled={!form.countryId}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    departmentId: e.target.value || undefined,
                    municipalityId: undefined,
                  }))
                }
              >
                <option value="">(opcional)</option>
                {formDepartments.map((d) => (
                  <option key={String(d.id)} value={String(d.id)}>
                    {d.name ?? '(sin nombre)'}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Municipio</label>
              <select
                value={form.municipalityId ? String(form.municipalityId) : ''}
                disabled={!form.departmentId}
                onChange={(e) => setForm((f) => ({ ...f, municipalityId: e.target.value || undefined }))}
              >
                <option value="">(opcional)</option>
                {formMunicipalities.map((m) => (
                  <option key={String(m.id)} value={String(m.id)}>
                    {m.name ?? '(sin nombre)'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="row row--right">
            <button className="btn" type="button" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancelar
            </button>
            <button className="btn btn--primary" type="button" onClick={onSave} disabled={saving}>
              {saving ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
