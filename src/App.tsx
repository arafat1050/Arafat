import { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AdminPage } from './pages/AdminPage';
import { PortfolioPage } from './pages/PortfolioPage';

type AppRoute = 'portfolio' | 'admin' | 'preview';

function getInitialRoute(): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '');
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
      next === 'admin' ? '/admin' : next === 'preview' ? '/?preview=draft' : '/';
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
