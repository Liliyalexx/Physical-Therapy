import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../theme';

// Home
import { PatientDashboardScreen } from '../screens/patient/dashboard/DashboardScreen';

// My Program stack
import { MyProgramScreen } from '../screens/patient/program/MyProgramScreen';
import { PatientProgramDetailScreen } from '../screens/patient/program/ProgramDetailScreen';
import { PatientExerciseDetailScreen } from '../screens/patient/exercises/ExerciseDetailScreen';

// Schedule stack
import { AppointmentScheduleScreen } from '../screens/patient/appointments/AppointmentScheduleScreen';
import { PatientAppointmentDetailScreen } from '../screens/patient/appointments/AppointmentDetailScreen';

// Results
import { TestResultsScreen } from '../screens/patient/results/TestResultsScreen';

// Chat
import { PatientChatScreen } from '../screens/patient/chat/ChatRoomScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<string, [IconName, IconName]> = {
  Home: ['home', 'home-outline'],
  'My Program': ['barbell', 'barbell-outline'],
  Schedule: ['calendar', 'calendar-outline'],
  Results: ['stats-chart', 'stats-chart-outline'],
  Chat: ['chatbubble', 'chatbubble-outline'],
};

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PatientDashboard" component={PatientDashboardScreen} />
    </Stack.Navigator>
  );
}

function MyProgramStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MyProgram" component={MyProgramScreen} />
      <Stack.Screen name="ProgramDetail" component={PatientProgramDetailScreen} />
      <Stack.Screen name="ExerciseDetail" component={PatientExerciseDetailScreen} />
    </Stack.Navigator>
  );
}

function ScheduleStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AppointmentSchedule" component={AppointmentScheduleScreen} />
      <Stack.Screen name="AppointmentDetail" component={PatientAppointmentDetailScreen} />
    </Stack.Navigator>
  );
}

function ResultsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TestResults" component={TestResultsScreen} />
    </Stack.Navigator>
  );
}

function ChatStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PatientChat" component={PatientChatScreen} />
    </Stack.Navigator>
  );
}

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
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="My Program" component={MyProgramStack} />
      <Tab.Screen name="Schedule" component={ScheduleStack} />
      <Tab.Screen name="Results" component={ResultsStack} />
      <Tab.Screen name="Chat" component={ChatStack} />
    </Tab.Navigator>
  );
}
