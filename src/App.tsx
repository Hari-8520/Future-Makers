import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import LandingPage from '@/pages/LandingPage';
import DashboardPage from '@/pages/DashboardPage';
import InterviewConfigPage from '@/pages/InterviewConfigPage';
import ChatPage from '@/pages/ChatPage';
import FeedbackPage from '@/pages/FeedbackPage';
import ExportPage from '@/pages/ExportPage';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/interview/config" element={<InterviewConfigPage />} />
          <Route path="/interview/chat" element={<ChatPage />} />
          <Route path="/feedback" element={<FeedbackPage />} />
          <Route path="/export" element={<ExportPage />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
