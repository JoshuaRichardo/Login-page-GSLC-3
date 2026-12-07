import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PrimaryButton from '../components/PrimaryButton';
import { logout } from '../services/auth';

export function LoadingScreen({ error }: { error?: string }) {
  return (
    <SafeAreaView className="flex-1 bg-slate-50 items-center justify-center px-8">
      {!error && <ActivityIndicator size="large" color="#059669" />}
      <Text className="text-slate-500 text-sm text-center mt-4 mb-6">
        {error ?? 'Memuat... Jika lama, periksa koneksi internet.'}
      </Text>
      <View className="w-40">
        <PrimaryButton title="Keluar" variant="secondary" onPress={() => logout()} />
      </View>
    </SafeAreaView>
  );
}

export function SetupScreen() {
  return (
    <SafeAreaView className="flex-1 bg-slate-50 justify-center px-8">
      <Text className="text-2xl font-extrabold text-slate-900 mb-3">Firebase belum disiapkan</Text>
      <Text className="text-slate-500 text-sm leading-relaxed">
        Salin .env.example menjadi .env.local, isi konfigurasi dari Firebase Console, lalu jalankan
        ulang dengan "npx expo start -c". Langkah lengkap ada di docs/PENYIAPAN-FIREBASE.md.
      </Text>
    </SafeAreaView>
  );
}
