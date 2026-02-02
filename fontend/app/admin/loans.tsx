import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, TextInput, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { bookService } from '@/services/api';

export default function ManageLoans() {
    const router = useRouter();
    const [loans, setLoans] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('active'); // active, history

    const handleReturn = async (loanId: string) => {
        if (Platform.OS === 'web') {
            if (window.confirm("Confirm return of this book?")) {
                try {
                    await bookService.returnBook(loanId);
                    fetchLoans();
                    window.alert('Book returned successfully');
                } catch (error) {
                    window.alert("Failed to return book");
                }
            }
        } else {
            Alert.alert(
                "Return Book",
                "Confirm return of this book?",
                [
                    { text: "Cancel", style: "cancel" },
                    {
                        text: "Confirm",
                        onPress: async () => {
                            try {
                                await bookService.returnBook(loanId);
                                // Refresh list
                                fetchLoans();
                                Alert.alert('Success', 'Book returned successfully');
                            } catch (error) {
                                Alert.alert("Error", "Failed to return book");
                            }
                        }
                    }
                ]
            );
        }
    };

    const fetchLoans = async () => {
        try {
            setLoading(true);
            if (activeTab === 'active') {
                const data = await bookService.getBorrowedBooks();
                if (Array.isArray(data)) {
                    // Start of Selection
                    const formattedData = data.map((item: any) => ({
                        id: item._id,
                        user: item.user_id?.username || 'Unknown',
                        book: item.book_id?.title || 'Unknown',
                        borrowed_at: item.createdAt,
                        due_date: item.due_date ? new Date(item.due_date).toLocaleDateString() : 'N/A',
                        status: item.status
                    }));
                    setLoans(formattedData);
                    // End of Selection
                } else {
                    setLoans([]);
                }
            } else {
                const data = await bookService.getBorrowedHistory();
                if (Array.isArray(data)) {
                    const formattedData = data.map((item: any) => ({
                        id: item._id,
                        user: item.user_id?.username || 'Unknown',
                        book: item.book_id?.title || 'Unknown',
                        borrowed_at: item.createdAt,
                        return_date: item.return_date ? new Date(item.return_date).toLocaleDateString() : 'N/A',
                        status: item.status
                    }));
                    setLoans(formattedData);
                } else {
                    setLoans([]);
                }
            }
        } catch (error) {
            console.log('Error fetching loans:', error);
            Alert.alert('Error', 'Failed to fetch loans from database');
            setLoans([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLoans();
    }, [activeTab]);

    // Filter logic is now handled in fetchLoans (or rather, the data is set directly)
    // But since fetchLoans sets 'loans' based on activeTab, we can just use 'loans' directly.
    // However, the original render used 'filteredLoans'. Let's alias existing loans to filteredLoans for minimal code change.
    const filteredLoans = loans;

    const renderLoanItem = ({ item }: { item: any }) => (
        <View className="bg-white p-4 rounded-3xl mb-3 border border-rose-100 shadow-sm">
            <View className="flex-row justify-between mb-2">
                <Text className="text-slate-800 font-bold text-lg flex-1 mr-2">{item.book}</Text>
                <View className={`px-2 py-0.5 rounded ${item.status === 'active' ? 'bg-amber-900/40 border border-amber-600/30' : 'bg-green-900/40 border border-green-600/30'}`}>
                    <Text className={`text-xs font-bold ${item.status === 'active' ? 'text-amber-400' : 'text-green-400'}`}>{item.status.toUpperCase()}</Text>
                </View>
            </View>

            <View className="flex-row items-center mb-2">
                <Ionicons name="person-outline" size={14} color="#64748b" />
                <Text className="text-slate-500 text-sm ml-1.5">{item.user}</Text>
            </View>

            <View className="h-[1px] bg-slate-700/50 my-2" />

            <View className="flex-row justify-between items-center mt-1">
                <View>
                    <Text className="text-slate-500 text-xs uppercase tracking-wider font-bold">Due Date</Text>
                    <Text className="text-slate-700 text-base font-bold">{item.due_date}</Text>
                </View>
                {item.status === 'active' && (
                    <TouchableOpacity
                        className="bg-indigo-600 px-4 py-2 rounded-lg shadow-lg shadow-indigo-500/20 active:bg-indigo-700"
                        onPress={() => handleReturn(item._id || item.id)}
                    >
                        <Text className="text-white font-semibold text-xs">Return Book</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-rose-50">


            {/* Header */}
            <View className="px-6 py-4 flex-row items-center border-b border-rose-100 bg-white/80">
                <TouchableOpacity onPress={() => router.back()} className="mr-4 p-2 -ml-2 rounded-full hover:bg-rose-100">
                    <Ionicons name="arrow-back" size={24} color="#1e293b" />
                </TouchableOpacity>
                <View>
                    <Text className="text-xl font-bold text-slate-800">Manage Loans</Text>
                    <Text className="text-slate-500 text-xs">Track borrowed books</Text>
                </View>
            </View>

            {/* Tabs */}
            <View className="px-6 pt-6 pb-2">
                <View className="flex-row bg-white p-1 rounded-2xl border border-rose-100 shadow-sm">
                    <TouchableOpacity
                        className={`flex-1 py-2.5 rounded-xl items-center ${activeTab === 'active' ? 'bg-indigo-400 shadow-sm' : ''}`}
                        onPress={() => setActiveTab('active')}
                    >
                        <Text className={`font-semibold ${activeTab === 'active' ? 'text-white' : 'text-slate-400'}`}>Active Now</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        className={`flex-1 py-2.5 rounded-xl items-center ${activeTab === 'history' ? 'bg-indigo-400 shadow-sm' : ''}`}
                        onPress={() => setActiveTab('history')}
                    >
                        <Text className={`font-semibold ${activeTab === 'history' ? 'text-white' : 'text-slate-400'}`}>History</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* List */}
            <View className="flex-1 px-6 pt-4">
                {loading ? (
                    <View className="flex-1 items-center justify-center">
                        <ActivityIndicator size="large" color="#818cf8" />
                    </View>
                ) : (
                    <FlatList
                        data={filteredLoans}
                        renderItem={renderLoanItem}
                        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 24 }}
                        ListEmptyComponent={
                            <View className="items-center justify-center py-10">
                                <Text className="text-slate-500">No {activeTab} loans found</Text>
                            </View>
                        }
                    />
                )}
            </View>
        </SafeAreaView>
    );
}
