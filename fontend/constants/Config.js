import { Platform } from 'react-native';

const localhost = Platform.select({
  ios: 'http://localhost:3000',
  android: 'http://10.0.2.2:3000', // Default Android emulator localhost
  web: 'http://localhost:3000',
});

// For real device testing with Expo Go, replace 'localhost' with your machine's LAN IP
// e.g., 'http://192.168.1.100:3000'
// You can use a specific env variable or just hardcode it here for dev
const getApiUrl = () => {
    if (__DEV__ && Platform.OS !== 'web') {
        // Change this IP to your computer's local IP address if testing on real device
        return 'http://172.29.60.58:3000'; 
        // return localhost;
    }
    return localhost;
};

export const API_URL = getApiUrl();
