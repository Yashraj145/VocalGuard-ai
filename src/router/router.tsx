import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import App from '../App';
import Login from '../pages/Login.tsx';
import Register from '../pages/Register.tsx';
import Dashboard from '../pages/Dashboard.tsx';
import Analyze from '../pages/Analyze.tsx';
import Results from '../pages/Results.tsx';
import History from '../pages/History.tsx';
import Profile from '../pages/Profile.tsx';
import { useAuthStore } from '../services/authStore';

// Protected Route Wrapper
const ProtectedRoute = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <App />, // App acts as layout for protected pages
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'analyze', element: <Analyze /> },
          { path: 'results/:id?', element: <Results /> },
          { path: 'history', element: <History /> },
          { path: 'profile', element: <Profile /> },
        ],
      },
    ],
  },
]);
