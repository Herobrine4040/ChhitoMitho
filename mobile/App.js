import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './src/screens/HomeScreen';
import ShopProfileScreen from './src/screens/ShopProfileScreen';
import CartCheckoutScreen from './src/screens/CartCheckoutScreen';
import OrderStatusScreen from './src/screens/OrderStatusScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#FF5722',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Chhito Mitho' }} />
        <Stack.Screen name="ShopProfile" component={ShopProfileScreen} options={{ title: 'Menu' }} />
        <Stack.Screen name="CartCheckout" component={CartCheckoutScreen} options={{ title: 'Checkout' }} />
        <Stack.Screen name="OrderStatus" component={OrderStatusScreen} options={{ title: 'Order Status' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
