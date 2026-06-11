import { useState } from 'react';
import { ScrollView, Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

const MOODS = [
  { id: '1', emoji: '😫', label: 'Buruk', score: 1 },
  { id: '2', emoji: '😔', label: 'Kurang', score: 2 },
  { id: '3', emoji: '😐', label: 'Biasa', score: 3 },
  { id: '4', emoji: '🙂', label: 'Baik', score: 4 },
  { id: '5', emoji: '😊', label: 'Luar Biasa', score: 5 },
];

interface MoodSelectorProps {
  onSelectMood?: (score: number, emoji: string) => void;
}

export default function MoodSelector({ onSelectMood }: MoodSelectorProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <View className="w-full">
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
        snapToInterval={76} // 64px width + 12px gap
        decelerationRate="fast"
      >
        {MOODS.map((mood) => {
          const isSelected = selectedId === mood.id;
          
          return (
            <Pressable
              key={mood.id}
              onPress={() => {
                setSelectedId(mood.id);
                if (onSelectMood) onSelectMood(mood.score, mood.emoji);
              }}
              className={`
                items-center justify-center w-[72px] py-3 rounded-[24px] border
                ${isSelected 
                  ? 'bg-primary-container border-primary shadow-sm' 
                  : 'bg-surface-white border-outline-variant/30'
                }
              `}
            >
              <Text className="text-[32px] mb-1">{mood.emoji}</Text>
              <Text 
                className={`font-label-bold text-center leading-tight
                  ${isSelected ? 'text-on-primary-container' : 'text-on-surface-variant'}
                `}
              >
                {mood.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
