import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import 'react-native-reanimated';
import { Button, Txt, useColors } from '../components/ui';
import { useColorScheme } from '../hooks/use-color-scheme';
import { load, useStore } from '../lib/store';

export default function RootLayout() {
  const dark = useColorScheme() === 'dark', c = useColors(), { ready, saveError } = useStore();
  const [failed, setFailed] = useState(false);
  const start = () => { setFailed(false); load().catch(() => setFailed(true)); };
  useEffect(start, []);
  return (
    <ThemeProvider value={dark ? DarkTheme : DefaultTheme}>
      <StatusBar style="auto" />
      {ready ? <Stack screenOptions={{ headerShown: false }} /> : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: c.background }}>
          {failed ? <><Txt>Não consegui ler seus dados.</Txt><Button label="Tentar de novo" onPress={start} /></> : <ActivityIndicator size="large" color={c.main} />}
        </View>
      )}
      {saveError && <View style={{ backgroundColor: c.danger, padding: 12, paddingBottom: 28 }}><Txt color="#fff">Não foi possível salvar no aparelho. Libere espaço e baixe um backup.</Txt></View>}
    </ThemeProvider>
  );
}
