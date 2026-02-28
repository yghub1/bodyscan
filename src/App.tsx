import { HashRouter, Routes, Route } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import HomePage from './components/home/HomePage';
import ScanPage from './components/scan/ScanPage';
import HistoryPage from './components/history/HistoryPage';
import SettingsPage from './components/settings/SettingsPage';
import ActionPlanPage from './components/plan/ActionPlanPage';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/scan" element={<ScanPage />} />
          <Route path="/scan/:id" element={<ScanPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/plan/:scanId" element={<ActionPlanPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
