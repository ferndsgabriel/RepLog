import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import 'react-native-reanimated';
import { ToastContainer } from 'react-native-toast-message-ts';
import AuthProvider from '../context/authContext';


export default function RootLayout(){
  const colorScheme = useColorScheme();
  return(
    <AuthProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(protected)" />
          <Stack.Screen name="(auth)" />
        </Stack>
        <ToastContainer 
        visibilityTime={2000}
        animation='slide-fade'/>
      </ThemeProvider>
    </AuthProvider>
  )
}