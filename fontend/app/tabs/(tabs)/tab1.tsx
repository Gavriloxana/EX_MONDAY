import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator, Image } from 'react-native';
import { bookService } from '@/services/api';
import { userStore } from '@/services/userStore';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function BookListScreen() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const data = await bookService.getAllBooks();
      setBooks(data);
    } catch (error: any) {
      console.error(error);
      Alert.alert('Error', error.error || 'Failed to fetch books');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchBooks();
    }, [])
  );

  const handleBorrow = async (bookId: any) => {
    const user = userStore.getUser();
    if (!user) {
      Alert.alert('Error', 'Please login first');
      return;
    }

    try {
      await bookService.borrowBook(user._id, bookId);
      Alert.alert('Success', 'Book borrowed successfully');
      fetchBooks(); // Refresh list
    } catch (error: any) {
      Alert.alert('Failed', error.error || 'Could not borrow book');
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View className="bg-white p-4 mb-4 rounded-3xl border border-rose-100 shadow-sm flex-row gap-4">
      {/* Book Cover */}
      <View className="w-24 h-32 bg-rose-50 rounded-2xl items-center justify-center overflow-hidden shadow-inner">
        {item.cover_image ? (
          <Image source={{ uri: item.cover_image }} className="w-full h-full" resizeMode="cover" />
        ) : (
          <View className="items-center justify-center">
            <Text className="text-slate-500 text-xs text-center px-1">No Cover</Text>
          </View>
        )}
      </View>

      <View className="flex-1 justify-between">
        <View>
          <Text className="text-xl font-bold text-slate-800 mb-1 leading-6">{item.title}</Text>
          <Text className="text-slate-500 text-sm mb-2">by {item.author}</Text>
          <View className={`self-start px-3 py-1 rounded-full ${item.quantity > 0 ? 'bg-emerald-100' : 'bg-rose-100'}`}>
            <Text className={`text-xs font-bold ${item.quantity > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {item.quantity > 0 ? `Available (${item.quantity})` : 'Out of Stock'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          className={`mt-3 py-2.5 rounded-full shadow-sm items-center ${item.quantity > 0 ? 'bg-pink-400 shadow-pink-200' : 'bg-slate-200'}`}
          disabled={item.quantity <= 0}
          onPress={() => handleBorrow(item._id)}
        >
          <Text className={`font-bold ${item.quantity > 0 ? 'text-white' : 'text-slate-400'}`}>Borrow</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-rose-50 px-4 pt-4">
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#818cf8" />
        </View>
      ) : (
        <FlatList
          data={books}
          renderItem={renderItem}
          keyExtractor={(item) => item._id}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text className="text-center text-gray-500 mt-10">No books found.</Text>
          }
        />
      )}
    </View>
  );
}
