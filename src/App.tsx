import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { HabitsProvider } from './context/HabitsContext';
import { ToastProvider } from './context/ToastContext';
import { DailyDashboard } from './pages/DailyDashboard';
import { WeeklyGrid } from './pages/WeeklyGrid';
import { StatsPage } from './pages/StatsPage';
import { SettingsPage } from './pages/Settings';
import { HabitDetail } from './pages/HabitDetail';

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <HabitsProvider>
          <ToastProvider>
            <Routes>
              <Route path="/" element={<DailyDashboard />} />
              <Route path="/week" element={<WeeklyGrid />} />
              <Route path="/stats" element={<StatsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/habit/:id" element={<HabitDetail />} />
            </Routes>
          </ToastProvider>
        </HabitsProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
