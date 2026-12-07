import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import PrimaryButton from '../components/PrimaryButton';
import { useActiveSession } from '../context/SessionContext';
import { errorMessage } from '../domain/errors';
import { parseWholeNumber } from '../domain/input';
import { describeStock, formatDate, formatRupiah, getStatus } from '../domain/stock';
import { useItems } from '../hooks/useItems';
import { adjustQuantity, deleteItem } from '../services/items';

type DetailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Detail'>;
type DetailScreenRouteProp = RouteProp<RootStackParamList, 'Detail'>;

interface Props {
  navigation: DetailScreenNavigationProp;
  route: DetailScreenRouteProp;
}

export default function DetailScreen({ navigation, route }: Props) {
  const { id } = route.params;

  const session = useActiveSession();
  const { items, loading, error: loadError } = useItems();
  const item = items.find((data) => data.id === id);
  const [amount, setAmount] = useState('1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!session) return null;

  if (!item) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 items-center justify-center px-8">
        <Text className="text-slate-500 font-bold mb-4">
          {loading ? 'Memuat...' : loadError ?? 'Barang sudah dihapus.'}
        </Text>
        <PrimaryButton title="Kembali" variant="secondary" onPress={() => navigation.goBack()} />
      </SafeAreaView>
    );
  }

  const status = getStatus(item.quantity, item.minStock);
  const isAman = status === 'AMAN';
  const isMenipis = status === 'MENIPIS';

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const change = (sign: 1 | -1) => {
    const value = parseWholeNumber(amount);
    if (!value) return setError('Isi jumlah dengan angka bulat lebih dari 0.');
    run(() => adjustQuantity(session.storeId, session.user.uid, item.id, sign * value));
  };

  const confirmDelete = () => {
    Alert.alert('Hapus barang', `Hapus ${item.name}? Tidak bisa dibatalkan.`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () =>
          run(async () => {
            await deleteItem(session.storeId, item.id);
            navigation.goBack();
          }),
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      <View className="flex-row items-center justify-between p-4 bg-white border-b border-slate-200">
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          className="w-10 h-10 items-center justify-center rounded-full"
        >
          <MaterialIcons name="arrow-back" size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-slate-900">Detail Barang</Text>
        <View className="w-10 h-10" />
      </View>

      <ScrollView className="flex-1 px-4 pt-6" showsVerticalScrollIndicator={false}>
        <View className="items-center bg-white p-6 rounded-2xl border border-slate-200 mb-5">
          <View className={`w-24 h-24 rounded-full items-center justify-center mb-4 border ${isAman ? 'bg-slate-50 border-slate-200' : isMenipis ? 'bg-amber-50 border-amber-200' : 'bg-rose-50 border-rose-200'}`}>
            <MaterialIcons 
              name={item.icon as keyof typeof MaterialIcons.glyphMap} 
              size={48} 
              color={isAman ? "#64748b" : isMenipis ? "#d97706" : "#e11d48"} 
            />
          </View>
          
          <Text className="text-2xl font-bold text-slate-900 text-center">{item.name}</Text>
          <Text className="text-slate-500 mt-1 font-bold text-xs">SKU: {item.sku}</Text>
          
          <View className={`mt-4 px-4 py-1 rounded-full border ${isAman ? 'bg-emerald-100 border-emerald-200' : isMenipis ? 'bg-amber-100 border-amber-200' : 'bg-rose-100 border-rose-200'}`}>
            <Text className={`font-bold text-xs ${isAman ? 'text-emerald-700' : isMenipis ? 'text-amber-700' : 'text-rose-700'}`}>
              STATUS: {status}
            </Text>
          </View>
        </View>

        <View className="bg-white rounded-2xl p-5 border border-slate-200 mb-8">
          <Text className="font-bold text-slate-900 mb-4 text-base">Informasi Stok</Text>
          
          <View className="flex-row justify-between py-3 border-b border-slate-100">
            <Text className="text-slate-500 text-sm">Harga Jual</Text>
            <Text className="text-slate-900 font-bold text-sm">{formatRupiah(item.price)}</Text>
          </View>
          
          <View className="flex-row justify-between py-3 border-b border-slate-100">
            <Text className="text-slate-500 text-sm">Sisa Gudang</Text>
            <Text className={`font-bold text-sm ${isAman ? 'text-emerald-600' : isMenipis ? 'text-amber-600' : 'text-rose-600'}`}>
              {describeStock(item.quantity, item.unit)}
            </Text>
          </View>
          
          <View className="flex-row justify-between py-3">
            <Text className="text-slate-500 text-sm">Update Terakhir</Text>
            <Text className="text-slate-900 font-bold text-sm">{formatDate(item.updatedAt)}</Text>
          </View>
        </View>
        {session.role === 'owner' && (
          <View className="gap-3 mb-8">
            <PrimaryButton title="Ubah data barang" variant="secondary" onPress={() => navigation.navigate('ItemForm', { id: item.id })} />
            <PrimaryButton title="Hapus barang" variant="danger" disabled={busy} onPress={confirmDelete} />
          </View>
        )}
      </ScrollView>

      <View className="p-4 bg-white border-t border-slate-200 gap-3">
        {error && <Text className="text-rose-600 text-sm font-bold">{error}</Text>}
        <View className="flex-row items-center gap-3">
          <Text className="text-slate-500 text-sm font-bold">Jumlah</Text>
          <TextInput
            className="flex-1 h-12 rounded-xl border border-slate-200 px-4 text-slate-900 font-bold"
            value={amount}
            onChangeText={setAmount}
            keyboardType="number-pad"
          />
        </View>
        <PrimaryButton title="Restock Barang Ini" loading={busy} onPress={() => change(1)} />
        <PrimaryButton title="Kurangi Stok" variant="secondary" disabled={busy} onPress={() => change(-1)} />
      </View>
    </SafeAreaView>
  );
}