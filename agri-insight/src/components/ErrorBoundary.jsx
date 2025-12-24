import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        this.setState({ error, errorInfo });
        console.error("Uncaught error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-deepPurple text-white p-8 flex flex-col items-center justify-center">
                    <h1 className="text-3xl font-bold mb-4 text-red-400">Something went wrong.</h1>
                    <div className="bg-black/40 p-6 rounded-xl border border-white/10 max-w-2xl w-full overflow-auto">
                        <p className="font-mono text-sm text-red-300 mb-2">{this.state.error && this.state.error.toString()}</p>
                        <pre className="font-mono text-xs text-gray-400 whitespace-pre-wrap">
                            {this.state.errorInfo && this.state.errorInfo.componentStack}
                        </pre>
                    </div>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-6 px-6 py-2 bg-starlight text-deepPurple rounded-lg font-bold hover:bg-white transition-colors"
                    >
                        Reload Page
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
