import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

export default function Home() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-rose-50">
      <StatusBar style="dark" />
      <View className="flex-1 px-6 justify-center items-center">
        <View className="items-center mb-16">
          {/* EX_MONDAY Logo */}
          <View className="items-center justify-center mb-6">
            <View className="w-40 h-40 bg-white rounded-full items-center justify-center shadow-lg shadow-pink-200 border-4 border-pink-100 transform rotate-3">
              <View className="w-32 h-32 bg-pink-400 rounded-full items-center justify-center border-4 border-white transform -rotate-3">
                <Text className="text-6xl text-white font-bold font-serif italic">EM</Text>
              </View>
            </View>
          </View>

          <Text className="text-4xl font-extrabold text-slate-800 text-center mb-2 tracking-tight">
            EX_MONDAY
          </Text>
          <Text className="text-pink-400 font-bold uppercase tracking-widest text-sm mb-4">
            Library System
          </Text>
          <Text className="text-slate-500 text-center text-lg px-8 leading-relaxed">
            Discover, Borrow, and Read. <Text className="text-pink-400 font-bold">Your cute library assistant.</Text>
          </Text>
        </View>

        <View className="w-full space-y-4 gap-4">
          <TouchableOpacity
            className="w-full bg-pink-400 py-4 rounded-full active:bg-pink-500 shadow-lg shadow-pink-200 border border-white"
            onPress={() => router.push('/login')}
          >
            <Text className="text-white text-center font-bold text-lg tracking-wide">Log In</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="w-full bg-white py-4 rounded-full border border-pink-100 active:bg-pink-50 shadow-sm"
            onPress={() => router.push('/register')}
          >
            <Text className="text-pink-400 text-center font-bold text-lg tracking-wide">Create Account</Text>
          </TouchableOpacity>
        </View>

        <View className="mt-12">
          <Text className="text-slate-400 text-sm">Powered by Expo & Node.js</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
