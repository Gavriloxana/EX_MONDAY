import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { bookService } from '@/services/api';
import { userStore } from '@/services/userStore';
import { useFocusEffect } from 'expo-router';

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    const user = userStore.getUser();
    if (!user) return;

    try {
      setLoading(true);
      const data = await bookService.getHistory(user._id);
      setHistory(data);
    } catch (error: any) {
      console.error(error);
      //   Alert.alert('Error', error.error || 'Failed to fetch history');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchHistory();
    }, [])
  );

  const handleReturn = async (transactionId: any) => {
    try {
      await bookService.returnBook(transactionId);
      Alert.alert('Success', 'Book returned successfully');
      fetchHistory(); // Refresh list
    } catch (error: any) {
      Alert.alert('Failed', error.error || 'Could not return book');
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View className="bg-white p-4 mb-4 rounded-3xl border border-rose-100 shadow-sm">
      <View className="flex-row justify-between items-center mb-2">
        <Text className="text-lg font-bold text-slate-800 flex-1 mr-2">{item.book_id?.title || 'Unknown Book'}</Text>
        <View className={`px-2 py-1 rounded-full ${item.status === 'returned' ? 'bg-slate-100 border border-slate-200' : 'bg-pink-100 border border-pink-200'}`}>
          <Text className={`text-xs font-bold capitalize ${item.status === 'returned' ? 'text-slate-500' : 'text-pink-500'}`}>
            {item.status}
          </Text>
        </View>
      </View>

      <Text className="text-slate-600 text-sm mb-1 font-medium">
        <Text className="font-bold text-slate-700">Due:</Text> {new Date(item.due_date).toLocaleDateString()}
      </Text>
      {item.return_date && (
        <Text className="text-emerald-500 text-sm mb-3">
          Returned: {new Date(item.return_date).toLocaleDateString()}
        </Text>
      )}

      {item.status === 'borrowed' && (
        <TouchableOpacity
          className="mt-2 bg-pink-400 py-2.5 rounded-full items-center shadow-lg shadow-pink-200 active:bg-pink-500"
          onPress={() => handleReturn(item._id)}
        >
          <Text className="text-white font-bold">Return Book</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View className="flex-1 bg-rose-50 px-4 pt-4">
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#fb7185" />
        </View>
      ) : (
        <FlatList
          data={history}
          renderItem={renderItem}
          keyExtractor={(item) => item._id}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text className="text-center text-gray-500 mt-10">No history found.</Text>
          }
        />
      )}
    </View>
  );
}
