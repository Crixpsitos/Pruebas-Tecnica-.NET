import { useEffect, useState } from 'react'
import { api } from '../api/endpoints'
import type { LocationItemDTO } from '../api/types'

export default function LocationsPage() {
  const [countries, setCountries] = useState<LocationItemDTO[]>([])
  const [selectedCountryId, setSelectedCountryId] = useState<string>('')
  const [departments, setDepartments] = useState<LocationItemDTO[]>([])
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>('')
  const [municipalities, setMunicipalities] = useState<LocationItemDTO[]>([])

  const [countryName, setCountryName] = useState('')
  const [departmentName, setDepartmentName] = useState('')
  const [municipalityName, setMunicipalityName] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function refreshCountries() {
    setLoading(true)
    setError(null)
    try {
      const data = await api.getCountries()
      setCountries(data)
    } catch (e: any) {
      setError(e?.message ?? 'Error cargando países')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshCountries()
  }, [])

  useEffect(() => {
    if (!selectedCountryId) {
      setDepartments([])
      setSelectedDepartmentId('')
      setMunicipalities([])
      return
    }

    const ac = new AbortController()
    api
      .getDepartments(selectedCountryId, ac.signal)
      .then((items) => {
        setDepartments(items)
        setSelectedDepartmentId('')
        setMunicipalities([])
      })
      .catch((e) => setError(e?.message ?? 'Error cargando departamentos'))

    return () => ac.abort()
  }, [selectedCountryId])

  useEffect(() => {
    if (!selectedDepartmentId) {
      setMunicipalities([])
      return
    }

    const ac = new AbortController()
    api
      .getMunicipalities(selectedDepartmentId, ac.signal)
      .then(setMunicipalities)
      .catch((e) => setError(e?.message ?? 'Error cargando municipios'))

    return () => ac.abort()
  }, [selectedDepartmentId])

  async function onCreateCountry() {
    if (!countryName.trim()) return
    setError(null)
    try {
      await api.createCountry({ name: countryName })
      setCountryName('')
      await refreshCountries()
    } catch (e: any) {
      setError(e?.message ?? 'Error creando país')
    }
  }

  async function onCreateDepartment() {
    if (!departmentName.trim() || !selectedCountryId) return
    setError(null)
    try {
      await api.createDepartment({ name: departmentName, countryId: selectedCountryId })
      setDepartmentName('')
      const deps = await api.getDepartments(selectedCountryId)
      setDepartments(deps)
    } catch (e: any) {
      setError(e?.message ?? 'Error creando departamento')
    }
  }

  async function onCreateMunicipality() {
    if (!municipalityName.trim() || !selectedDepartmentId) return
    setError(null)
    try {
      await api.createMunicipality({ name: municipalityName, departmentId: selectedDepartmentId })
      setMunicipalityName('')
      const mun = await api.getMunicipalities(selectedDepartmentId)
      setMunicipalities(mun)
    } catch (e: any) {
      setError(e?.message ?? 'Error creando municipio')
    }
  }

  return (
    <div className="stack">
      <div className="pageHeader">
        <div>
          <h1 className="h1">Ubicaciones</h1>
          <div className="muted">Catálogos</div>
        </div>
      </div>

      {error ? <div className="alert alert--error">{error}</div> : null}

      <div className="grid grid--2">
        <div className="card stack">
          <div className="h2">Países</div>
          <div className="row">
            <input value={countryName} onChange={(e) => setCountryName(e.target.value)} placeholder="Nuevo país" />
            <button className="btn btn--primary" type="button" onClick={onCreateCountry}>
              Agregar
            </button>
          </div>
          <select value={selectedCountryId} onChange={(e) => setSelectedCountryId(e.target.value)}>
            <option value="">Selecciona un país</option>
            {countries.map((c) => (
              <option key={String(c.id)} value={String(c.id)}>
                {c.name ?? '(sin nombre)'}
              </option>
            ))}
          </select>
          <div className="muted">{loading ? 'Cargando…' : `${countries.length} países`}</div>
        </div>

        <div className="card stack">
          <div className="h2">Departamentos</div>
          <div className="row">
            <input
              value={departmentName}
              onChange={(e) => setDepartmentName(e.target.value)}
              placeholder="Nuevo departamento"
              disabled={!selectedCountryId}
            />
            <button
              className="btn btn--primary"
              type="button"
              onClick={onCreateDepartment}
              disabled={!selectedCountryId}
            >
              Agregar
            </button>
          </div>
          <select
            value={selectedDepartmentId}
            onChange={(e) => setSelectedDepartmentId(e.target.value)}
            disabled={!selectedCountryId}
          >
            <option value="">Selecciona un departamento</option>
            {departments.map((d) => (
              <option key={String(d.id)} value={String(d.id)}>
                {d.name ?? '(sin nombre)'}
              </option>
            ))}
          </select>
          <div className="muted">{selectedCountryId ? `${departments.length} departamentos` : 'Selecciona país'}</div>
        </div>

        <div className="card stack">
          <div className="h2">Municipios</div>
          <div className="row">
            <input
              value={municipalityName}
              onChange={(e) => setMunicipalityName(e.target.value)}
              placeholder="Nuevo municipio"
              disabled={!selectedDepartmentId}
            />
            <button
              className="btn btn--primary"
              type="button"
              onClick={onCreateMunicipality}
              disabled={!selectedDepartmentId}
            >
              Agregar
            </button>
          </div>
          <div className="list">
            {selectedDepartmentId ? (
              municipalities.length ? (
                municipalities.map((m) => (
                  <div key={String(m.id)} className="list__item">
                    <div>{m.name ?? '(sin nombre)'}</div>
                    <div className="muted">#{m.id}</div>
                  </div>
                ))
              ) : (
                <div className="muted">Sin municipios</div>
              )
            ) : (
              <div className="muted">Selecciona departamento</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
