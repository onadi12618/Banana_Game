import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ClassicMode from './pages/ClassicMode';
import Leaderboard from './pages/Leaderboard';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import DailyChallenge from './pages/DailyChallenge';
import { applyTheme, getSavedTheme, SETTINGS_KEY } from './theme';

function App() {
  const [theme, setTheme] = useState(() => getSavedTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const onThemeEvent = (event) => {
      const nextTheme = event?.detail === 'dark' ? 'dark' : 'light';
      setTheme((prev) => (prev === nextTheme ? prev : nextTheme));
    };

    const onStorage = (event) => {
      if (event.key === null || event.key === SETTINGS_KEY) {
        setTheme(getSavedTheme());
      }
    };

    window.addEventListener('banana-theme-change', onThemeEvent);
    window.addEventListener('storage', onStorage);

    return () => {
      window.removeEventListener('banana-theme-change', onThemeEvent);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/game" element={<ClassicMode />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/daily" element={<DailyChallenge />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
