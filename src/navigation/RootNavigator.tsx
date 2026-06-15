import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { setLogoutCallback } from '../api/client';
import { useAuthStore } from '../store/authStore';
import { COLORS } from '../utils/constants';

// ── Auth ──────────────────────────────────────────────────────────────────────
import { LoginScreen } from '../screens/Auth/LoginScreen';
import { SplashScreen } from '../screens/Auth/SplashScreen';

// ── Admin ─────────────────────────────────────────────────────────────────────
import { AddClientScreen } from '../screens/Admin/AddClientScreen';
import { AddDriverScreen } from '../screens/Admin/AddDriverScreen';
import { AddPaymentScreen } from '../screens/Admin/AddPaymentScreen';
import { AddServiceScreen } from '../screens/Admin/AddServiceScreen';
import { AddVehicleScreen } from '../screens/Admin/AddVehicleScreen';
import { AddWorkEntryScreen } from '../screens/Admin/AddWorkEntryScreen';
import { AnalyticsScreen } from '../screens/Admin/AnalyticsScreen';
import { ClientDetailScreen } from '../screens/Admin/ClientDetailScreen';
import { ClientsScreen } from '../screens/Admin/ClientsScreen';
import { CreateInvoiceScreen } from '../screens/Admin/CreateInvoiceScreen';
import { AdminDashboardScreen } from '../screens/Admin/DashboardScreen';
import { DriversScreen } from '../screens/Admin/DriversScreen';
import { InvoiceDetailScreen } from '../screens/Admin/InvoiceDetailScreen';
import { InvoicesScreen } from '../screens/Admin/InvoicesScreen';
import { MessagesScreen, MessageThreadScreen } from '../screens/Admin/MessagesScreen';
import { MoreScreen } from '../screens/Admin/MoreScreen';
import { PaymentsScreen } from '../screens/Admin/PaymentsScreen';
import { ProfileScreen } from '../screens/Admin/ProfileScreen';
import { RemindersScreen } from '../screens/Admin/RemindersScreen';
import { ClientLedgerScreen, ReportsScreen } from '../screens/Admin/ReportsScreen';
import { ServicesScreen } from '../screens/Admin/ServicesScreen';
import { SettingsScreen } from '../screens/Admin/SettingsScreen';
import { AddSubAdminScreen, SubAdminsScreen } from '../screens/Admin/SubAdminsScreen';
import { VehiclesScreen } from '../screens/Admin/VehiclesScreen';
import { WorkEntriesScreen } from '../screens/Admin/WorkEntriesScreen';

// ── Client ────────────────────────────────────────────────────────────────────
import { ClientDashboardScreen } from '../screens/Client/ClientDashboardScreen';
import { ClientInvoicesScreen } from '../screens/Client/InvoicesScreen';
import { LedgerScreen } from '../screens/Client/LedgerScreen';
import { ClientMessagesScreen } from '../screens/Client/MessagesScreen';
import { ClientPaymentsScreen } from '../screens/Client/PaymentsScreen';
import { ClientProfileScreen } from '../screens/Client/ProfileScreen';
import { ClientWorkHistoryScreen } from '../screens/Client/WorkHistoryScreen';

// ── Driver ────────────────────────────────────────────────────────────────────
import { DriverDashboardScreen } from '../screens/Driver/DriverDashboardScreen';
import { DriverWorkHistoryScreen } from '../screens/Driver/WorkHistoryScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const sharedHeader = {
  headerStyle: { backgroundColor: '#fff', elevation: 0, shadowOpacity: 0 },
  headerTintColor: COLORS.primary,
  headerTitleStyle: { fontWeight: '700' as const, color: '#0F172A', fontSize: 16 },
};

const tabBarStyle = {
  paddingBottom: 10,
  paddingTop: 8,
  height: 70,
  backgroundColor: '#fff',
  borderTopWidth: 1,
  borderTopColor: '#F1F5F9',
  shadowColor: '#000',
  shadowOffset: { width: 0, height: -4 },
  shadowOpacity: 0.08,
  shadowRadius: 12,
  elevation: 12,
};

const tabIcon = (name: string, focused: boolean) => {
  const icons: Record<string, string> = {
    Dashboard: '🏠', Clients: '👥', WorkEntries: '📋',
    Payments: '💰', More: '☰', Ledger: '📒',
    Invoices: '🧾', Profile: '👤', MyWork: '🚜', Messages: '💬',
  };
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.4 }}>
        {icons[name] ?? '•'}
      </Text>
    </View>
  );
};

// ── Admin Tabs ────────────────────────────────────────────────────────────────
const AdminTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused }) => tabIcon(route.name, focused),
      tabBarActiveTintColor: COLORS.primary,
      tabBarInactiveTintColor: '#94A3B8',
      tabBarStyle,
      tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      ...sharedHeader,
    })}
  >
    <Tab.Screen name="Dashboard" component={AdminDashboardScreen} options={{ title: 'Dashboard', headerShown: false }} />
    <Tab.Screen name="Clients" component={ClientsScreen} options={{ title: 'Clients' }} />
    <Tab.Screen name="WorkEntries" component={WorkEntriesScreen} options={{ title: 'Work' }} />
    <Tab.Screen name="Payments" component={PaymentsScreen} options={{ title: 'Payments' }} />
    <Tab.Screen name="More" component={MoreScreen} options={{ title: 'More', headerShown: false }} />
  </Tab.Navigator>
);

// ── Admin Stack ───────────────────────────────────────────────────────────────
const AdminStack = () => (
  <Stack.Navigator screenOptions={sharedHeader}>
    <Stack.Screen name="AdminTabs" component={AdminTabs} options={{ headerShown: false }} />

    {/* Clients */}
    <Stack.Screen name="ClientDetail" component={ClientDetailScreen} options={{ title: 'Client Detail' }} />
    <Stack.Screen name="AddClient" component={AddClientScreen} options={({ route }: any) => ({ title: route.params?.client ? 'Edit Client' : 'Add Client' })} />

    {/* Work Entries */}
    <Stack.Screen name="AddWorkEntry" component={AddWorkEntryScreen} options={({ route }: any) => ({ title: route.params?.workEntry ? 'Edit Work Entry' : 'Add Work Entry' })} />

    {/* Payments */}
    <Stack.Screen name="AddPayment" component={AddPaymentScreen} options={({ route }: any) => ({ title: route.params?.payment ? 'Edit Payment' : 'Add Payment' })} />

    {/* Invoices */}
    <Stack.Screen name="Invoices" component={InvoicesScreen} options={{ title: 'Invoices' }} />
    <Stack.Screen name="InvoiceDetail" component={InvoiceDetailScreen} options={{ title: 'Invoice Detail' }} />
    <Stack.Screen name="CreateInvoice" component={CreateInvoiceScreen} options={{ title: 'Create Invoice' }} />

    {/* Services */}
    <Stack.Screen name="Services" component={ServicesScreen} options={{ title: 'Services' }} />
    <Stack.Screen name="AddService" component={AddServiceScreen} options={({ route }: any) => ({ title: route.params?.service ? 'Edit Service' : 'Add Service' })} />

    {/* Drivers */}
    <Stack.Screen name="Drivers" component={DriversScreen} options={{ title: 'Drivers' }} />
    <Stack.Screen name="AddDriver" component={AddDriverScreen} options={({ route }: any) => ({ title: route.params?.driver ? 'Edit Driver' : 'Add Driver' })} />

    {/* Vehicles */}
    <Stack.Screen name="Vehicles" component={VehiclesScreen} options={{ title: 'Vehicles' }} />
    <Stack.Screen name="AddVehicle" component={AddVehicleScreen} options={({ route }: any) => ({ title: route.params?.vehicle ? 'Edit Vehicle' : 'Add Vehicle' })} />

    {/* Sub-Admins */}
    <Stack.Screen name="SubAdmins" component={SubAdminsScreen} options={{ title: 'Sub-Admins' }} />
    <Stack.Screen name="AddSubAdmin" component={AddSubAdminScreen} options={({ route }: any) => ({ title: route.params?.subAdmin ? 'Edit Sub-Admin' : 'Add Sub-Admin' })} />

    {/* Messages */}
    <Stack.Screen name="Messages" component={MessagesScreen} options={{ title: 'Messages' }} />
    <Stack.Screen name="MessageThread" component={MessageThreadScreen} options={({ route }: any) => ({ title: route.params?.clientName ?? 'Chat' })} />

    {/* Reminders */}
    <Stack.Screen name="Reminders" component={RemindersScreen} options={{ title: 'Reminders' }} />

    {/* Reports */}
    <Stack.Screen name="Reports" component={ReportsScreen} options={{ title: 'Reports' }} />
    <Stack.Screen name="ClientLedger" component={ClientLedgerScreen} options={({ route }: any) => ({ title: route.params?.clientName ?? 'Ledger' })} />

    {/* Analytics */}
    <Stack.Screen name="Analytics" component={AnalyticsScreen} options={{ title: 'Analytics' }} />

    {/* Settings & Profile */}
    <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    <Stack.Screen name="AdminProfile" component={ProfileScreen} options={{ title: 'Profile' }} />
  </Stack.Navigator>
);

// ── Client Tabs ───────────────────────────────────────────────────────────────
const ClientTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused }) => tabIcon(route.name, focused),
      tabBarActiveTintColor: COLORS.primary,
      tabBarInactiveTintColor: '#94A3B8',
      tabBarStyle,
      tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      ...sharedHeader,
    })}
  >
    <Tab.Screen name="Dashboard" component={ClientDashboardScreen} options={{ title: 'Dashboard', headerShown: false }} />
    <Tab.Screen name="Ledger" component={LedgerScreen} options={{ title: 'हिसाब' }} />
    <Tab.Screen name="Invoices" component={ClientInvoicesScreen} options={{ title: 'Invoices' }} />
    <Tab.Screen name="Payments" component={ClientPaymentsScreen} options={{ title: 'Payments' }} />
    <Tab.Screen name="Messages" component={ClientMessagesScreen} options={{ title: 'Messages' }} />
    <Tab.Screen name="Profile" component={ClientProfileScreen} options={{ title: 'Profile' }} />
  </Tab.Navigator>
);

const ClientStack = () => (
  <Stack.Navigator screenOptions={sharedHeader}>
    <Stack.Screen name="ClientTabs" component={ClientTabs} options={{ headerShown: false }} />
    <Stack.Screen name="ClientWorkHistory" component={ClientWorkHistoryScreen} options={{ title: 'Work History' }} />
    <Stack.Screen name="ClientInvoiceDetail" component={InvoiceDetailScreen} options={{ title: 'Invoice Detail' }} />
  </Stack.Navigator>
);

// ── Driver Tabs ───────────────────────────────────────────────────────────────
const DriverTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused }) => tabIcon(route.name, focused),
      tabBarActiveTintColor: COLORS.primary,
      tabBarInactiveTintColor: '#94A3B8',
      tabBarStyle,
      tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      ...sharedHeader,
    })}
  >
    <Tab.Screen name="Dashboard" component={DriverDashboardScreen} options={{ title: 'Dashboard', headerShown: false }} />
    <Tab.Screen name="MyWork" component={DriverWorkHistoryScreen} options={{ title: 'My Work' }} />
  </Tab.Navigator>
);

const DriverStack = () => (
  <Stack.Navigator screenOptions={sharedHeader}>
    <Stack.Screen name="DriverTabs" component={DriverTabs} options={{ headerShown: false }} />
  </Stack.Navigator>
);

// ── Root Navigator ────────────────────────────────────────────────────────────
export const RootNavigator: React.FC = () => {
  const { isAuthenticated, isLoading, user, clearAuth } = useAuthStore();

  useEffect(() => {
    setLogoutCallback(clearAuth);
  }, []);

  const getMainStack = () => {
    if (!user) return null;
    switch (user.role) {
      case 'super_admin':
      case 'admin':
      case 'sub_admin':
        return <Stack.Screen name="AdminStack" component={AdminStack} />;
      case 'driver':
        return <Stack.Screen name="DriverStack" component={DriverStack} />;
      case 'client':
        return <Stack.Screen name="ClientStack" component={ClientStack} />;
      default:
        return null;
    }
  };

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isLoading ? (
          <Stack.Screen name="Splash" component={SplashScreen} />
        ) : !isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          getMainStack()
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
