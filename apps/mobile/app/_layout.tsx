import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="add"
          options={{
            presentation: 'modal',
            headerShown: true,
            headerTitle: 'Add Subscription',
            headerShadowVisible: false,
            headerStyle: { backgroundColor: '#fff' },
          }}
        />
        <Stack.Screen
          name="edit/[id]"
          options={{
            presentation: 'modal',
            headerShown: true,
            headerTitle: 'Edit Subscription',
            headerShadowVisible: false,
            headerStyle: { backgroundColor: '#fff' },
          }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
}
