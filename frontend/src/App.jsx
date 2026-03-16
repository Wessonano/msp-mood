import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Mood from './pages/Mood';
import MoodHistory from './pages/MoodHistory';
import MspChecklist from './pages/MspChecklist';
import MspProfile from './pages/MspProfile';
import MspTimeline from './pages/MspTimeline';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="mood" element={<Mood />} />
          <Route path="mood/history" element={<MoodHistory />} />
          <Route path="msp" element={<MspChecklist />} />
          <Route path="msp/profile" element={<MspProfile />} />
          <Route path="msp/timeline" element={<MspTimeline />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
