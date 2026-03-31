import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../theme';
import { TherapistDashboardScreen } from '../screens/therapist/dashboard/DashboardScreen';
import { PatientListScreen } from '../screens/therapist/patients/PatientListScreen';
import { ExerciseLibraryScreen } from '../screens/therapist/exercises/ExerciseLibraryScreen';
import { AppointmentCalendarScreen } from '../screens/therapist/appointments/AppointmentCalendarScreen';
import { ChatListScreen } from '../screens/therapist/chat/ChatListScreen';

const Tab = createBottomTabNavigator();

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<string, [IconName, IconName]> = {
  Dashboard: ['grid', 'grid-outline'],
  Patients: ['people', 'people-outline'],
  Exercises: ['fitness', 'fitness-outline'],
  Calendar: ['calendar', 'calendar-outline'],
  Chat: ['chatbubbles', 'chatbubbles-outline'],
};

export function TherapistNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 6,
          height: 62,
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle: { ...Typography.caption, marginTop: 2 },
        tabBarIcon: ({ focused, color, size }) => {
          const [active, inactive] = TAB_ICONS[route.name] || ['circle', 'circle-outline'];
          return <Ionicons name={focused ? active : inactive} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={TherapistDashboardScreen} />
      <Tab.Screen name="Patients" component={PatientListScreen} />
      <Tab.Screen name="Exercises" component={ExerciseLibraryScreen} />
      <Tab.Screen name="Calendar" component={AppointmentCalendarScreen} />
      <Tab.Screen name="Chat" component={ChatListScreen} />
    </Tab.Navigator>
  );
}
