import React, { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import PrimaryButton from '../components/PrimaryButton';
import { useActiveSession } from '../context/SessionContext';
import { errorMessage } from '../domain/errors';
import { approveMember, Member, removeMember, watchMembers } from '../services/store';

export default function MembersScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Members'>) {
  const session = useActiveSession();
  const [members, setMembers] = useState<Member[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const storeId = session?.role === 'owner' ? session.storeId : null;

  useEffect(() => {
    if (!storeId) return;
    return watchMembers(storeId, setMembers, (e) => setError(errorMessage(e)));
  }, [storeId]);

  if (!storeId) return null;

  const run = async (uid: string, action: () => Promise<void>) => {
    setBusy(uid);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };
  const cashiers = members.filter((m) => m.role === 'cashier');

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top', 'bottom']}>
      <View className="flex-row items-center p-4 bg-white border-b border-slate-200">
        <TouchableOpacity onPress={() => navigation.goBack()} className="w-10 h-10 items-center justify-center">
          <MaterialIcons name="arrow-back" size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-slate-900 ml-2">Anggota Toko</Text>
      </View>
      <ScrollView className="flex-1 px-4 pt-4">
        {error && <Text className="text-rose-600 text-sm font-bold mb-3">{error}</Text>}
        {cashiers.length === 0 && (
          <Text className="text-slate-400 text-sm text-center mt-8">Belum ada kasir. Bagikan kode toko dari Pengaturan.</Text>
        )}
        {cashiers.map((m) => (
          <View key={m.uid} className="bg-white rounded-2xl p-4 border border-slate-200 mb-3 gap-3">
            <View>
              <Text className="text-slate-900 font-bold">{m.name}</Text>
              <Text className="text-slate-500 text-xs">{m.email}</Text>
              <Text className={`text-xs font-bold mt-1 ${m.status === 'active' ? 'text-emerald-600' : 'text-amber-600'}`}>
                {m.status === 'active' ? 'Aktif' : 'Menunggu persetujuan'}
              </Text>
            </View>
            {m.status === 'pending' && (
              <PrimaryButton title="Setujui" loading={busy === m.uid} onPress={() => run(m.uid, () => approveMember(storeId, m.uid))} />
            )}
            <PrimaryButton
              title={m.status === 'pending' ? 'Tolak' : 'Keluarkan'}
              variant="danger"
              disabled={busy === m.uid}
              onPress={() => run(m.uid, () => removeMember(storeId, m.uid))}
            />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
