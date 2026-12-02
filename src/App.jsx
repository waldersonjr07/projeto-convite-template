import React, { useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useParams,
  useLocation,
} from 'react-router-dom';
import InvitePage from './pages/InvitePage';
import PanelPage from './pages/PanelPage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

function LegacyInviteRedirect() {
  const { slug } = useParams();
  return <Navigate to={slug ? `/c/${slug}` : '/painel'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Navigate to="/painel" replace />} />
        <Route path="/painel" element={<PanelPage />} />
        <Route path="/painel/:slug" element={<PanelPage />} />
        <Route path="/c/:slug" element={<InvitePage />} />
        <Route path="/convite/:slug" element={<LegacyInviteRedirect />} />
        <Route path="*" element={<Navigate to="/painel" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
