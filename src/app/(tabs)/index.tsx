import { View, Text, ScrollView, Pressable, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppStore } from '../../stores/useAppStore';
import MoodSelector from '../../components/ui/MoodSelector';
import { shadows } from '../../constants/shadows';

export default function BerandaScreen() {
  const { user, addMoodLog } = useAppStore();

  // Mock date formatted
  const today = new Date();
  const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const dateString = today.toLocaleDateString('id-ID', dateOptions);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 bg-surface/80">
        <Pressable className="w-10 h-10 rounded-full bg-surface-container overflow-hidden items-center justify-center">
          <MaterialCommunityIcons name="account" size={24} color="#6e7976" />
        </Pressable>
        
        <Text className="font-headline-md text-primary tracking-tight">MindSpace AI</Text>
        
        <Pressable className="w-10 h-10 rounded-full items-center justify-center">
          <MaterialCommunityIcons name="bell-outline" size={24} color="#3e4946" />
        </Pressable>
      </View>

      <ScrollView 
        className="flex-1" 
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting Section */}
        <View className="mb-8">
          <Text className="font-display-hero text-on-surface leading-tight">
            Halo,{'\n'}{user.name} 👋
          </Text>
          <Text className="font-body-lead text-on-surface-variant mt-1">
            Bagaimana perasaanmu hari ini?
          </Text>
        </View>

        {/* Mood Check-in */}
        <View className="mb-10 -mx-6">
          <MoodSelector 
            onSelectMood={(score, emoji) => {
              addMoodLog({ date: new Date().toISOString(), score: score as any, emoji });
            }}
          />
        </View>

        {/* Hero Card (Mindfulness Session) */}
        <View 
          className="rounded-[24px] bg-primary-container p-6 mb-10 overflow-hidden relative"
          style={{ borderColor: 'rgba(190,201,197,0.1)', borderWidth: 1 }}
        >
          {/* Decorative shapes */}
          <View className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full opacity-50" />
          <View className="absolute -bottom-8 -left-8 w-32 h-32 bg-primary/20 rounded-full opacity-50" />
          
          <View className="relative z-10">
            <View className="bg-white/20 self-start px-3 py-1 rounded-full mb-4">
              <Text className="font-micro-label text-on-primary-container tracking-wider uppercase">
                Rekomendasi
              </Text>
            </View>
            
            <Text className="font-headline-lg text-on-primary-container mb-1">
              Sesi Mindfulness
            </Text>
            
            <Text className="font-body-md text-on-primary-container/90 mb-6 max-w-[80%]">
              Tenangkan pikiranmu dengan sesi pernapasan terpandu selama 5 menit.
            </Text>
            
            <Pressable 
              className="bg-primary px-6 py-3 rounded-[18px] flex-row items-center self-start active:opacity-80"
              style={shadows.shadowPrimary}
            >
              <MaterialCommunityIcons name="play" size={20} color="#ffffff" style={{ marginRight: 8 }} />
              <Text className="font-label-bold text-white">Mulai Sekarang</Text>
            </Pressable>
          </View>
        </View>

        {/* Recent Activity Stats (Bento Grid) */}
        <View className="mb-4">
          <Text className="font-headline-md text-on-surface mb-4">Aktivitas Terakhir</Text>
          
          <View className="flex-row gap-4">
            {/* Streak Card */}
            <View 
              className="flex-1 bg-surface-white rounded-[24px] p-4 items-center justify-center min-h-[120px] border border-outline-variant/30"
              style={shadows.shadowCard}
            >
              <MaterialCommunityIcons name="fire" size={32} color="#F6AD55" style={{ marginBottom: 4 }} />
              <Text className="font-display-stat text-on-surface leading-none mb-1">5</Text>
              <Text className="font-micro-label text-on-surface-variant uppercase tracking-wider">
                Hari Beruntun
              </Text>
            </View>
            
            {/* Last Session Card */}
            <View 
              className="flex-1 bg-surface-white rounded-[24px] p-4 items-center justify-center min-h-[120px] border border-outline-variant/30"
              style={shadows.shadowCard}
            >
              <MaterialCommunityIcons name="history" size={32} color="#63B3ED" style={{ marginBottom: 4 }} />
              <Text className="font-display-stat text-[28px] font-bold text-on-surface leading-none mb-1 mt-1">
                2 Hari
              </Text>
              <Text className="font-micro-label text-on-surface-variant uppercase tracking-wider">
                Sesi Terakhir
              </Text>
            </View>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
