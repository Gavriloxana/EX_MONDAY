import React from 'react';
import { View, Text, TouchableOpacity, Alert, Image, Platform, TextInput, ActivityIndicator, ScrollView } from 'react-native';
import { userStore } from '@/services/userStore';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
    const router = useRouter();
    const user = userStore.getUser();
    const [isEditing, setIsEditing] = React.useState(false);
    const [editData, setEditData] = React.useState({
        username: user?.username || '',
        email: user?.email || '',
        address: user?.address || ''
    });
    const [loading, setLoading] = React.useState(false);

    React.useEffect(() => {
        if (user) {
            setEditData({
                username: user.username || '',
                email: user.email || '',
                address: user.address || ''
            });
        }
    }, [user]);

    const handleSave = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const updatedUser = await import('@/services/api').then(m => m.authService.updateUser(user._id, {
                ...editData,
                role: user.role
            }));

            userStore.setUser(updatedUser);
            setIsEditing(false);
            Alert.alert("Success", "Profile updated successfully");
        } catch (error: any) {
            Alert.alert("Error", error.error || "Failed to update profile");
        } finally {
            setLoading(false);
        }
    };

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

    if (!user) {
        return (
            <View className="flex-1 bg-rose-50 justify-center items-center">
                <Text className="text-slate-500">Not logged in</Text>
                <TouchableOpacity onPress={() => router.replace('/login')} className="mt-4 bg-pink-400 px-6 py-3 rounded-full shadow-lg shadow-pink-200">
                    <Text className="text-white font-bold">Go to Login</Text>
                </TouchableOpacity>
            </View>
        )
    }

    return (
        <SafeAreaView className="flex-1 bg-rose-50">
            <ScrollView className="flex-1 px-6 pt-10" showsVerticalScrollIndicator={false}>
                <View className="items-center mb-8">
                    <View className="w-28 h-28 bg-white rounded-full items-center justify-center mb-6 shadow-sm border-4 border-white relative">
                        <Text className="text-pink-400 text-5xl font-bold">{user.username?.charAt(0)?.toUpperCase()}</Text>
                        <TouchableOpacity
                            className="absolute bottom-0 right-0 bg-slate-800 w-8 h-8 rounded-full items-center justify-center border-2 border-white shadow-sm"
                            onPress={() => setIsEditing(!isEditing)}
                        >
                            <Ionicons name={isEditing ? "close" : "pencil"} size={14} color="white" />
                        </TouchableOpacity>
                    </View>

                    {isEditing ? (
                        <View className="w-full">
                            <TextInput
                                value={editData.username}
                                onChangeText={(text) => setEditData({ ...editData, username: text })}
                                className="text-2xl font-bold text-slate-800 text-center bg-white border border-pink-200 rounded-xl px-4 py-2 mb-2 w-3/4 mx-auto"
                            />
                        </View>
                    ) : (
                        <Text className="text-2xl font-bold text-slate-800 mb-2">{user.username}</Text>
                    )}

                    <View className="bg-pink-100 px-4 py-1.5 rounded-full border border-pink-200">
                        <Text className="text-pink-600 text-xs uppercase tracking-wider font-bold">{user.role || 'Member'}</Text>
                    </View>
                </View>

                <View className="bg-white rounded-3xl p-6 shadow-sm border border-rose-100 mb-6 space-y-4">
                    <View className="flex-row items-center justify-between p-3 border-b border-rose-50">
                        <Text className="text-slate-500 font-medium">User ID</Text>
                        <Text className="text-slate-700 font-mono text-xs bg-slate-100 px-2 py-1 rounded">{user._id}</Text>
                    </View>
                    <View className="flex-row items-center justify-between p-3 border-b border-rose-50">
                        <Text className="text-slate-500 font-medium">Account Type</Text>
                        <Text className="text-pink-500 font-bold capitalize">{user.role || 'Standard'}</Text>
                    </View>

                    <View className="p-3 border-b border-rose-50">
                        <Text className="text-slate-500 font-medium mb-1">Email</Text>
                        {isEditing ? (
                            <TextInput
                                value={editData.email}
                                onChangeText={(text) => setEditData({ ...editData, email: text })}
                                className="text-slate-700 font-medium bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                                placeholder="Enter email"
                            />
                        ) : (
                            <Text className="text-slate-700 font-medium">{user.email || 'No email provided'}</Text>
                        )}
                    </View>

                    <View className="p-3">
                        <Text className="text-slate-500 font-medium mb-1">Address</Text>
                        {isEditing ? (
                            <TextInput
                                value={editData.address}
                                onChangeText={(text) => setEditData({ ...editData, address: text })}
                                className="text-slate-700 font-medium bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 min-h-[80px] text-justify"
                                placeholder="Enter address"
                                multiline
                                textAlignVertical="top"
                            />
                        ) : (
                            <Text className="text-slate-700 font-medium leading-relaxed">{user.address || 'No address provided'}</Text>
                        )}
                    </View>
                </View>

                {isEditing ? (
                    <View className="flex-row space-x-4 mb-20">
                        <TouchableOpacity
                            className="flex-1 bg-slate-200 rounded-2xl p-4 items-center justify-center"
                            onPress={() => setIsEditing(false)}
                            disabled={loading}
                        >
                            <Text className="text-slate-600 font-bold text-lg">Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            className="flex-1 bg-pink-500 rounded-2xl p-4 items-center justify-center shadow-lg shadow-pink-200"
                            onPress={handleSave}
                            disabled={loading}
                        >
                            {loading ? <ActivityIndicator color="white" /> : <Text className="text-white font-bold text-lg">Save Changes</Text>}
                        </TouchableOpacity>
                    </View>
                ) : (
                    <TouchableOpacity
                        className="bg-white border border-rose-100 rounded-2xl p-4 flex-row items-center justify-center space-x-2 active:bg-rose-50 shadow-sm mb-20"
                        onPress={handleLogout}
                    >
                        <Ionicons name="log-out-outline" size={24} color="#fb7185" />
                        <Text className="text-slate-600 font-bold text-lg ml-2">Logout</Text>
                    </TouchableOpacity>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
