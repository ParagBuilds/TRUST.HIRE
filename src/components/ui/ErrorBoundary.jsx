import { Component } from 'react'
import { AlertTriangle } from 'lucide-react'
import Button from './Button'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-[#EF4444]/40 bg-[#171717] p-6 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-[#EF4444]" />
          <h3 className="mt-3 font-display text-base font-bold text-white">
            Module Error Caught
          </h3>
          <p className="mt-1 text-xs text-[#A3A3A3]">{this.state.errorMessage}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
          >
            Try Again
          </Button>
        </div>
      )
    }

    return this.props.children
  }
}
