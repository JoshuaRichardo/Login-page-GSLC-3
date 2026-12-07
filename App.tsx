import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LogBox } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
// @ts-ignore
import './global.css';

import { isConfigured } from './src/firebase/config';
import { SessionProvider, useSession } from './src/context/SessionContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import PendingScreen from './src/screens/PendingScreen';
import { LoadingScreen, SetupScreen } from './src/screens/StatusScreens';
import DashboardScreen from './src/screens/DashboardScreen';
import TransactionScreen from './src/screens/TransactionScreen';
import DetailScreen from './src/screens/DetailScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ItemFormScreen from './src/screens/ItemFormScreen';
import MembersScreen from './src/screens/MembersScreen';

LogBox.ignoreAllLogs();

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Pending: undefined;
  Dashboard: undefined;
  Transaction: undefined;
  Detail: { id: string };
  ItemForm: { id?: string };
  Members: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Layar yang tersedia ditentukan status sesi, jadi tidak ada jalan pintas ke Dashboard.
function Navigator() {
  const session = useSession();

  if (session.state === 'loading') return <LoadingScreen error={session.error} />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {session.state === 'signedOut' ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : session.state === 'active' ? (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="Transaction" component={TransactionScreen} />
            <Stack.Screen name="Detail" component={DetailScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="ItemForm" component={ItemFormScreen} />
            <Stack.Screen name="Members" component={MembersScreen} />
          </>
        ) : (
          <Stack.Screen name="Pending" component={PendingScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  // Layar memuat dan penyiapan tampil di luar navigator, jadi provider dipasang di sini.
  return (
    <SafeAreaProvider>
      {isConfigured ? (
        <SessionProvider>
          <Navigator />
        </SessionProvider>
      ) : (
        <SetupScreen />
      )}
    </SafeAreaProvider>
  );
}
