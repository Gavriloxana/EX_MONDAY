import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { authService } from '@/services/api';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Register() {
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [email, setEmail] = useState('');
    const [address, setAddress] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!username || !password || !confirmPassword || !email) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        setLoading(true);
        try {
            const data = await authService.register(username, password, 'member', email, address);
            console.log('Register Success:', data);
            Alert.alert('Success', 'Account created successfully', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        } catch (error: any) {
            console.error('Register Error:', error);
            Alert.alert('Registration Failed', error.error || 'Something went wrong');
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
                <View className="mb-6 items-center">
                    <Text className="text-3xl font-extrabold text-slate-800 mb-2">Create Account</Text>
                    <Text className="text-slate-500 text-lg">Join EX_MONDAY today</Text>
                </View>

                <View className="space-y-4 bg-white p-6 rounded-3xl shadow-sm border border-rose-100">
                    <View>
                        <Text className="text-slate-500 mb-2 font-bold ml-1">Username <Text className="text-red-400">*</Text></Text>
                        <TextInput
                            className="w-full bg-slate-50 text-slate-800 rounded-2xl px-4 py-3 border border-slate-200 focus:border-pink-300 focus:bg-white"
                            placeholder="Choose a username"
                            placeholderTextColor="#94a3b8"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                        />
                    </View>

                    <View className="mt-2">
                        <Text className="text-slate-500 mb-2 font-bold ml-1">Email <Text className="text-red-400">*</Text></Text>
                        <TextInput
                            className="w-full bg-slate-50 text-slate-800 rounded-2xl px-4 py-3 border border-slate-200 focus:border-pink-300 focus:bg-white"
                            placeholder="name@example.com"
                            placeholderTextColor="#94a3b8"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    <View className="mt-2">
                        <Text className="text-slate-500 mb-2 font-bold ml-1">Address</Text>
                        <TextInput
                            className="w-full bg-slate-50 text-slate-800 rounded-2xl px-4 py-3 border border-slate-200 focus:border-pink-300 focus:bg-white"
                            placeholder="Your delivery address (optional)"
                            placeholderTextColor="#94a3b8"
                            value={address}
                            onChangeText={setAddress}
                            multiline
                        />
                    </View>

                    <View className="mt-2">
                        <Text className="text-slate-500 mb-2 font-bold ml-1">Password <Text className="text-red-400">*</Text></Text>
                        <TextInput
                            className="w-full bg-slate-50 text-slate-800 rounded-2xl px-4 py-3 border border-slate-200 focus:border-pink-300 focus:bg-white"
                            placeholder="Create a password"
                            placeholderTextColor="#94a3b8"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                    </View>

                    <View className="mt-2">
                        <Text className="text-slate-500 mb-2 font-bold ml-1">Confirm Password <Text className="text-red-400">*</Text></Text>
                        <TextInput
                            className="w-full bg-slate-50 text-slate-800 rounded-2xl px-4 py-3 border border-slate-200 focus:border-pink-300 focus:bg-white"
                            placeholder="Confirm your password"
                            placeholderTextColor="#94a3b8"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                        />
                    </View>

                    <TouchableOpacity
                        className="w-full bg-pink-400 rounded-full py-4 mt-8 active:bg-pink-500 items-center justify-center shadow-lg shadow-pink-200"
                        onPress={handleRegister}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text className="text-white font-bold text-lg">Sign Up</Text>
                        )}
                    </TouchableOpacity>
                </View>

                <View className="flex-row justify-center mt-8">
                    <Text className="text-slate-500">Already have an account? </Text>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Text className="text-pink-500 font-bold">Log In</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
