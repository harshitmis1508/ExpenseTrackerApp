// ---------------------------------------------------------------------------
// IMPORTANT — Android emulator networking:
// The Android emulator (Pixel 9 / AVD) cannot reach your computer via
// "localhost" — it has its own virtual network. Use 10.0.2.2 instead, which
// the Android emulator maps to your computer's localhost.
//
// - Android Emulator (Android Studio)  -> http://10.0.2.2:8080/api
// - iOS Simulator                      -> http://localhost:8080/api
// - Physical device (same Wi-Fi)       -> http://<YOUR_COMPUTER_LAN_IP>:8080/api
// ---------------------------------------------------------------------------

import { Platform } from 'react-native';

const ANDROID_EMULATOR_URL = 'http://10.0.2.2:8080/api';
const IOS_SIMULATOR_URL = 'http://localhost:8080/api';

export const API_BASE_URL = Platform.OS === 'android' ? ANDROID_EMULATOR_URL : IOS_SIMULATOR_URL;

export const CURRENCY_SYMBOL = '₹';

export const PAYMENT_METHODS = [
  { label: 'Cash', value: 'CASH' },
  { label: 'Card', value: 'CARD' },
  { label: 'UPI', value: 'UPI' },
  { label: 'Net Banking', value: 'NET_BANKING' },
  { label: 'Other', value: 'OTHER' },
];

export const TRANSACTION_TYPES = [
  { label: 'Expense', value: 'EXPENSE' },
  { label: 'Income', value: 'INCOME' },
];
