import { Stack } from 'expo-router';

export default function ProtectedLayout() {

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="validate" />
    </Stack>
  );
}