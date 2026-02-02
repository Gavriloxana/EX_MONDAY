import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api, { bookService } from '@/services/api';

export default function Analytics() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalBooks: 0,
        booksBorrowed: 0,
        lowStock: 0
    });

    const fetchAnalytics = async () => {
        try {
            const [usersRes, books, loans] = await Promise.all([
                api.get('/users'),
                bookService.getAllBooks(),
                bookService.getBorrowedBooks()
            ]);

            const usersCount = Array.isArray(usersRes.data) ? usersRes.data.length : 0;
            const booksCount = Array.isArray(books) ? books.length : 0;
            const loansCount = Array.isArray(loans) ? loans.length : 0;
            const lowStockCount = Array.isArray(books) ? books.filter((b: any) => b.quantity < 5).length : 0;

            setStats({
                totalUsers: usersCount,
                totalBooks: booksCount,
                booksBorrowed: loansCount,
                lowStock: lowStockCount
            });
        } catch (error) {
            console.log("Error fetching analytics", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const metricCards = [
        { title: 'Total Users', value: stats.totalUsers.toString(), icon: 'people', color: 'text-blue-500' },
        { title: 'Total Books', value: stats.totalBooks.toString(), icon: 'library', color: 'text-purple-500' },
        { title: 'Active Loans', value: stats.booksBorrowed.toString(), icon: 'bookmark', color: 'text-amber-500' },
        { title: 'Low Stock', value: stats.lowStock.toString(), icon: 'alert-circle', color: 'text-red-500' },
    ];

    return (
        <SafeAreaView className="flex-1 bg-rose-50">
            <Stack.Screen options={{ headerShown: false }} />

            {/* Header */}
            <View className="px-6 py-4 flex-row items-center border-b border-rose-100 bg-white/80">
                <TouchableOpacity onPress={() => router.back()} className="mr-4 p-2 -ml-2 rounded-full hover:bg-rose-100">
                    <Ionicons name="arrow-back" size={24} color="#1e293b" />
                </TouchableOpacity>
                <View>
                    <Text className="text-xl font-bold text-slate-800">Dashboard Analytics</Text>
                    <Text className="text-slate-500 text-xs">Real-time system overview</Text>
                </View>
                <TouchableOpacity
                    className="ml-auto p-2 bg-white border border-rose-100 rounded-full shadow-sm"
                    onPress={fetchAnalytics}
                >
                    <Ionicons name="refresh" size={20} color="#fb7185" />
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1 p-6" refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchAnalytics} tintColor="#fff" />}>
                <Text className="text-slate-500 font-bold mb-4 uppercase text-xs tracking-wider">System Metrics</Text>

                <View className="flex-row flex-wrap justify-between gap-y-4">
                    {metricCards.map((stat, index) => (
                        <View key={index} className="w-[48%] bg-white p-5 rounded-3xl border border-rose-50 shadow-sm">
                            <View className="flex-row justify-between items-start mb-3">
                                <View className="bg-slate-50 p-2 rounded-xl">
                                    <Ionicons name={stat.icon as any} size={20} color="#64748b" />
                                </View>
                            </View>
                            <Text className={`text-3xl font-bold mb-1 text-slate-800`}>{stat.value}</Text>
                            <Text className={`text-xs font-bold ${stat.color}`}>{stat.title}</Text>
                        </View>
                    ))}
                </View>

                {/* Replaced "Pro Insights" with "Quick Actions" or similar useful admin context */}
                <View className="mt-8 bg-white rounded-3xl p-6 border border-rose-100 shadow-sm">
                    <Text className="text-slate-800 font-bold text-lg mb-4">Admin Interpretation</Text>

                    <View className="space-y-4">
                        <View className="flex-row items-center">
                            <Ionicons name="information-circle-outline" size={20} color="#818cf8" />
                            <Text className="text-slate-500 ml-3 flex-1">
                                {stats.booksBorrowed > 0
                                    ? `${stats.booksBorrowed} books are currently out. Check Loans for due dates.`
                                    : "No active loans at the moment."}
                            </Text>
                        </View>

                        <View className="flex-row items-center mt-3">
                            <Ionicons name="warning-outline" size={20} color="#f87171" />
                            <Text className="text-slate-500 ml-3 flex-1">
                                {stats.lowStock > 0
                                    ? `${stats.lowStock} books are running low on stock (< 5 qty). Consider restocking.`
                                    : "Inventory levels look healthy."}
                            </Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        className="mt-6 bg-pink-400 py-3 rounded-full items-center shadow-lg shadow-pink-200 active:bg-pink-500"
                        onPress={() => router.push('/admin/books' as any)}
                    >
                        <Text className="text-white font-bold">Manage Inventory</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
