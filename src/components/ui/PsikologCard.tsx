import { View, Text, Pressable, Image, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { shadows } from '../../constants/shadows';

interface PsikologCardProps {
  name: string;
  title: string;
  specialty: string;
  rating: number;
  reviews: number;
  isAvailableNow: boolean;
  price: string;
  isRecommended?: boolean;
  matchScore?: number | null;
  onBook: () => void;
  onViewProfile: () => void;
}

export default function PsikologCard({
  name,
  title,
  specialty,
  rating,
  reviews,
  isAvailableNow,
  price,
  isRecommended,
  matchScore,
  onBook,
  onViewProfile,
}: PsikologCardProps) {
  return (
    <View 
      className={`bg-surface-white p-4 rounded-[24px] mb-4 mx-4 border ${isRecommended ? 'border-primary/40' : 'border-outline-variant/20'}`}
      style={shadows.shadowCard}
    >
      {isRecommended && (
        <View className="flex-row items-center mb-3 gap-2">
          <View className="flex-row items-center bg-primary/10 self-start px-3 py-1.5 rounded-full">
            <MaterialCommunityIcons name="check-decagram" size={14} color="#00685c" />
            <Text className="font-micro-label text-primary ml-1.5 uppercase tracking-wider">Direkomendasikan</Text>
          </View>
          {matchScore != null && matchScore > 0 && (
            <View className="bg-primary/15 px-2.5 py-1 rounded-full">
              <Text className="font-micro-label text-primary tracking-wider">{matchScore}% Cocok</Text>
            </View>
          )}
        </View>
      )}
      <View className="flex-row mb-4">
        {/* Avatar Placeholder */}
        <View className="w-16 h-16 rounded-full bg-surface-container-high mr-4 items-center justify-center overflow-hidden">
          <MaterialCommunityIcons name="account" size={32} color="#6e7976" />
        </View>
        
        <View className="flex-1">
          <Text className="font-headline-md text-on-surface">{name}</Text>
          <Text className="font-body-md text-on-surface-variant mb-1">{title}</Text>
          
          <View className="flex-row items-center flex-wrap gap-2">
            <View className="bg-social-purple/10 px-2 py-1 rounded-full">
              <Text className="text-social-purple font-micro-label">{specialty}</Text>
            </View>
            <View className="flex-row items-center">
              <MaterialCommunityIcons name="star" size={14} color="#F6AD55" />
              <Text className="font-label-bold text-on-surface ml-1">{rating} <Text className="font-body-md text-outline">({reviews})</Text></Text>
            </View>
          </View>
        </View>
      </View>

      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center">
          <View className={`w-2 h-2 rounded-full mr-2 ${isAvailableNow ? 'bg-green-500' : 'bg-outline'}`} />
          <Text className="font-body-md text-on-surface-variant">
            {isAvailableNow ? 'Tersedia Sekarang' : 'Jadwal Tersedia'}
          </Text>
        </View>
        <Text className="font-label-bold text-primary">{price}</Text>
      </View>

      <View className="flex-row gap-3">
        <Pressable 
          className="flex-1 border border-outline-variant rounded-full py-2 items-center justify-center mr-2 active:opacity-70"
          onPress={() => Alert.alert('Profil', `Lihat profil lengkap ${name}`)}
        >
          <Text className="font-label-bold text-primary">Lihat Profil</Text>
        </Pressable>
        
        <Pressable 
          className="flex-1 bg-primary rounded-full py-2 items-center justify-center active:opacity-80"
          onPress={() => Alert.alert('Jadwal', `Buat jadwal dengan ${name}`)}
        >
          <Text className="font-label-bold text-on-primary">Buat Jadwal</Text>
        </Pressable>
      </View>
    </View>
  );
}
