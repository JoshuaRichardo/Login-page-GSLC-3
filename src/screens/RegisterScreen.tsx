import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import FormField from '../components/FormField';
import { useSetup } from '../context/SessionContext';
import { register } from '../services/auth';
import { createStore, joinStore } from '../services/store';
import { errorMessage } from '../domain/errors';
import { confirmPasswordError } from '../domain/input';

type RootStackParamList = {
  Login: undefined;
  Register: undefined;
};

type RegisterScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Register'>;

interface Props {
  navigation: RegisterScreenNavigationProp;
}

export default function RegisterScreen({ navigation }: Props) {
  const { runSetup } = useSetup();
  const [role, setRole] = useState<'owner' | 'cashier'>('owner');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [storeName, setStoreName] = useState('');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirmError = confirmPasswordError(password, confirmPassword);

  const isFormValid =
    name.trim().length > 0 &&
    email.trim().length > 0 &&
    password.length >= 6 &&
    confirmPassword === password &&
    (role === 'owner' ? storeName.trim().length > 0 : code.trim().length > 0);

  const handleRegister = async () => {
    if (!isFormValid || isLoading) return;
    Keyboard.dismiss();
    setIsLoading(true);
    setError(null);
    try {
      // Bila toko gagal disimpan setelah akun jadi, layar "belum punya toko" menampilkan pesannya.
      await runSetup(async () => {
        const user = await register(name, email, password);
        if (role === 'owner') await createStore(user, name, storeName);
        else await joinStore(user, name, code);
      });
    } catch (e) {
      setError(errorMessage(e));
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView className="flex-1 px-5 pt-4" showsVerticalScrollIndicator={false}>
            
            <View className="flex-row items-center justify-between mb-8">
              <TouchableOpacity
                className="w-10 h-10 rounded-full bg-white items-center justify-center border border-slate-200 shadow-sm active:bg-slate-100"
                onPress={() => navigation.goBack()}
              >
                <MaterialIcons name="arrow-back" size={20} color="#0f172a" />
              </TouchableOpacity>
              <TouchableOpacity
                className="bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100"
                onPress={() => navigation.navigate('Login')}
              >
                <Text className="text-emerald-700 font-extrabold text-[11px] tracking-wide">Masuk ke Kasir</Text>
              </TouchableOpacity>
            </View>

            <View className="mb-8">
              <View className="w-16 h-16 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-md mb-4 -rotate-3">
                <MaterialIcons name="storefront" size={36} color="white" />
              </View>
              <Text className="font-extrabold text-3xl text-slate-900 tracking-tight mb-2">Buat Akun</Text>
              <Text className="text-slate-500 text-[13px] leading-relaxed pr-5">
                Pemilik membuat toko baru. Kasir bergabung dengan kode dari pemilik.
              </Text>
            </View>

            <View className="flex-col gap-5">
              <View className="flex-row bg-slate-100 rounded-xl p-1">
                {(['owner', 'cashier'] as const).map((option) => (
                  <TouchableOpacity
                    key={option}
                    onPress={() => setRole(option)}
                    className={`flex-1 h-10 rounded-lg items-center justify-center ${role === option ? 'bg-white' : ''}`}
                  >
                    <Text className={`text-xs font-extrabold ${role === option ? 'text-slate-900' : 'text-slate-400'}`}>
                      {option === 'owner' ? 'Pemilik' : 'Kasir'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <FormField label="Nama kamu" value={name} onChangeText={setName} placeholder="Contoh: Bu Haryanto" />
              {role === 'owner' ? (
                <FormField label="Nama Toko / Warung" value={storeName} onChangeText={setStoreName} placeholder="Contoh: Warung Makmur" />
              ) : (
                <FormField label="Kode toko" value={code} onChangeText={setCode} autoCapitalize="characters" placeholder="Minta ke pemilik toko" />
              )}
              <FormField
                label="Email" value={email} onChangeText={setEmail} placeholder="nama@email.com"
                keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
              />
              <FormField
                label="Password (minimal 6 karakter)" value={password} onChangeText={setPassword}
                secureTextEntry autoCapitalize="none" placeholder="••••••"
              />
              <FormField
                label="Konfirmasi Password" value={confirmPassword} onChangeText={setConfirmPassword}
                secureTextEntry autoCapitalize="none" placeholder="Ketik ulang password"
              />
              {confirmError && <Text className="text-rose-600 text-[12px] font-bold">{confirmError}</Text>}
              {error && <Text className="text-rose-600 text-[12px] font-bold">{error}</Text>}
            </View>

            <View className="mt-8 mb-10">
              <TouchableOpacity
                onPress={handleRegister}
                disabled={isLoading || !isFormValid}
                className={`w-full h-14 rounded-2xl flex-row items-center justify-center gap-2 transition-colors ${isLoading || !isFormValid ? 'bg-slate-200' : 'bg-emerald-600'}`}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <>
                    <Text className={`font-extrabold text-[15px] tracking-wide ${isLoading || !isFormValid ? 'text-slate-400' : 'text-white'}`}>
                      Daftar Sekarang
                    </Text>
                    <MaterialIcons name="check-circle" size={20} color={isLoading || !isFormValid ? '#94a3b8' : 'white'} />
                  </>
                )}
              </TouchableOpacity>
              
              <Text className="text-[11px] text-slate-400 text-center mt-5 px-6 leading-relaxed">
                Dengan mendaftar, kamu menyetujui <Text className="font-bold text-slate-600">Syarat & Ketentuan</Text> aplikasi ini.
              </Text>
            </View>

          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}