import { View, Text } from 'react-native';

interface ChatBubbleProps {
  text: string;
  time: string;
  isUser: boolean;
}

export default function ChatBubble({ text, time, isUser }: ChatBubbleProps) {
  return (
    <View className={`w-full flex-row ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <View 
        className={`max-w-[80%] p-4 ${isUser ? 'bg-primary' : 'bg-surface-white'}`}
        style={{
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          borderBottomLeftRadius: isUser ? 22 : 5,
          borderBottomRightRadius: isUser ? 5 : 22,
        }}
      >
        <Text className={`font-body-md ${isUser ? 'text-on-primary' : 'text-on-surface'}`}>
          {text}
        </Text>
        <Text className={`font-micro-label mt-2 text-right ${isUser ? 'text-inverse-primary' : 'text-outline'}`}>
          {time}
        </Text>
      </View>
    </View>
  );
}
