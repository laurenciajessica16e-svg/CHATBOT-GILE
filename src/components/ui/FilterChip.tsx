import { Pressable, Text } from 'react-native';

interface FilterChipProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
}

export default function FilterChip({ label, isActive, onPress }: FilterChipProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`
        px-4 py-2 rounded-full border mr-2 items-center justify-center
        ${isActive 
          ? 'bg-primary border-primary' 
          : 'bg-transparent border-outline-variant'
        }
      `}
    >
      <Text 
        className={`font-label-bold 
          ${isActive ? 'text-on-primary' : 'text-on-surface-variant'}
        `}
      >
        {label}
      </Text>
    </Pressable>
  );
}
