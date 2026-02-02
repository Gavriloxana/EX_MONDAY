import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { authService } from '@/services/api';
import { userStore } from '@/services/userStore';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Login() {
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            const data = await authService.login(username, password);
            console.log('Login Success:', data);
            // Store user info
            userStore.setUser(data.user);

            if (data.user.role === 'admin') {
                router.replace('/admin' as any);
            } else {
                router.replace('/tabs/tab1');
            }
        } catch (error: any) {
            console.error('Login Error:', error);
            Alert.alert('Login Failed', error.error || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-rose-50">
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                className="flex-1 justify-center px-6"
            >
                <View className="items-center mb-10">
                    <View className="mb-6 shadow-lg shadow-pink-200 bg-white p-4 rounded-full border-2 border-pink-100 transform rotate-3">
                        <View className="w-20 h-20 bg-pink-400 rounded-full items-center justify-center border-2 border-white transform -rotate-3">
                            <Text className="text-3xl text-white font-bold font-serif italic">EM</Text>
                        </View>
                    </View>
                    <Text className="text-3xl font-extrabold text-slate-800 mb-1">Welcome Back</Text>
                    <Text className="text-slate-500 text-lg">Sign in to EX_MONDAY</Text>
                </View>

                <View className="space-y-4 bg-white p-6 rounded-3xl shadow-sm border border-rose-100">
                    <View>
                        <Text className="text-slate-500 mb-2 font-bold ml-1">Username</Text>
                        <TextInput
                            className="w-full bg-slate-50 text-slate-800 rounded-2xl px-4 py-3 border border-slate-200 focus:border-pink-300 focus:bg-white"
                            placeholder="Enter your username"
                            placeholderTextColor="#94a3b8"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                        />
                    </View>

                    <View className="mt-2">
                        <Text className="text-slate-500 mb-2 font-bold ml-1">Password</Text>
                        <TextInput
                            className="w-full bg-slate-50 text-slate-800 rounded-2xl px-4 py-3 border border-slate-200 focus:border-pink-300 focus:bg-white"
                            placeholder="Enter your password"
                            placeholderTextColor="#94a3b8"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                    </View>

                    <TouchableOpacity
                        className="w-full bg-pink-400 rounded-full py-4 mt-6 active:bg-pink-500 items-center justify-center shadow-lg shadow-pink-200"
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text className="text-white font-bold text-lg">Log In</Text>
                        )}
                    </TouchableOpacity>
                </View>

                <View className="flex-row justify-center mt-8">
                    <Text className="text-slate-500">Don't have an account? </Text>
                    <TouchableOpacity onPress={() => router.push('/register')}>
                        <Text className="text-pink-500 font-bold">Sign Up</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
