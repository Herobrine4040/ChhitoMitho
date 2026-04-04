import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

// Admin Screens
import ShopApprovalsScreen from '../screens/admin/ShopApprovalsScreen';
import AllOrdersScreen from '../screens/admin/AllOrdersScreen';
import UsersScreen from '../screens/admin/UsersScreen';

const Stack = createStackNavigator();

export default function AdminNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="ShopApprovals" component={ShopApprovalsScreen} options={{ title: 'Shop Approvals' }} />
      <Stack.Screen name="AllOrders" component={AllOrdersScreen} options={{ title: 'All Orders' }} />
      <Stack.Screen name="Users" component={UsersScreen} options={{ title: 'User Management' }} />
    </Stack.Navigator>
  );
}
