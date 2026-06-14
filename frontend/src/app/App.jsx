import { useEffect } from 'react';
import Providers from './providers';
import AppRouter from './router';
import { useAuth } from '../hooks/useAuth';

function AuthInit({ children }) {
  const { checkSession, isAuthenticated } = useAuth();

  useEffect(() => {
    checkSession();
  }, []);

  return children;
}

export default function App() {
  return (
    <Providers>
      <AuthInit>
        <AppRouter />
      </AuthInit>
    </Providers>
  );
}
