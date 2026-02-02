import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert, TextInput, Modal, Platform } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api, { authService } from '@/services/api';

interface User {
    _id: string;
    id?: string; // Fallback
    username: string;
    role: string;
}

export default function ManageUsers() {
    const router = useRouter();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal State
    const [modalVisible, setModalVisible] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentUserId, setCurrentUserId] = useState<string | null>(null); // Changed to string
    const [username, setUsername] = useState('');
    const [role, setRole] = useState('member'); // Default role

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/users');
            // Backend returns array of users with _id
            if (Array.isArray(response.data)) {
                setUsers(response.data);
            } else {
                setUsers([]); // Set to empty array if response is not an array
            }
        } catch (error) {
            console.log('Error fetching users:', error);
            Alert.alert('Error', 'Failed to fetch users from database');
            setUsers([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Handlers
    const handleAddUser = () => {
        setIsEditing(false);
        setUsername('');
        setRole('member');
        setModalVisible(true);
    };

    const handleEditUser = (user: User) => {
        setIsEditing(true);
        setCurrentUserId(user._id); // Use _id
        setUsername(user.username);
        setRole(user.role);
        setModalVisible(true);
    };

    const handleDeleteUser = (id: string, name: string) => { // id is now string
        if (Platform.OS === 'web') {
            if (window.confirm(`Are you sure you want to delete ${name}?`)) {
                (async () => {
                    try {
                        await authService.deleteUser(id);
                        fetchUsers();
                        window.alert("User deleted successfully");
                    } catch (error) {
                        window.alert("Failed to delete user");
                    }
                })();
            }
        } else {
            Alert.alert(
                "Delete User",
                `Are you sure you want to delete ${name}?`,
                [
                    { text: "Cancel", style: "cancel" },
                    {
                        text: "Delete",
                        style: "destructive",
                        onPress: async () => { // Made async
                            try {
                                await authService.deleteUser(id); // Call authService
                                fetchUsers(); // Refresh list after deletion
                                Alert.alert("Success", "User deleted successfully");
                            } catch (error) {
                                Alert.alert("Error", "Failed to delete user");
                            }
                        }
                    }
                ]
            );
        }
    };

    const handleSave = async () => { // Made async
        if (!username.trim()) {
            Alert.alert("Validation", "Username is required.");
            return;
        }

        try {
            if (isEditing && currentUserId) {
                // Update existing
                await authService.updateUser(currentUserId, { username, role });
                Alert.alert("Success", "User updated successfully");
            } else {
                // Add new (Register)
                // Password default for admin created users? Let's say '123456' or require it.
                // For simplified admin add, maybe default password.
                await authService.register(username, '123456', role);
                Alert.alert("Success", "User added (Default password: 123456)");
            }
            fetchUsers(); // Refresh list
            setModalVisible(false);
        } catch (error: any) {
            Alert.alert("Error", error.error || "Operation failed");
        }
    };

    const filteredUsers = users.filter(user =>
        user.username?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderUserItem = ({ item }: { item: User }) => (
        <View className="bg-white p-4 rounded-3xl mb-3 border border-rose-100 shadow-sm flex-row justify-between items-center">
            <View className="flex-row items-center">
                <View className={`w-12 h-12 rounded-full items-center justify-center mr-4 ${item.role === 'admin' ? 'bg-pink-100 border-2 border-pink-200' : 'bg-slate-100 border-2 border-slate-200'}`}>
                    <Text className={`font-bold text-lg ${item.role === 'admin' ? 'text-pink-500' : 'text-slate-500'}`}>{item.username?.charAt(0)?.toUpperCase() || '?'}</Text>
                </View>
                <View>
                    <Text className="text-slate-800 font-bold text-lg">{item.username || 'Unknown User'}</Text>
                    <View className={`self-start px-2 py-0.5 rounded-full mt-1 ${item.role === 'admin' ? 'bg-pink-50 border border-pink-100' : 'bg-slate-50 border border-slate-100'}`}>
                        <Text className={`text-xs font-bold ${item.role === 'admin' ? 'text-pink-500' : 'text-slate-500'}`}>{item.role?.toUpperCase() || 'MEMBER'}</Text>
                    </View>
                </View>
            </View>
            <View className="flex-row gap-2">
                <TouchableOpacity
                    className="p-2 bg-slate-700 rounded-lg active:bg-slate-600"
                    onPress={() => handleEditUser(item)}
                >
                    <Ionicons name="pencil" size={18} color="#94a3b8" />
                </TouchableOpacity>
                <TouchableOpacity
                    className="p-2 bg-slate-700 rounded-lg active:bg-red-900/50"
                    onPress={() => handleDeleteUser(item._id, item.username)}
                >
                    <Ionicons name="trash" size={18} color="#ef4444" />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-rose-50">
            <Stack.Screen options={{ headerShown: false }} />

            {/* Header */}
            <View className="px-6 py-4 flex-row items-center border-b border-rose-100 bg-white/80">
                <TouchableOpacity onPress={() => router.back()} className="mr-4 p-2 -ml-2 rounded-full hover:bg-rose-100">
                    <Ionicons name="arrow-back" size={24} color="#1e293b" />
                </TouchableOpacity>
                <View>
                    <Text className="text-xl font-bold text-slate-800">Manage Users</Text>
                    <Text className="text-slate-500 text-xs">View and manage platform users</Text>
                </View>
                <TouchableOpacity
                    className="ml-auto w-10 h-10 bg-pink-400 rounded-full items-center justify-center shadow-lg shadow-pink-200 active:bg-pink-500"
                    onPress={handleAddUser}
                >
                    <Ionicons name="add" size={24} color="white" />
                </TouchableOpacity>
            </View>

            {/* Search */}
            <View className="px-6 pt-6 pb-4">
                <View className="bg-white rounded-2xl flex-row items-center px-4 border border-rose-100 shadow-sm">
                    <Ionicons name="search" size={20} color="#94a3b8" />
                    <TextInput
                        placeholder="Search users..."
                        placeholderTextColor="#94a3b8"
                        className="flex-1 py-3 ml-3 text-slate-800 font-medium"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            {/* List */}
            <View className="flex-1 px-6">
                {loading ? (
                    <View className="flex-1 items-center justify-center">
                        <ActivityIndicator size="large" color="#818cf8" />
                    </View>
                ) : (
                    <FlatList
                        data={filteredUsers}
                        renderItem={renderUserItem}
                        keyExtractor={(item, index) => item._id || index.toString()}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 24 }}
                        ListEmptyComponent={
                            <View className="items-center justify-center py-10">
                                <Text className="text-slate-500">No users found</Text>
                            </View>
                        }
                    />
                )}
            </View>

            {/* User Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View className="flex-1 bg-black/80 justify-center items-center px-4">
                    <View className="bg-slate-800 w-full max-w-sm p-6 rounded-2xl border border-slate-700 shadow-2xl">
                        <Text className="text-xl font-bold text-white mb-4">
                            {isEditing ? 'Edit User' : 'Add New User'}
                        </Text>

                        <Text className="text-slate-400 text-sm mb-2">Username</Text>
                        <TextInput
                            value={username}
                            onChangeText={setUsername}
                            className="bg-slate-900 text-white p-3 rounded-xl border border-slate-700 mb-4 focus:border-indigo-500"
                            placeholder="Enter username"
                            placeholderTextColor="#64748b"
                        />

                        <Text className="text-slate-400 text-sm mb-2">Role (admin/member)</Text>
                        <TextInput
                            value={role}
                            onChangeText={setRole}
                            className="bg-slate-900 text-white p-3 rounded-xl border border-slate-700 mb-6 focus:border-indigo-500"
                            placeholder="Enter role"
                            placeholderTextColor="#64748b"
                            autoCapitalize="none"
                        />

                        <View className="flex-row gap-3">
                            <TouchableOpacity
                                className="flex-1 bg-slate-700 p-3 rounded-xl items-center active:bg-slate-600"
                                onPress={() => setModalVisible(false)}
                            >
                                <Text className="text-white font-bold">Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className="flex-1 bg-indigo-600 p-3 rounded-xl items-center active:bg-indigo-700"
                                onPress={handleSave}
                            >
                                <Text className="text-white font-bold">{isEditing ? 'Save' : 'Add'}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
