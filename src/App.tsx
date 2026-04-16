import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import AdminPage from './pages/AdminPage';
import CategoryDetailPage from './pages/CategoryDetailPage';
import ProjectLandingPage from './pages/ProjectLandingPage';
import { Toaster } from 'sonner';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/du-an/:slug" element={<ProjectLandingPage />} />
        <Route path="/danh-muc/:slug" element={<CategoryDetailPage />} />
        <Route path="/admin/*" element={<AdminPage />} />
      </Routes>
      <Toaster position="top-right" />
    </Router>
  );
}
