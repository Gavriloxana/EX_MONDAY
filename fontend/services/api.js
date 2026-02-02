import axios from 'axios';
import { API_URL } from '../constants/Config';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authService = {
  login: async (username, password) => {
    try {
      const response = await api.post('/login', { username, password });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  register: async (username, password, role, email, address) => {
    try {
      const response = await api.post('/register', { username, password, role, email, address });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  // Update User
  updateUser: async (id, data) => {
      try {
          const response = await api.put(`/users/${id}`, data);
          return response.data;
      } catch (error) {
          throw error.response?.data || error.message;
      }
  },
  // Delete User
  deleteUser: async (id) => {
      try {
          const response = await api.delete(`/users/${id}`);
          return response.data;
      } catch (error) {
          throw error.response?.data || error.message;
      }
  }
};

export const bookService = {
  getAllBooks: async () => {
    try {
      const response = await api.get('/books');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
  // Add Book
  addBook: async (data) => {
      try {
          const response = await api.post('/books', data);
          return response.data;
      } catch (error) {
          throw error.response?.data || error.message;
      }
  },
    // Update Book
  updateBook: async (id, data) => {
      try {
          const response = await api.put(`/books/${id}`, data);
          return response.data;
      } catch (error) {
          throw error.response?.data || error.message;
      }
  },
  // Delete Book
  deleteBook: async (id) => {
      try {
          const response = await api.delete(`/books/${id}`);
          return response.data;
      } catch (error) {
          throw error.response?.data || error.message;
      }
  },
  borrowBook: async (userId, bookId) => {
      try {
          const response = await api.post('/borrow', { user_id: userId, book_id: bookId });
          return response.data;
      } catch (error) {
          throw error.response?.data || error.message;
      }
  },
  returnBook: async (transactionId) => {
      try {
          const response = await api.post('/return', { transaction_id: transactionId });
          return response.data;
      } catch (error) {
          throw error.response?.data || error.message;
      }
  },
  getHistory: async (userId) => {
      try {
          const response = await api.get(`/history/${userId}`);
          return response.data;
      } catch (error) {
          throw error.response?.data || error.message;
      }
  },
  // Admin: Get all borrowed books
  getBorrowedBooks: async () => {
      try {
          const response = await api.get('/admin/borrowed-books');
          return response.data;
      } catch (error) {
          throw error.response?.data || error.message;
      }
  },
  // Admin: Get history
  getBorrowedHistory: async () => {
      try {
          const response = await api.get('/admin/history-books');
          return response.data;
      } catch (error) {
          throw error.response?.data || error.message;
      }
  }
};

export default api;
