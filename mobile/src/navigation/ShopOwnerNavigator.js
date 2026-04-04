import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

// Shop Owner Screens
import LiveOrdersScreen from '../screens/shop_owner/LiveOrdersScreen';
import MenuScreen from '../screens/shop_owner/MenuScreen';
import ShopProfileScreen from '../screens/shop_owner/ShopProfileScreen';

const Stack = createStackNavigator();

export default function ShopOwnerNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="LiveOrders" component={LiveOrdersScreen} options={{ title: 'Live Orders' }} />
      <Stack.Screen name="Menu" component={MenuScreen} options={{ title: 'Menu Management' }} />
      <Stack.Screen name="ShopProfile" component={ShopProfileScreen} options={{ title: 'Shop Profile' }} />
    </Stack.Navigator>
  );
}
