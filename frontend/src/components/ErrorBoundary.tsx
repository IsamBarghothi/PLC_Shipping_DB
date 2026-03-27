import type { ErrorInfo, ReactNode } from 'react'
import React from 'react'

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
  errorInfo: ErrorInfo | null
}

export default class ErrorBoundary extends React.Component<Props, State> {
  state: State = {
    error: null,
    errorInfo: null,
  }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ error, errorInfo })
    // You can also log error details to an error reporting service here.
  }

  render() {
    const { error, errorInfo } = this.state

    if (error) {
      return (
        <div style={{ padding: 24 }}>
          <h1>Something went wrong.</h1>
          <p style={{ whiteSpace: 'pre-wrap' }}>{error.toString()}</p>
          {errorInfo?.componentStack && (
            <details style={{ whiteSpace: 'pre-wrap', marginTop: 16 }}>
              {errorInfo.componentStack}
            </details>
          )}
        </div>
      )
    }

    return this.props.children
  }
}
