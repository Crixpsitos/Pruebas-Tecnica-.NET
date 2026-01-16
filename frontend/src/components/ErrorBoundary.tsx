import { Component, type ReactNode } from 'react'

function toMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error
  try {
    return JSON.stringify(error)
  } catch {
    return 'Ocurrió un error'
  }
}

export default class ErrorBoundary extends Component<
  {
    children: ReactNode
    fallback?: (error: unknown) => ReactNode
  },
  { error: unknown }
> {
  state = { error: null as unknown }

  static getDerivedStateFromError(error: unknown) {
    return { error }
  }

  override render() {
    if (this.state.error) {
      if (this.props.fallback) return this.props.fallback(this.state.error)
      return <div className="alert alert--error">{toMessage(this.state.error)}</div>
    }

    return this.props.children
  }
}
