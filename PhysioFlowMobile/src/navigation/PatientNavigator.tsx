import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../theme';
import { PatientDashboardScreen } from '../screens/patient/dashboard/DashboardScreen';
import { MyProgramScreen } from '../screens/patient/program/MyProgramScreen';
import { AppointmentScheduleScreen } from '../screens/patient/appointments/AppointmentScheduleScreen';
import { TestResultsScreen } from '../screens/patient/results/TestResultsScreen';
import { PatientChatScreen } from '../screens/patient/chat/ChatRoomScreen';

const Tab = createBottomTabNavigator();

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<string, [IconName, IconName]> = {
  Home: ['home', 'home-outline'],
  'My Program': ['barbell', 'barbell-outline'],
  Schedule: ['calendar', 'calendar-outline'],
  Results: ['stats-chart', 'stats-chart-outline'],
  Chat: ['chatbubble', 'chatbubble-outline'],
};

export function PatientNavigator() {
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
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle: { ...Typography.caption, marginTop: 2 },
        tabBarIcon: ({ focused, color }) => {
          const [active, inactive] = TAB_ICONS[route.name] || ['circle', 'circle-outline'];
          return <Ionicons name={focused ? active : inactive} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={PatientDashboardScreen} />
      <Tab.Screen name="My Program" component={MyProgramScreen} />
      <Tab.Screen name="Schedule" component={AppointmentScheduleScreen} />
      <Tab.Screen name="Results" component={TestResultsScreen} />
      <Tab.Screen name="Chat" component={PatientChatScreen} />
    </Tab.Navigator>
  );
}
