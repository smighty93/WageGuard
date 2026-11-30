import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import Benchmarks from './pages/Benchmarks';
import Contractors from './pages/Contractors';
import Home from './pages/Home';
import Insights from './pages/Insights';
import LabourRights from './pages/LabourRights';
import LogWork from './pages/LogWork';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Register from './pages/Register';
import WorkdayDetails from './pages/WorkdayDetails';

function ProtectedLayout({ children }) {
  return (
    <ProtectedRoute>
      <Navbar />
      {children}
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <ProtectedLayout>
                <Home />
              </ProtectedLayout>
            }
          />
          <Route
            path="/log-work"
            element={
              <ProtectedLayout>
                <LogWork />
              </ProtectedLayout>
            }
          />
          <Route
            path="/workday/:id"
            element={
              <ProtectedLayout>
                <WorkdayDetails />
              </ProtectedLayout>
            }
          />
          <Route
            path="/benchmarks"
            element={
              <ProtectedLayout>
                <Benchmarks />
              </ProtectedLayout>
            }
          />
          <Route
            path="/insights"
            element={
              <ProtectedLayout>
                <Insights />
              </ProtectedLayout>
            }
          />
          <Route
            path="/contractors"
            element={
              <ProtectedLayout>
                <Contractors />
              </ProtectedLayout>
            }
          />
          <Route
            path="/rights"
            element={
              <ProtectedLayout>
                <LabourRights />
              </ProtectedLayout>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedLayout>
                <Profile />
              </ProtectedLayout>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
