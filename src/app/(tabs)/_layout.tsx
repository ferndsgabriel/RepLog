import { Redirect, Stack } from 'expo-router';
import { useContext } from 'react';
import { AuthContext } from '../../context/authContext';

export default function TabsLayout() {

  const {isAuthenticated} = useContext(AuthContext);


  if (!isAuthenticated){
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="test" />
    </Stack>
  );
}