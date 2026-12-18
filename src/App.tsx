import { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AdminPage } from './pages/AdminPage';
import { PortfolioPage } from './pages/PortfolioPage';

type AppRoute = 'portfolio' | 'admin' | 'preview';

const APP_BASE = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

function getInitialRoute(): AppRoute {
  let path = window.location.pathname.replace(/\/+$/, '');
  if (APP_BASE && path.startsWith(APP_BASE)) {
    path = path.slice(APP_BASE.length);
  }
  if (path === '/admin' || window.location.hash === '#/admin') {
    return 'admin';
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get('preview') === 'draft') {
    return 'preview';
  }
  return 'portfolio';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);

  useEffect(() => {
    const onPopState = () => {
      setRoute(getInitialRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (next: AppRoute) => {
    const url =
      next === 'admin'
        ? `${APP_BASE}/admin`
        : next === 'preview'
          ? `${APP_BASE}/?preview=draft`
          : APP_BASE ? `${APP_BASE}/` : '/';
    window.history.pushState({}, '', url);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <ErrorBoundary>
      {route === 'admin' ? (
        <AdminPage
          onNavigateHome={() => navigate('portfolio')}
          onPreviewDraft={() => navigate('preview')}
        />
      ) : (
        <PortfolioPage
          previewDraft={route === 'preview'}
          onNavigateAdmin={() => navigate('admin')}
          onExitPreview={() => navigate('admin')}
        />
      )}
    </ErrorBoundary>
  );
}
