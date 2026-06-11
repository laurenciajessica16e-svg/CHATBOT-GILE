import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../../constants/colors';

interface MoodRingProps {
  size?: number;
  strokeWidth?: number;
  progress?: number; // 0 to 1
  type?: 'mood' | 'anxiety' | 'energy' | 'social';
}

export default function MoodRing({ 
  size = 80, 
  strokeWidth = 8, 
  progress = 0.75, 
  type = 'mood' 
}: MoodRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - progress * circumference;

  let strokeColor = colors.primary;
  switch (type) {
    case 'anxiety': strokeColor = colors['anxiety-red']; break;
    case 'energy': strokeColor = colors['energy-blue']; break;
    case 'social': strokeColor = colors['social-purple']; break;
  }

  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      <Svg width={size} height={size}>
        {/* Background Circle */}
        <Circle
          stroke={colors['surface-container-high']}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        {/* Progress Circle */}
        <Circle
          stroke={strokeColor}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          originX={size / 2}
          originY={size / 2}
        />
      </Svg>
    </View>
  );
}
