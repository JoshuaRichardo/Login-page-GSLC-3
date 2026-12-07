import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';

interface Props {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
}

const STYLES = {
  primary: ['bg-emerald-600 active:bg-emerald-700', 'text-white'],
  secondary: ['bg-emerald-50 border border-emerald-200', 'text-emerald-700'],
  danger: ['bg-rose-50 border border-rose-200', 'text-rose-600'],
} as const;

export default function PrimaryButton({ title, onPress, loading, disabled, variant = 'primary' }: Props) {
  const off = loading || disabled;
  const [box, text] = off ? ['bg-slate-200', 'text-slate-400'] : STYLES[variant];
  return (
    <TouchableOpacity onPress={onPress} disabled={off} className={`w-full h-14 rounded-xl items-center justify-center ${box}`}>
      {loading ? <ActivityIndicator color="#64748b" /> : <Text className={`font-extrabold text-[15px] ${text}`}>{title}</Text>}
    </TouchableOpacity>
  );
}
