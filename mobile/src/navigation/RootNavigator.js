import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../auth/AuthProvider';

// Auth Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';

// Navigators (to be created)
import CustomerNavigator from './CustomerNavigator';
import ShopOwnerNavigator from './ShopOwnerNavigator';
import AdminNavigator from './AdminNavigator';

const Stack = createStackNavigator();

export default function RootNavigator() {
  const { user, role, loading } = useAuth();

  if (loading) {
    // You could return a Splash screen here
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            {role === 'customer' && <Stack.Screen name="CustomerMain" component={CustomerNavigator} />}
            {role === 'shop_owner' && <Stack.Screen name="ShopOwnerMain" component={ShopOwnerNavigator} />}
            {role === 'admin' && <Stack.Screen name="AdminMain" component={AdminNavigator} />}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
