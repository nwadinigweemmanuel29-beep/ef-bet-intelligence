import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('EF BET INTELLIGENCE render error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ minHeight: '100vh', background: '#090d16', color: '#edf2fb', padding: '32px', fontFamily: 'Arial, sans-serif' }}>
          <h1 style={{ color: '#e6c887' }}>EF BET INTELLIGENCE</h1>
          <h2>The dashboard could not load.</h2>
          <p>A rendering error was caught so the page does not remain blank.</p>
          <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', background: '#151e2c', padding: '16px', borderRadius: '8px', color: '#ffb4a8' }}>{String(this.state.error?.stack || this.state.error)}</pre>
          <p>Please share this error text with support so it can be fixed.</p>
        </main>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  document.body.innerHTML = '<main style="padding:24px;font-family:Arial;background:#090d16;color:#fff;min-height:100vh"><h1>EF BET INTELLIGENCE</h1><p>Startup error: the #root element is missing from index.html.</p></main>';
} else {
  createRoot(rootElement).render(
    <React.StrictMode>
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </React.StrictMode>
  );
}
