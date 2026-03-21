import { Redirect } from 'expo-router';
import { useContext } from 'react';
import LoadingData from '../components/ui/loading/loadingData';
import { AuthContext } from '../context/authContext';

export default function Index() {
  const { isAuthenticated, loading } = useContext(AuthContext);

  if (loading) {
    return <LoadingData />;
  }

  if (isAuthenticated) {
    return <Redirect href="/(protected)/home" />;
  } else {
    return <Redirect href="/(auth)/login" />;
  }
}
