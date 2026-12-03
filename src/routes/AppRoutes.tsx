import { Navigate, Route, Routes } from 'react-router';
import { AppLayout } from '@/components/layout/AppLayout';
import { BoardPage } from '@/pages/BoardPage';
import { Dashboard } from '@/pages/Dashboard';
import { AuthPage } from '@/pages/AuthPage';
import { Profile } from '@/pages/Profile';
import { ProjectDetails } from '@/pages/ProjectDetails';
import { Projects } from '@/pages/Projects';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicOnlyRoute } from './PublicOnlyRoute';

export function AppRoutes() {
  return (
    <Routes>
      {/* Layout route: /login e /cadastro usam o MESMO AuthPage, que não é
          desmontado ao trocar de aba — assim a animação de deslizar funciona. */}
      <Route element={<PublicOnlyRoute><AuthPage /></PublicOnlyRoute>}>
        <Route path="/login" />
        <Route path="/cadastro" />
      </Route>

      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/projetos" element={<Projects />} />
        <Route path="/projetos/:projectId" element={<ProjectDetails />} />
        <Route path="/projetos/:projectId/quadros/:boardId" element={<BoardPage />} />
        <Route path="/perfil" element={<Profile />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
