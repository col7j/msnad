import { Navigate, Route, Routes } from 'react-router-dom';
import Shell, { Guard } from './Shell';
import Login from '../pages/Login';
import Join from '../pages/Join';
import { PITCH_PATH } from './routes';
import Dashboard from '../pages/Dashboard';
import Projects, { NewProject } from '../pages/Projects';
import ProjectPage from '../pages/ProjectPage';
import { ReportsList, ReportPage } from '../pages/Reports';
import Mail from '../pages/Mail';
import Integrations from '../pages/Integrations';
import Pitch from '../pitch/Pitch';
import Remote from '../pitch/RemotePage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/join/:code" element={<Join />} />
      <Route path={PITCH_PATH} element={<Pitch />} />
      <Route path="/remote/:code?" element={<Remote />} />
      <Route path="/app" element={<Guard><Shell /></Guard>}>
        <Route index element={<Dashboard />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/new" element={<NewProject />} />
        <Route path="projects/:id/:tab?" element={<ProjectPage />} />
        <Route path="reports" element={<ReportsList />} />
        <Route path="reports/:id" element={<ReportPage />} />
        <Route path="mail" element={<Mail />} />
        <Route path="integrations" element={<Integrations />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
