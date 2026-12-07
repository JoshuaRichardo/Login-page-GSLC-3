import React from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';

export default function FormField({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View className="flex-col gap-1.5">
      <Text className="text-[11px] font-bold text-slate-700 ml-1">{label}</Text>
      <TextInput
        className="h-14 rounded-2xl border border-slate-200 bg-white px-4 text-[14px] text-slate-900 font-bold"
        placeholderTextColor="#cbd5e1"
        {...props}
      />
    </View>
  );
}
