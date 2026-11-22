import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  error: Error | null;
}

class AppErrorBoundary extends React.Component<
  React.PropsWithChildren,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ATA runtime error]', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      const message = this.state.error.message || 'Unknown runtime error';

      return (
        <main
          dir="rtl"
          lang="fa"
          style={{
            minHeight: '100vh',
            display: 'grid',
            placeItems: 'center',
            padding: '24px',
            background: '#07111D',
            color: '#F2F6F8',
            fontFamily: 'Estedad, sans-serif',
          }}
        >
          <section
            style={{
              width: 'min(100%, 680px)',
              padding: '24px',
              border: '1px solid #C9A227',
              borderRadius: '16px',
              background: '#001325',
            }}
          >
            <p style={{ color: '#00D2F8', fontWeight: 700 }}>ATA BATTERY · خطای اجرایی</p>
            <h1 style={{ fontSize: '22px', margin: '12px 0' }}>
              بارگذاری صفحه با خطا متوقف شد
            </h1>
            <p style={{ color: '#C4C6CD', lineHeight: 1.9 }}>
              به‌جای نمایش صفحه خالی، خطای واقعی برای عیب‌یابی ثبت شده است.
            </p>
            <pre
              dir="ltr"
              style={{
                whiteSpace: 'pre-wrap',
                overflowWrap: 'anywhere',
                padding: '14px',
                marginTop: '16px',
                borderRadius: '8px',
                background: '#02070E',
                color: '#F2F6F8',
                fontSize: '12px',
              }}
            >
              {message}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                marginTop: '18px',
                padding: '12px 18px',
                borderRadius: '8px',
                background: '#00D2F8',
                color: '#001325',
                fontWeight: 700,
              }}
            >
              بارگذاری مجدد
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('ATA app root element (#root) was not found.');
}

createRoot(rootElement).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>,
);
