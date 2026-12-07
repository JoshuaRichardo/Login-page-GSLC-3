import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';
import { useActiveSession } from '../context/SessionContext';
import { errorMessage } from '../domain/errors';
import { parseWholeNumber } from '../domain/input';
import { useItems } from '../hooks/useItems';
import { saveItem } from '../services/items';

export default function ItemFormScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'ItemForm'>) {
  const id = route.params?.id;
  const session = useActiveSession();
  const { items, loading, error: loadError } = useItems();
  const existing = items.find((item) => item.id === id);

  const [form, setForm] = useState({ name: '', sku: '', unit: '', price: '', quantity: '0', minStock: '10' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const filled = useRef(false);

  // Isi form sekali saja, supaya perubahan dari HP lain tidak menimpa ketikan.
  useEffect(() => {
    if (!existing || filled.current) return;
    filled.current = true;
    setForm({
      name: existing.name, sku: existing.sku, unit: existing.unit,
      price: String(existing.price), quantity: String(existing.quantity), minStock: String(existing.minStock),
    });
  }, [existing]);

  if (!session) return null;

  if (id && !loading && !loadError && !existing) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 items-center justify-center px-8">
        <Text className="text-slate-500 font-bold mb-4">Barang sudah dihapus.</Text>
        <PrimaryButton title="Kembali" variant="secondary" onPress={() => navigation.popToTop()} />
      </SafeAreaView>
    );
  }
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    const price = parseWholeNumber(form.price);
    const minStock = parseWholeNumber(form.minStock);
    const quantity = id ? existing?.quantity ?? 0 : parseWholeNumber(form.quantity);
    if (!form.name.trim() || !form.unit.trim()) return setError('Nama dan satuan wajib diisi.');
    if (price === null || minStock === null || quantity === null) {
      return setError('Harga, jumlah, dan batas menipis harus angka bulat, minimal 0.');
    }
    setSaving(true);
    setError(null);
    try {
      await saveItem(
        session.storeId,
        session.user.uid,
        {
          name: form.name.trim(), sku: form.sku.trim(), unit: form.unit.trim(),
          icon: existing?.icon ?? 'inventory-2', price, minStock, quantity,
        },
        id,
      );
      navigation.goBack();
    } catch (e) {
      setError(errorMessage(e));
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top', 'bottom']}>
      <View className="flex-row items-center p-4 bg-white border-b border-slate-200">
        <TouchableOpacity onPress={() => navigation.goBack()} className="w-10 h-10 items-center justify-center">
          <MaterialIcons name="arrow-back" size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-slate-900 ml-2">{id ? 'Ubah Barang' : 'Tambah Barang'}</Text>
      </View>
      <ScrollView className="flex-1 px-4 pt-4" keyboardShouldPersistTaps="handled">
        <View className="gap-4 mb-10">
          <FormField label="Nama barang" value={form.name} onChangeText={set('name')} />
          <FormField label="SKU" value={form.sku} onChangeText={set('sku')} autoCapitalize="characters" />
          <FormField label="Satuan (Karung, Dus, Pouch)" value={form.unit} onChangeText={set('unit')} />
          <FormField label="Harga jual (Rp)" value={form.price} onChangeText={set('price')} keyboardType="number-pad" />
          {!id && <FormField label="Jumlah stok awal" value={form.quantity} onChangeText={set('quantity')} keyboardType="number-pad" />}
          <FormField label="Batas menipis" value={form.minStock} onChangeText={set('minStock')} keyboardType="number-pad" />
          {(error ?? loadError) && <Text className="text-rose-600 text-sm font-bold">{error ?? loadError}</Text>}
          <PrimaryButton title="Simpan" onPress={handleSave} loading={saving} disabled={Boolean(id) && (loading || !existing)} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
