import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, ActivityIndicator, RefreshControl, Platform } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { userStore } from '@/services/userStore';
import api, { bookService } from '@/services/api';

export default function AdminDashboard() {
    const router = useRouter();
    const user = userStore.getUser();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalBooks: 0,
        activeLoans: 0
    });

    const fetchStats = async () => {
        try {
            // Fetch parallel
            const [usersRes, books, loans] = await Promise.all([
                api.get('/users').catch(() => ({ data: [] })),
                bookService.getAllBooks().catch(() => []),
                bookService.getBorrowedBooks().catch(() => [])
            ]);

            setStats({
                totalUsers: Array.isArray(usersRes.data) ? usersRes.data.length : 0,
                totalBooks: Array.isArray(books) ? books.length : 0,
                activeLoans: Array.isArray(loans) ? loans.length : 0
            });
        } catch (error) {
            console.log("Dashboard fetch error", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchStats();
        }, [])
    );

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchStats();
    }, []);

    const MENU_ITEMS = [
        { id: 1, title: 'Manage Users', icon: 'people', route: '/admin/users', color: 'bg-blue-600' },
        { id: 2, title: 'Manage Books', icon: 'book', route: '/admin/books', color: 'bg-indigo-600' },
        { id: 3, title: 'Manage Loans', icon: 'swap-horizontal', route: '/admin/loans', color: 'bg-violet-600' },
        { id: 4, title: 'Analytics', icon: 'bar-chart', route: '/admin/analytics', color: 'bg-fuchsia-600' },
    ];

    const handleLogout = () => {
        if (Platform.OS === 'web') {
            if (window.confirm("Are you sure you want to logout?")) {
                userStore.clearUser();
                router.replace('/login');
            }
        } else {
            Alert.alert(
                "Logout",
                "Are you sure you want to logout?",
                [
                    { text: "Cancel", style: "cancel" },
                    {
                        text: "Logout",
                        style: "destructive",
                        onPress: () => {
                            userStore.clearUser();
                            router.replace('/login');
                        }
                    }
                ]
            );
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-rose-50">
            {/* Header */}
            <View className="px-6 py-4 flex-row justify-between items-center border-b border-rose-100 bg-white/80">
                <View>
                    <Text className="text-xs text-pink-500 font-bold tracking-widest uppercase">Admin Portal</Text>
                    <Text className="text-xl font-bold text-slate-800">Dashboard</Text>
                </View>
                <TouchableOpacity
                    onPress={handleLogout}
                    className="w-10 h-10 rounded-full bg-white items-center justify-center border border-rose-100 shadow-sm hover:bg-rose-50"
                >
                    <Ionicons name="log-out-outline" size={20} color="#fb7185" />
                </TouchableOpacity>
            </View>

            <ScrollView
                className="flex-1 px-6 pt-6"
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />
                }
            >
                {/* Welcome Card */}
                <View className="bg-white rounded-3xl p-6 mb-8 border border-rose-100 shadow-sm overflow-hidden relative">
                    <View className="absolute right-0 top-0 w-32 h-32 bg-pink-100 rounded-full -mr-10 -mt-10 opacity-50" />
                    <View className="absolute left-0 bottom-0 w-24 h-24 bg-blue-100 rounded-full -ml-8 -mb-8 opacity-50" />

                    <View className="flex-row items-center mb-6">
                        <View className="w-14 h-14 rounded-full bg-pink-100 items-center justify-center mr-4 border-2 border-white shadow-sm">
                            <Text className="text-pink-500 font-bold text-2xl">{user?.username?.[0]?.toUpperCase() || 'A'}</Text>
                        </View>
                        <View>
                            <Text className="text-slate-500 text-sm">Welcome back,</Text>
                            <Text className="text-slate-800 font-bold text-xl">{user?.username || 'Admin'}</Text>
                        </View>
                    </View>

                    {loading && !refreshing ? (
                        <ActivityIndicator size="small" color="#fb7185" className="py-4" />
                    ) : (
                        <View className="flex-row gap-4 mt-2">
                            <View className="flex-1 bg-blue-50 p-4 rounded-2xl border border-blue-100">
                                <Text className="text-blue-400 text-xs mb-1 font-bold">Total Users</Text>
                                <Text className="text-blue-600 font-bold text-2xl">{stats.totalUsers}</Text>
                            </View>
                            <View className="flex-1 bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                                <Text className="text-indigo-400 text-xs mb-1 font-bold">Total Books</Text>
                                <Text className="text-indigo-600 font-bold text-2xl">{stats.totalBooks}</Text>
                            </View>
                            <View className="flex-1 bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                                <Text className="text-emerald-500 text-xs mb-1 font-bold">Active Loans</Text>
                                <Text className="text-emerald-600 font-bold text-2xl">{stats.activeLoans}</Text>
                            </View>
                        </View>
                    )}
                </View>

                {/* Menu Grid */}
                <Text className="text-slate-800 font-bold text-lg mb-4">Quick Actions</Text>
                <View className="flex-row flex-wrap justify-between gap-y-4">
                    {MENU_ITEMS.map((item) => (
                        <TouchableOpacity
                            key={item.id}
                            className="w-[48%] bg-white p-5 rounded-3xl border border-rose-50 shadow-sm active:bg-rose-50"
                            onPress={() => item.route && router.push(item.route as any)}
                        >
                            <View className={`w-12 h-12 rounded-2xl ${item.color} items-center justify-center mb-4 shadow-md opacity-90`}>
                                <Ionicons name={item.icon as any} size={24} color="white" />
                            </View>
                            <Text className="text-slate-700 font-bold text-base">{item.title}</Text>
                            <Text className="text-slate-400 text-xs mt-1">Manage {item.title.toLowerCase()}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View className="mt-8 mb-12">
                    <Text className="text-slate-800 font-bold text-lg mb-4 px-2">✨ Recent Activity</Text>
                    <View className="bg-white rounded-[32px] p-8 border-4 border-pink-50 shadow-lg shadow-pink-100/50 relative overflow-hidden">
                        {/* Decorative background blobs */}
                        <View className="absolute top-0 right-0 w-32 h-32 bg-pink-100/50 rounded-full -mr-10 -mt-10" />
                        <View className="absolute bottom-0 left-0 w-24 h-24 bg-purple-100/50 rounded-full -ml-8 -mb-8" />

                        <View className="items-center py-2">
                            <View className="w-20 h-20 bg-gradient-to-tr from-pink-200 to-rose-200 rounded-full items-center justify-center mb-6 shadow-md border-4 border-white">
                                <Ionicons name={stats.activeLoans > 0 ? "library" : "sunny"} size={32} color="white" />
                            </View>

                            <Text className="text-slate-600 text-center font-medium text-lg leading-loose px-4">
                                {stats.activeLoans > 0
                                    ? <Text>Currently tracking <Text className="text-pink-500 font-extrabold text-2xl">{stats.activeLoans}</Text> active loans! 📚{"\n"}Happy reading everyone!</Text>
                                    : <Text className="text-slate-400">All quiet in the library... 🤫{"\n"}Time to organize some books! 🌸</Text>}
                            </Text>
                        </View>
                    </View>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}
