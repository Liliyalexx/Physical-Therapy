import React, { useEffect, useState } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../hooks/useAuth';
import { Colors } from '../theme';
import { View, ActivityIndicator } from 'react-native';
import { AuthNavigator } from './AuthNavigator';
import { TherapistNavigator } from './TherapistNavigator';
import { PatientNavigator } from './PatientNavigator';
import * as Linking from 'expo-linking';

const Stack = createNativeStackNavigator();

const PhysioTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.primary,
    background: Colors.background,
    card: Colors.surface,
    text: Colors.text,
    border: Colors.border,
  },
};

const linking = {
  prefixes: [Linking.createURL('/'), 'physioflow://'],
  config: {
    screens: {
      Auth: {
        screens: {
          Register: 'register',
        },
      },
    },
  },
};

export function AppNavigator() {
  const { user, isAuthenticated, restoreSession } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    restoreSession().finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary }}>
        <ActivityIndicator color={Colors.accent} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={PhysioTheme} linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : user?.role === 'therapist' ? (
          <Stack.Screen name="Therapist" component={TherapistNavigator} />
        ) : (
          <Stack.Screen name="Patient" component={PatientNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
