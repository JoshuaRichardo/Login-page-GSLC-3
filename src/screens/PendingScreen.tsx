import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';
import { useSession, useSetup } from '../context/SessionContext';
import { logout } from '../services/auth';
import { createStore, joinStore } from '../services/store';

export default function PendingScreen() {
  const session = useSession();
  const { notice, runSetup } = useSetup();
  const [name, setName] = useState(session.state === 'noStore' ? session.name : '');
  const [code, setCode] = useState('');
  const [storeName, setStoreName] = useState('');

  if (session.state !== 'pending' && session.state !== 'noStore') return null;
  const { user } = session;
  // Pesan galat disimpan di notice, jadi penolakan promise cukup diabaikan.
  const submit = (task: () => Promise<void>) => runSetup(task).catch(() => {});

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView className="flex-1 px-5 pt-10" keyboardShouldPersistTaps="handled">
        {session.state === 'pending' ? (
          <View className="mb-8">
            <Text className="text-2xl font-extrabold text-slate-900 mb-2">Menunggu persetujuan</Text>
            <Text className="text-slate-500 text-sm leading-relaxed">
              Minta pemilik toko membuka Pengaturan, lalu Anggota, dan menyetujui {user.email}.
              Layar ini berganti otomatis.
            </Text>
          </View>
        ) : (
          <View className="gap-4 mb-8">
            <Text className="text-2xl font-extrabold text-slate-900">Kamu belum punya toko</Text>
            <Text className="text-slate-500 text-sm">
              Gabung dengan kode dari pemilik, atau buat toko baru.
            </Text>
            {notice && <Text className="text-rose-600 text-sm font-bold">{notice}</Text>}
            <FormField label="Nama kamu" value={name} onChangeText={setName} />
            <FormField label="Kode toko" value={code} onChangeText={setCode} autoCapitalize="characters" />
            <PrimaryButton
              title="Gabung toko"
              disabled={!name.trim() || !code.trim()}
              onPress={() => submit(() => joinStore(user, name, code))}
            />
            <FormField label="Nama toko baru" value={storeName} onChangeText={setStoreName} />
            <PrimaryButton
              title="Buat toko baru"
              variant="secondary"
              disabled={!name.trim() || !storeName.trim()}
              onPress={() => submit(() => createStore(user, name, storeName))}
            />
          </View>
        )}
        <PrimaryButton title="Keluar" variant="danger" onPress={() => logout()} />
      </ScrollView>
    </SafeAreaView>
  );
}
