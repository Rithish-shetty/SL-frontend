import EncryptedStorage from 'react-native-encrypted-storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Encrypted adapter for subscription data
export const secureStorageAdapter = {
  setItem: (key, value) => EncryptedStorage.setItem(key, value),
  getItem: (key) => EncryptedStorage.getItem(key),
  removeItem: (key) => EncryptedStorage.removeItem(key),
};

// Regular adapter for notes, goals, user
export const generalStorageAdapter = {
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  getItem: (key) => AsyncStorage.getItem(key),
  removeItem: (key) => AsyncStorage.removeItem(key),
};