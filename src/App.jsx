import React from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useParams,
} from 'react-router-dom';
import InvitePage from './pages/InvitePage';
import PanelPage from './pages/PanelPage';

function LegacyInviteRedirect() {
  const { slug } = useParams();
  return <Navigate to={slug ? `/c/${slug}` : '/painel'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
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
