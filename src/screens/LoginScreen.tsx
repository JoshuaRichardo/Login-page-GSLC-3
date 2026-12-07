import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StatusBar, 
  ScrollView, KeyboardAvoidingView, Platform, 
  TouchableWithoutFeedback, Keyboard, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { login, resetPassword } from '../services/auth';
import { errorMessage } from '../domain/errors';

type LoginScreenNavigationProp = NativeStackNavigationProp<{
  Login: undefined;
  Register: undefined;
}, 'Login'>;

interface Props {
  navigation: LoginScreenNavigationProp;
}

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [focusedInput, setFocusedInput] = useState<'email' | 'password' | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const canSubmit = email.trim().length > 0 && password.length > 0 && !isLoading;

  const handleLogin = async () => {
    if (!canSubmit) return;
    Keyboard.dismiss();
    setIsLoading(true);
    setMessage(null);
    try {
      await login(email, password);
      // Navigasi berpindah otomatis mengikuti status sesi.
    } catch (e) {
      setMessage({ text: errorMessage(e), ok: false });
      setIsLoading(false);
    }
  };

  const handleReset = async () => {
    if (!email.trim()) {
      setMessage({ text: 'Isi email dulu, lalu tekan Lupa password.', ok: false });
      return;
    }
    try {
      await resetPassword(email);
      setMessage({ text: 'Jika email terdaftar, tautan reset sudah dikirim.', ok: true });
    } catch (e) {
      setMessage({ text: errorMessage(e), ok: false });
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
          <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
            
            <View className="w-full bg-slate-900 rounded-2xl p-5 shadow-lg mt-6 mb-5 relative overflow-hidden border border-slate-800">
              <View className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-emerald-500/20 blur-2xl" />
              <View className="absolute -left-10 bottom-0 w-32 h-32 rounded-full bg-emerald-400/10 blur-xl" />
              
              <View className="relative z-10 flex-col gap-4">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-3">
                    <View className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shadow-md">
                      <MaterialIcons name="inventory-2" size={26} color="white" />
                    </View>
                    <View>
                      <Text className="font-extrabold text-xl text-white tracking-tight">Kas & Stok</Text>
                      <Text className="text-[9px] font-extrabold uppercase text-emerald-400 tracking-widest mt-0.5">Warung OS • UMKM</Text>
                    </View>
                  </View>
                  <View className="flex-row items-center gap-1.5 bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700">
                    <View className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <Text className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">Online</Text>
                  </View>
                </View>

                <View className="flex-col">
                  <Text className="text-slate-200 text-[13px] font-semibold tracking-wide">Sistem Pembukuan & Kelola Stok.</Text>
                  <Text className="text-slate-400 text-[11px] mt-1 leading-relaxed">Cepat, akurat, dan dirancang untuk layar sentuh kasir harian.</Text>
                </View>

              </View>
            </View>

            <View className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200 mb-5">
              <View className="flex-row items-center justify-between mb-5">
                <Text className="text-xl font-extrabold text-slate-900 tracking-tight">Masuk ke Kasir</Text>
                <View className="bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
                  <Text className="text-slate-500 text-[9px] font-extrabold tracking-wider">VERSI 2.4.1</Text>
                </View>
              </View>

              <View className="flex-col gap-4">
                <View className="flex-col gap-1.5">
                  <View className="flex-row justify-between items-center">
                    <Text className="text-[11px] font-bold text-slate-700">Email</Text>
                    <Text className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Wajib</Text>
                  </View>
                  <View className={`relative flex-row items-center rounded-xl h-14 border transition-colors ${focusedInput === 'email' ? 'border-emerald-500 bg-white shadow-sm' : 'border-slate-200 bg-slate-50'}`}>
                    <View className="absolute left-3.5">
                      <MaterialIcons name="email" size={22} color={focusedInput === 'email' ? '#059669' : '#94a3b8'} />
                    </View>
                    <TextInput 
                      className="flex-1 h-full bg-transparent pl-12 pr-4 text-[13px] text-slate-900 font-bold"
                      value={email}
                      onChangeText={setEmail}
                      onFocus={() => setFocusedInput('email')}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      onBlur={() => setFocusedInput(null)}
                      placeholder="nama@email.com"
                      placeholderTextColor="#94a3b8"
                    />
                  </View>
                </View>

                <View className="flex-col gap-1.5">
                  <View className="flex-row justify-between items-center">
                    <Text className="text-[11px] font-bold text-slate-700">Password</Text>
                  </View>
                  <View className={`relative flex-row items-center rounded-xl h-14 border transition-colors ${focusedInput === 'password' ? 'border-emerald-500 bg-white shadow-sm' : 'border-slate-200 bg-slate-50'}`}>
                    <View className="absolute left-3.5">
                      <MaterialIcons name="lock" size={22} color={focusedInput === 'password' ? '#059669' : '#94a3b8'} />
                    </View>
                    <TextInput 
                      className="flex-1 h-full bg-transparent pl-12 pr-12 text-[13px] font-bold text-slate-900"
                      secureTextEntry={!showPassword}
                      value={password}
                      onChangeText={setPassword}
                      onFocus={() => setFocusedInput('password')}
                      onBlur={() => setFocusedInput(null)}
                      placeholder="Minimal 6 karakter"
                      autoCapitalize="none"
                      onSubmitEditing={handleLogin}
                      placeholderTextColor="#94a3b8"
                    />
                    <TouchableOpacity 
                      className="absolute right-2 w-10 h-10 items-center justify-center active:opacity-60"
                      onPress={() => setShowPassword(!showPassword)}
                    >
                      <MaterialIcons name={showPassword ? "visibility" : "visibility-off"} size={20} color="#94a3b8" />
                    </TouchableOpacity>
                  </View>
                </View>

                <View className="flex-row justify-end items-center mt-1 px-1">
                  <TouchableOpacity className="active:opacity-70" onPress={handleReset}>
                    <Text className="text-[11px] font-extrabold text-emerald-600">Lupa password?</Text>
                  </TouchableOpacity>
                </View>

                {message && (
                  <Text className={`text-[12px] font-bold ${message.ok ? 'text-emerald-700' : 'text-rose-600'}`}>
                    {message.text}
                  </Text>
                )}

                <TouchableOpacity 
                  onPress={handleLogin}
                  disabled={isLoading}
                  className={`w-full h-14 rounded-xl flex-row items-center justify-center gap-2 shadow-sm mt-3 ${isLoading ? 'bg-emerald-700' : 'bg-emerald-600 active:bg-emerald-700'}`}
                >
                  {isLoading ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <>
                      <Text className="text-white font-extrabold text-[15px] tracking-wide">Masuk ke Toko</Text>
                      <MaterialIcons name="arrow-forward" size={20} color="white" />
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity 
                  onPress={() => navigation.navigate('Register')}
                  className="w-full h-12 rounded-xl bg-emerald-50 flex-row items-center justify-center gap-2 border border-emerald-200 active:bg-emerald-100 mt-1"
                >
                  <MaterialIcons name="app-registration" size={18} color="#059669" />
                  <Text className="text-emerald-700 font-bold text-[12px] tracking-wide">Belum punya akun? Daftar UMKM Baru</Text>
                </TouchableOpacity>

              </View>

            </View>

          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}