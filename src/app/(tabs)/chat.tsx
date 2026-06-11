import { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  Pressable, 
  FlatList, 
  KeyboardAvoidingView, 
  Platform,
  Alert,
  ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAppStore } from '../../stores/useAppStore';
import { sendToGemini } from '../../services/geminiService';
import { strings } from '../../constants/strings';
import { shadows } from '../../constants/shadows';

// Shared Components
import ChatBubble from '../../components/ui/ChatBubble';
import CrisisButton from '../../components/ui/CrisisButton';
import StatusDot from '../../components/ui/StatusDot';
import TypingIndicator from '../../components/ui/TypingIndicator';
import QuickReplyChip from '../../components/ui/QuickReplyChip';

export default function ChatScreen() {
  const { chatHistory, addMessage, addMoodLog, clearChat, clearMoodLogs, isCrisisMode, setCrisisMode } = useAppStore();
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const CRISIS_KEYWORDS = ['ingin mati', 'menyakiti diri', 'tidak kuat', 'bunuh diri', 'depresi berat'];

  const checkCrisis = (text: string) => {
    const lowerText = text.toLowerCase();
    return CRISIS_KEYWORDS.some(keyword => lowerText.includes(keyword));
  };

  const handleSOS = () => {
    Alert.alert(
      strings.crisisModalTitle,
      `${strings.crisisHotline}\n\nApakah Anda ingin kami mengarahkan ke Psikolog sekarang?`,
      [
        { text: 'Batal', style: 'cancel' },
        { text: strings.callPsychologist, style: 'destructive', onPress: () => console.log('Navigate to Psikolog') }
      ]
    );
  };

  const inferMoodFromText = (text: string) => {
    const lower = text.toLowerCase();
    
    // CRISIS PRIORITY
    if (lower.includes('ingin mati') || lower.includes('bunuh diri') || lower.includes('menyakiti diri') || lower.includes('tidak kuat hidup') || lower.includes('mengakhiri hidup') || lower.includes('mati')) return { score: 1, emoji: '🚨' };
    
    if (lower.includes('senang') || lower.includes('bahagia') || lower.includes('gembira') || lower.includes('bersyukur')) return { score: 5, emoji: '😊' };
    if (lower.includes('baik') || lower.includes('oke') || lower.includes('tenang')) return { score: 4, emoji: '🙂' };
    if (lower.includes('biasa') || lower.includes('lumayan')) return { score: 3, emoji: '😐' };
    if (lower.includes('sedih') || lower.includes('kecewa') || lower.includes('menangis') || lower.includes('cemas') || lower.includes('takut')) return { score: 2, emoji: '😢' };
    if (lower.includes('marah') || lower.includes('kesal') || lower.includes('emosi') || lower.includes('hancur')) return { score: 1, emoji: '😠' };
    return null;
  };

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    // Check crisis locally
    if (checkCrisis(text)) {
      setCrisisMode(true);
      handleSOS();
    }

    // Infer mood
    const inferredMood = inferMoodFromText(text);
    if (inferredMood) {
      addMoodLog({ date: new Date().toISOString(), score: inferredMood.score as any, emoji: inferredMood.emoji });
    }

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    // Add user message
    addMessage({ role: 'user', text: text.trim(), time: timeStr });
    setInputText('');
    setIsTyping(true);

    // Call Gemini
    const response = await sendToGemini(chatHistory.concat({ id: 'temp', role: 'user', text: text.trim(), time: timeStr }));
    
    // Add AI message
    const aiTime = new Date();
    const aiTimeStr = `${aiTime.getHours().toString().padStart(2, '0')}:${aiTime.getMinutes().toString().padStart(2, '0')}`;
    addMessage({ role: 'ai', text: response, time: aiTimeStr });
    setIsTyping(false);
  };

  useEffect(() => {
    if (chatHistory.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [chatHistory, isTyping]);

  const renderHeader = () => (
    <View className="flex-row items-center justify-between px-4 py-3 bg-surface/80 border-b border-outline-variant/20 z-10">
      <View className="flex-row items-center">
        <Pressable className="mr-3 active:opacity-70">
          <MaterialCommunityIcons name="arrow-left" size={24} color="#03201b" />
        </Pressable>
        <View className="w-10 h-10 rounded-full bg-primary-container overflow-hidden items-center justify-center mr-3">
          <MaterialCommunityIcons name="robot" size={24} color="#f4fffb" />
        </View>
        <View>
          <Text className="font-headline-md text-on-surface">MindSpace AI</Text>
          <View className="flex-row items-center mt-1">
            <StatusDot />
            <Text className="font-micro-label text-on-surface-variant ml-1.5 uppercase">Online</Text>
          </View>
        </View>
      </View>
      <View className="flex-row items-center gap-2">
        {/* Dev Reset Button */}
        <Pressable 
          onPress={() => { clearChat(); clearMoodLogs(); }} 
          className="w-10 h-10 rounded-full items-center justify-center bg-error-container/20 active:opacity-70"
        >
          <MaterialCommunityIcons name="refresh" size={24} color="#ba1a1a" />
        </Pressable>
        <CrisisButton onPress={handleSOS} />
      </View>
    </View>
  );

  const renderWelcome = () => (
    <View className="p-4 mt-4">
      <View className="bg-surface-white p-4 rounded-[22px] rounded-tl-[5px] self-start max-w-[85%] border border-outline-variant/10 shadow-sm mb-4">
        <Text className="font-body-md text-on-surface">
          {strings.chatAiGreeting}
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
        {strings.quickReplies.map((reply, idx) => (
          <QuickReplyChip 
            key={idx} 
            label={reply} 
            onPress={() => handleSend(reply)} 
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      {renderHeader()}

      {isCrisisMode && (
        <View className="bg-error-container px-4 py-3 flex-row items-center justify-between border-b border-error/20 z-0">
          <View className="flex-1 mr-3">
            <Text className="font-label-bold text-on-error-container mb-0.5">Dukungan Darurat Tersedia</Text>
            <Text className="font-body-sm text-on-error-container">Sistem mendeteksi Anda mungkin sedang butuh bantuan. Silakan gunakan tombol SOS atau hubungi profesional.</Text>
          </View>
          <Pressable 
            onPress={handleSOS}
            className="bg-error px-4 py-2 rounded-full active:opacity-80"
          >
            <Text className="font-label-bold text-on-error">SOS</Text>
          </Pressable>
        </View>
      )}

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={chatHistory}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 16 }}
          ListHeaderComponent={chatHistory.length === 0 ? renderWelcome() : null}
          renderItem={({ item }) => (
            <ChatBubble 
              isUser={item.role === 'user'} 
              text={item.text} 
              time={item.time} 
            />
          )}
          ListFooterComponent={() => isTyping ? <TypingIndicator /> : null}
          showsVerticalScrollIndicator={false}
        />

        {/* Input Area */}
        <View className="bg-surface border-t border-outline-variant/20 px-4 pt-3 pb-[100px] flex-row items-end">
          <Pressable className="p-3 mr-1 items-center justify-center active:opacity-70">
            <MaterialCommunityIcons name="paperclip" size={24} color="#6e7976" />
          </Pressable>
          
          <View className="flex-1 bg-surface-white rounded-[24px] border border-outline-variant/50 min-h-[48px] max-h-[120px] flex-row items-center px-4">
            <TextInput
              value={inputText}
              onChangeText={setInputText}
              placeholder="Ketik balasan..."
              placeholderTextColor="#6e7976"
              multiline
              className="flex-1 font-body-md text-on-surface py-3 min-h-[48px]"
            />
          </View>
          
          <Pressable 
            onPress={() => handleSend(inputText)}
            disabled={!inputText.trim() || isTyping}
            className={`w-12 h-12 rounded-full items-center justify-center ml-2 active:opacity-80 ${inputText.trim() && !isTyping ? 'bg-primary' : 'bg-outline-variant'}`}
            style={inputText.trim() && !isTyping ? shadows.shadowPrimary : {}}
          >
            <MaterialCommunityIcons name="send" size={20} color="#ffffff" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
