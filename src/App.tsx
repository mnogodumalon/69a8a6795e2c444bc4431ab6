import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import SchadenskategorienPage from '@/pages/SchadenskategorienPage';
import SchadensberichtePage from '@/pages/SchadensberichtePage';
import SchnellmeldungPage from '@/pages/SchnellmeldungPage';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardOverview />} />
          <Route path="schadenskategorien" element={<SchadenskategorienPage />} />
          <Route path="schadensberichte" element={<SchadensberichtePage />} />
          <Route path="schnellmeldung" element={<SchnellmeldungPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}