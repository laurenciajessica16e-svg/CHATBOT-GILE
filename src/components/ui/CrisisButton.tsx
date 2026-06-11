import { useEffect } from 'react';
import { Pressable, Text } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming, 
  withSequence
} from 'react-native-reanimated';
import { shadows } from '../../constants/shadows';

interface CrisisButtonProps {
  onPress: () => void;
}

export default function CrisisButton({ onPress }: CrisisButtonProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 750 }),
        withTiming(1, { duration: 750 })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable 
        onPress={onPress}
        className="bg-crisis-crimson px-4 py-2 rounded-full justify-center items-center active:opacity-80"
        style={shadows.shadowCrisis}
      >
        <Text className="font-label-bold text-white tracking-widest">SOS</Text>
      </Pressable>
    </Animated.View>
  );
}
