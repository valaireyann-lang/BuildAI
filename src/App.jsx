import { Toaster } from '@/components/ui/toaster'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider } from '@/lib/AuthContext';
import ScrollToTop from './composants/ScrollToTop';
import Connexion from '@/pages/Connexion';
import Register from '@/pages/Register';
import MotDePasseOublie from '@/pages/MotDePasseOublie';
import ResetPassword from '@/pages/ResetPassword';
import Home from './pages/Home';
import Consultation from './pages/Consultation';
import ProjectDetail from './pages/ProjectDetail';
import Conversations from './pages/Conversations';
import Admin from './pages/Admin';

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/connexion" element={<Connexion />} />
            <Route path="/register" element={<Register />} />
            <Route path="/mot-de-passe-oublie" element={<MotDePasseOublie />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/consultation" element={<Consultation />} />
            <Route path="/conversations" element={<Conversations />} />
            <Route path="/project/:id" element={<ProjectDetail />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
