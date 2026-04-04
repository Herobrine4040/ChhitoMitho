import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

// Customer Screens
import HomeScreen from '../screens/customer/HomeScreen';
import ShopDetailScreen from '../screens/customer/ShopDetailScreen';
import CartScreen from '../screens/customer/CartScreen';
import OrderStatusScreen from '../screens/customer/OrderStatusScreen';
import ProfileScreen from '../screens/customer/ProfileScreen';

const Stack = createStackNavigator();

export default function CustomerNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: '🍜 Chhito Mitho' }} />
      <Stack.Screen name="ShopDetail" component={ShopDetailScreen} options={{ title: 'Menu' }} />
      <Stack.Screen name="Cart" component={CartScreen} options={{ title: '🛒 Your Cart' }} />
      <Stack.Screen name="OrderStatus" component={OrderStatusScreen} options={{ title: 'Order Status' }} />
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'My Profile' }} />
    </Stack.Navigator>
  );
}
