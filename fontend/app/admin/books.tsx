import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Image, TextInput, Alert, Modal, Platform } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { bookService } from '@/services/api';

export default function ManageBooks() {
    const router = useRouter();
    const [books, setBooks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal State
    const [modalVisible, setModalVisible] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentBookId, setCurrentBookId] = useState<string | null>(null);
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [quantity, setQuantity] = useState('');
    const [coverImage, setCoverImage] = useState('');

    const fetchBooks = async () => {
        try {
            setLoading(true);
            const data = await bookService.getAllBooks();
            if (Array.isArray(data)) {
                setBooks(data);
            } else {
                setBooks([]);
            }
        } catch (error) {
            console.log('Error fetching books:', error);
            Alert.alert('Error', 'Failed to fetch books from database');
            setBooks([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooks();
    }, []);

    // Handlers
    const handleAddBook = () => {
        setIsEditing(false);
        setTitle('');
        setAuthor('');
        setQuantity('');
        setCoverImage('');
        setModalVisible(true);
    };

    const handleEditBook = (book: any) => {
        setIsEditing(true);
        setCurrentBookId(book._id || book.id);
        setTitle(book.title);
        setAuthor(book.author);
        setQuantity(book.quantity?.toString() || '0');
        setCoverImage(book.cover_image || '');
        setModalVisible(true);
    };

    const handleDeleteBook = (id: string, title: string) => {
        if (Platform.OS === 'web') {
            if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
                (async () => {
                    try {
                        await bookService.deleteBook(id);
                        fetchBooks();
                        window.alert("Book deleted successfully");
                    } catch (error: any) {
                        console.log('Delete error:', error);
                        window.alert(error.error || error.message || "Failed to delete book");
                    }
                })();
            }
        } else {
            Alert.alert(
                "Delete Book",
                `Are you sure you want to delete "${title}"?`,
                [
                    { text: "Cancel", style: "cancel" },
                    {
                        text: "Delete",
                        style: "destructive",
                        onPress: async () => {
                            try {
                                await bookService.deleteBook(id);
                                fetchBooks();
                                Alert.alert("Success", "Book deleted successfully");
                            } catch (error: any) {
                                console.log('Delete error:', error);
                                Alert.alert("Error", error.error || error.message || "Failed to delete book");
                            }
                        }
                    }
                ]
            );
        }
    };

    const handleSave = async () => {
        if (!title.trim() || !author.trim() || !quantity.trim()) {
            Alert.alert("Validation", "Title, Author, and Quantity are required.");
            return;
        }

        const qty = parseInt(quantity, 10);
        if (isNaN(qty)) {
            Alert.alert("Validation", "Quantity must be a number.");
            return;
        }

        try {
            if (isEditing && currentBookId) {
                // Update
                await bookService.updateBook(currentBookId, {
                    title, author, quantity: qty, cover_image: coverImage
                });
                Alert.alert("Success", "Book updated successfully");
            } else {
                // Add
                await bookService.addBook({
                    title, author, quantity: qty, cover_image: coverImage
                });
                Alert.alert("Success", "Book added successfully");
            }
            fetchBooks();
            setModalVisible(false);
        } catch (error: any) {
            Alert.alert("Error", error.error || "Operation failed");
        }
    };


    const filteredBooks = books.filter(book =>
        book.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.author?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderBookItem = ({ item }: { item: any }) => {
        const id = item._id || item.id;
        const isAvailable = item.quantity > 0;

        return (
            <View className="bg-white p-4 rounded-3xl mb-3 border border-rose-100 shadow-sm flex-row gap-4">
                {/* Book Cover Placeholder */}
                <View className="w-16 h-24 bg-slate-100 rounded-lg items-center justify-center border border-slate-200 overflow-hidden">
                    {item.cover_image ? (
                        <Image source={{ uri: item.cover_image }} className="w-full h-full" resizeMode="cover" />
                    ) : (
                        <Ionicons name="book-outline" size={32} color="#cbd5e1" />
                    )}
                </View>

                <View className="flex-1 justify-between">
                    <View>
                        <Text className="text-slate-800 font-bold text-lg leading-6 mb-1" numberOfLines={2}>{item.title}</Text>
                        <Text className="text-slate-500 text-sm">{item.author}</Text>
                    </View>
                    <View className="flex-row items-center justify-between mt-2">
                        <View className={`flex-row items-center px-3 py-1 rounded-full ${isAvailable ? 'bg-emerald-100' : 'bg-rose-100'}`}>
                            <Text className={`text-xs font-bold ${isAvailable ? 'text-emerald-600' : 'text-rose-600'}`}>
                                {isAvailable ? `Available (${item.quantity})` : 'Out of Stock'}
                            </Text>
                        </View>
                        <View className="flex-row gap-2">
                            <TouchableOpacity
                                className="w-8 h-8 bg-slate-700 rounded-full items-center justify-center border border-slate-600 active:bg-slate-600"
                                onPress={() => handleEditBook(item)}
                            >
                                <Ionicons name="pencil" size={16} color="#94a3b8" />
                            </TouchableOpacity>
                            <TouchableOpacity
                                className="w-8 h-8 bg-slate-700 rounded-full items-center justify-center border border-slate-600 active:bg-red-900/50 active:border-red-500/50"
                                onPress={() => handleDeleteBook(id, item.title)}
                            >
                                <Ionicons name="trash" size={16} color="#ef4444" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-rose-50">
            <Stack.Screen options={{ headerShown: false }} />

            {/* Header */}
            <View className="px-6 py-4 flex-row items-center border-b border-rose-100 bg-white/80">
                <TouchableOpacity onPress={() => router.back()} className="mr-4 p-2 -ml-2 rounded-full hover:bg-rose-100">
                    <Ionicons name="arrow-back" size={24} color="#1e293b" />
                </TouchableOpacity>
                <View>
                    <Text className="text-xl font-bold text-slate-800">Manage Books</Text>
                    <Text className="text-slate-500 text-xs">Inventory management</Text>
                </View>
                <TouchableOpacity
                    className="ml-auto w-10 h-10 bg-pink-400 rounded-full items-center justify-center shadow-lg shadow-pink-200 active:bg-pink-500"
                    onPress={handleAddBook}
                >
                    <Ionicons name="add" size={24} color="white" />
                </TouchableOpacity>
            </View>

            {/* Search */}
            <View className="px-6 pt-6 pb-4">
                <View className="bg-white rounded-2xl flex-row items-center px-4 border border-rose-100 shadow-sm">
                    <Ionicons name="search" size={20} color="#94a3b8" />
                    <TextInput
                        placeholder="Search authors, titles..."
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
                        data={filteredBooks}
                        renderItem={renderBookItem}
                        keyExtractor={(item, index) => item._id?.toString() || item.id?.toString() || index.toString()}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 24 }}
                        ListEmptyComponent={
                            <View className="items-center justify-center py-10">
                                <Text className="text-slate-500">No books found</Text>
                            </View>
                        }
                    />
                )}
            </View>

            {/* Book Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View className="flex-1 bg-black/80 justify-center items-center px-4">
                    <View className="bg-slate-800 w-full max-w-sm p-6 rounded-2xl border border-slate-700 shadow-2xl">
                        <Text className="text-xl font-bold text-white mb-4">
                            {isEditing ? 'Edit Book' : 'Add New Book'}
                        </Text>

                        <Text className="text-slate-400 text-sm mb-2">Title</Text>
                        <TextInput
                            value={title}
                            onChangeText={setTitle}
                            className="bg-slate-900 text-white p-3 rounded-xl border border-slate-700 mb-4 focus:border-indigo-500"
                            placeholder="Book Title"
                            placeholderTextColor="#64748b"
                        />

                        <Text className="text-slate-400 text-sm mb-2">Author</Text>
                        <TextInput
                            value={author}
                            onChangeText={setAuthor}
                            className="bg-slate-900 text-white p-3 rounded-xl border border-slate-700 mb-4 focus:border-indigo-500"
                            placeholder="Author Name"
                            placeholderTextColor="#64748b"
                        />

                        <Text className="text-slate-400 text-sm mb-2">Quantity</Text>
                        <TextInput
                            value={quantity}
                            onChangeText={setQuantity}
                            className="bg-slate-900 text-white p-3 rounded-xl border border-slate-700 mb-4 focus:border-indigo-500"
                            placeholder="10"
                            placeholderTextColor="#64748b"
                            keyboardType="numeric"
                        />

                        <Text className="text-slate-400 text-sm mb-2">Cover Image URL (Optional)</Text>
                        <TextInput
                            value={coverImage}
                            onChangeText={setCoverImage}
                            className="bg-slate-900 text-white p-3 rounded-xl border border-slate-700 mb-6 focus:border-indigo-500"
                            placeholder="https://example.com/image.png"
                            placeholderTextColor="#64748b"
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
