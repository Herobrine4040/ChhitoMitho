import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, FlatList, Image } from 'react-native';

const CATEGORIES = ['Momo', 'Burger', 'Newari', 'Pizza', 'Chowmein'];
const DEMO_SHOPS = [
  { id: '1', name: 'Kathmandu Momo Center', rating: 4.8, image: 'https://via.placeholder.com/150' },
  { id: '2', name: 'Burger House', rating: 4.5, image: 'https://via.placeholder.com/150' },
  { id: '3', name: 'Newari Khaja Ghar', rating: 4.7, image: 'https://via.placeholder.com/150' },
];

export default function HomeScreen({ navigation }) {
  const [search, setSearch] = useState('');

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput 
          style={styles.searchInput} 
          placeholder="Search for shops or food..." 
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.categoriesContainer}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesList}>
          {CATEGORIES.map((cat, index) => (
            <TouchableOpacity key={index} style={styles.categoryPill}>
              <Text style={styles.categoryText}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.shopsContainer}>
        <Text style={styles.sectionTitle}>Verified Shops</Text>
        <FlatList
          data={DEMO_SHOPS}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.shopCard} 
              onPress={() => navigation.navigate('ShopProfile', { shop: item })}
            >
              <Image source={{ uri: item.image }} style={styles.shopImage} />
              <View style={styles.shopInfo}>
                <Text style={styles.shopName}>{item.name}</Text>
                <Text style={styles.shopRating}>⭐ {item.rating}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#fff',
  },
  searchInput: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
  },
  categoriesContainer: {
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginBottom: 12,
    color: '#1F2937',
  },
  categoriesList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryPill: {
    backgroundColor: '#FF5722',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  categoryText: {
    color: '#fff',
    fontWeight: '600',
  },
  shopsContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  shopCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  shopImage: {
    width: '100%',
    height: 150,
  },
  shopInfo: {
    padding: 16,
  },
  shopName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  shopRating: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
});
