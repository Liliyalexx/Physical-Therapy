import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '../theme';

// Dashboard
import { TherapistDashboardScreen } from '../screens/therapist/dashboard/DashboardScreen';

// Patients stack
import { PatientListScreen } from '../screens/therapist/patients/PatientListScreen';
import { PatientDetailScreen } from '../screens/therapist/patients/PatientDetailScreen';
import { AddPatientScreen } from '../screens/therapist/patients/AddPatientScreen';
import { EditPatientScreen } from '../screens/therapist/patients/EditPatientScreen';
import { InvitePatientScreen } from '../screens/therapist/patients/InvitePatientScreen';
import { VisitBalanceScreen } from '../screens/therapist/patients/VisitBalanceScreen';
import { CreateTestResultScreen } from '../screens/therapist/assessments/CreateTestResultScreen';

// Exercises stack
import { ExerciseLibraryScreen } from '../screens/therapist/exercises/ExerciseLibraryScreen';
import { ExerciseCategoryScreen } from '../screens/therapist/exercises/ExerciseCategoryScreen';
import { ExerciseDetailScreen } from '../screens/therapist/exercises/ExerciseDetailScreen';
import { CreateExerciseScreen } from '../screens/therapist/exercises/CreateExerciseScreen';
import { CreateProgramScreen } from '../screens/therapist/programs/CreateProgramScreen';
import { ProgramDetailScreen } from '../screens/therapist/programs/ProgramDetailScreen';

// Calendar stack
import { AppointmentCalendarScreen } from '../screens/therapist/appointments/AppointmentCalendarScreen';
import { AppointmentDetailScreen } from '../screens/therapist/appointments/AppointmentDetailScreen';
import { CreateAppointmentScreen } from '../screens/therapist/appointments/CreateAppointmentScreen';

// Chat stack
import { ChatListScreen } from '../screens/therapist/chat/ChatListScreen';
import { TherapistChatRoomScreen } from '../screens/therapist/chat/ChatRoomScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<string, [IconName, IconName]> = {
  Dashboard: ['grid', 'grid-outline'],
  Patients: ['people', 'people-outline'],
  Exercises: ['fitness', 'fitness-outline'],
  Calendar: ['calendar', 'calendar-outline'],
  Chat: ['chatbubbles', 'chatbubbles-outline'],
};

function DashboardStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="DashboardMain" component={TherapistDashboardScreen} />
    </Stack.Navigator>
  );
}

function PatientsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PatientList" component={PatientListScreen} />
      <Stack.Screen name="PatientDetail" component={PatientDetailScreen} />
      <Stack.Screen name="AddPatient" component={AddPatientScreen} />
      <Stack.Screen name="EditPatient" component={EditPatientScreen} />
      <Stack.Screen name="InvitePatient" component={InvitePatientScreen} />
      <Stack.Screen name="VisitBalance" component={VisitBalanceScreen} />
      <Stack.Screen name="CreateTestResult" component={CreateTestResultScreen} />
      <Stack.Screen name="CreateProgram" component={CreateProgramScreen} />
      <Stack.Screen name="ProgramDetail" component={ProgramDetailScreen} />
      <Stack.Screen name="CreateAppointment" component={CreateAppointmentScreen} />
      <Stack.Screen name="AppointmentDetail" component={AppointmentDetailScreen} />
    </Stack.Navigator>
  );
}

function ExercisesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ExerciseLibrary" component={ExerciseLibraryScreen} />
      <Stack.Screen name="ExerciseCategories" component={ExerciseCategoryScreen} />
      <Stack.Screen name="ExerciseDetail" component={ExerciseDetailScreen} />
      <Stack.Screen name="CreateExercise" component={CreateExerciseScreen} />
      <Stack.Screen name="CreateProgram" component={CreateProgramScreen} />
      <Stack.Screen name="ProgramDetail" component={ProgramDetailScreen} />
    </Stack.Navigator>
  );
}

function CalendarStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AppointmentCalendar" component={AppointmentCalendarScreen} />
      <Stack.Screen name="AppointmentDetail" component={AppointmentDetailScreen} />
      <Stack.Screen name="CreateAppointment" component={CreateAppointmentScreen} />
    </Stack.Navigator>
  );
}

function ChatStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ChatList" component={ChatListScreen} />
      <Stack.Screen name="ChatRoom" component={TherapistChatRoomScreen} />
    </Stack.Navigator>
  );
}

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
        tabBarIcon: ({ focused, color }) => {
          const [active, inactive] = TAB_ICONS[route.name] || ['circle', 'circle-outline'];
          return <Ionicons name={focused ? active : inactive} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardStack} />
      <Tab.Screen name="Patients" component={PatientsStack} />
      <Tab.Screen name="Exercises" component={ExercisesStack} />
      <Tab.Screen name="Calendar" component={CalendarStack} />
      <Tab.Screen name="Chat" component={ChatStack} />
    </Tab.Navigator>
  );
}
