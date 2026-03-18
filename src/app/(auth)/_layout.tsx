import { AuthContext } from '@/src/context/authContext';
import { Stack } from 'expo-router';
import { useContext } from 'react';

export default function AuthLayout() {

    const {isAuthenticated} = useContext(AuthContext);
  
  
  

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="validate" />
    </Stack>
  );
}