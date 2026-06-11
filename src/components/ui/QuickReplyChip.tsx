import { Pressable, Text } from 'react-native';

interface QuickReplyChipProps {
  label: string;
  onPress: () => void;
}

export default function QuickReplyChip({ label, onPress }: QuickReplyChipProps) {
  return (
    <Pressable
      onPress={onPress}
      className="px-4 py-2 rounded-full border border-primary bg-sage-tint mr-2 active:opacity-70"
    >
      <Text className="font-label-bold text-primary">{label}</Text>
    </Pressable>
  );
}
