import { Component, type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-void flex items-center justify-center p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-md w-full clip-corner bg-white/[0.03] border border-red-500/30 p-8 text-center"
          >
            <p className="font-mono text-amber text-[10px] tracking-[0.3em] mb-6">
              SIGNAL LOST
            </p>
            <h2 className="font-mono text-dust text-xl mb-3">Connection Error</h2>
            <p className="text-dust/50 text-sm leading-relaxed mb-6">
              Unable to reach the Voyager backend. Make sure the API server is running on{' '}
              <span className="text-ice font-mono">localhost:8000</span>.
            </p>
            {this.state.error && (
              <p className="font-mono text-red-400/60 text-xs mb-6 clip-corner-sm bg-red-500/10 border border-red-500/20 p-3 text-left break-all">
                {this.state.error.message}
              </p>
            )}
            <button
              onClick={this.handleReset}
              className="font-mono text-xs tracking-widest text-amber border border-amber/40 clip-corner-sm px-8 py-3 hover:bg-amber/10 transition-colors"
            >
              RETRY
            </button>
          </motion.div>
        </div>
      );
    }

    return this.props.children;
  }
}
