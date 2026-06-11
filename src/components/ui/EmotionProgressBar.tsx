import { View, Text } from 'react-native';

interface EmotionProgressBarProps {
  label: string;
  percentage: number;
  colorClass: string; // e.g. 'bg-energy-blue'
}

export default function EmotionProgressBar({ label, percentage, colorClass }: EmotionProgressBarProps) {
  return (
    <View className="w-full mb-4">
      <View className="flex-row justify-between mb-1">
        <Text className="font-body-md text-on-surface-variant">{label}</Text>
        <Text className="font-label-bold text-on-surface">{percentage}%</Text>
      </View>
      <View className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden">
        <View 
          className={`h-full rounded-full ${colorClass}`} 
          style={{ width: `${Math.min(Math.max(percentage, 0), 100)}%` }} 
        />
      </View>
    </View>
  );
}
