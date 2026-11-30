import { Navigate, Route, Routes } from 'react-router-dom';
import Shell from './Shell';
import Dashboard from '../pages/Dashboard';
import Projects, { NewProject } from '../pages/Projects';
import ProjectPage from '../pages/ProjectPage';
import { ReportsList, ReportPage } from '../pages/Reports';
import Mail from '../pages/Mail';
import Integrations from '../pages/Integrations';
import Pitch from '../pitch/Pitch';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Pitch />} />
      <Route path="/pitch" element={<Pitch />} />
      <Route path="/app" element={<Shell />}>
        <Route index element={<Dashboard />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/new" element={<NewProject />} />
        <Route path="projects/:id/:tab?" element={<ProjectPage />} />
        <Route path="reports" element={<ReportsList />} />
        <Route path="reports/:id" element={<ReportPage />} />
        <Route path="mail" element={<Mail />} />
        <Route path="integrations" element={<Integrations />} />
      </Route>
      <Route path="*" element={<Navigate to="/app" replace />} />
    </Routes>
  );
}
