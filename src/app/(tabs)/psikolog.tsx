import { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView, FlatList, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAppStore, MoodLog, ChatMessage } from '../../stores/useAppStore';
import { analyzeMoodPattern, MoodAnalysisResult } from '../../services/geminiService';
import FilterChip from '../../components/ui/FilterChip';
import PsikologCard from '../../components/ui/PsikologCard';
import { shadows } from '../../constants/shadows';

// Mock Data
const CATEGORIES = ['Semua', 'Kecemasan', 'Depresi', 'Trauma', 'Stres Kerja', 'Keluarga'];

type DominantCondition = 'anxiety' | 'stress' | 'sadness' | 'positive' | 'neutral';

const MOCK_PSIKOLOG = [
  {
    id: '1',
    name: 'Dr. Aulia Rahman, M.Psi',
    title: 'Psikolog Klinis Dewasa',
    specialty: 'Kecemasan',
    rating: 4.9,
    reviews: 128,
    isAvailableNow: true,
    price: 'Rp 150.000/sesi',
    categories: ['Kecemasan', 'Depresi'],
    conditions: ['anxiety', 'sadness'] as DominantCondition[],
    keywords: ['cemas', 'panik', 'takut', 'khawatir', 'overthinking', 'sedih', 'depresi'],
  },
  {
    id: '2',
    name: 'Budi Santoso, M.Psi',
    title: 'Pakar CBT & Trauma',
    specialty: 'CBT',
    rating: 4.8,
    reviews: 94,
    isAvailableNow: false,
    price: 'Rp 200.000/sesi',
    categories: ['Trauma', 'Keluarga'],
    conditions: ['anxiety', 'stress'] as DominantCondition[],
    keywords: ['trauma', 'stres', 'marah', 'kesal', 'keluarga', 'konflik'],
  },
  {
    id: '3',
    name: 'Siti Aminah, Ph.D',
    title: 'Konselor Karir & Industri',
    specialty: 'Psikologi Industri',
    rating: 5.0,
    reviews: 210,
    isAvailableNow: true,
    price: 'Rp 180.000/sesi',
    categories: ['Stres Kerja', 'Kecemasan'],
    conditions: ['stress', 'neutral'] as DominantCondition[],
    keywords: ['kerja', 'burnout', 'karir', 'tekanan', 'deadline', 'lelah'],
  },
];

// --- Scoring Engine ---

function detectDominantCondition(moodLogs: MoodLog[]): DominantCondition {
  if (moodLogs.length === 0) return 'neutral';

  const recent = moodLogs.slice(-10);
  const avgScore = recent.reduce((sum, l) => sum + l.score, 0) / recent.length;

  const emojiCounts = { crisis: 0, sad: 0, angry: 0, neutral: 0, happy: 0 };
  for (const log of recent) {
    if (log.emoji === '🚨') emojiCounts.crisis++;
    else if (log.emoji === '😢') emojiCounts.sad++;
    else if (log.emoji === '😠') emojiCounts.angry++;
    else if (log.emoji === '😐' || log.emoji === '🙂') emojiCounts.neutral++;
    else if (log.emoji === '😊') emojiCounts.happy++;
  }

  if (emojiCounts.crisis > 0) return 'anxiety';
  if (avgScore <= 1.5) return 'sadness';
  if (avgScore <= 2.5) {
    return emojiCounts.angry > emojiCounts.sad ? 'stress' : (emojiCounts.sad > 0 ? 'sadness' : 'anxiety');
  }
  if (avgScore <= 3.5) return 'neutral';
  return 'positive';
}

function computeMatchScore(
  psikolog: typeof MOCK_PSIKOLOG[0],
  dominantCondition: DominantCondition,
  chatHistory: ChatMessage[],
  aiAnalysis: MoodAnalysisResult | null,
): number {
  let score = 50; // Base score for all psychologists

  // Determine critical state (AI or local fallback)
  let isCritical = aiAnalysis?.riskLevel === 'Kritis';
  if (!aiAnalysis && chatHistory.length > 0) {
    const recentTexts = chatHistory.slice(-10).map(m => m.text.toLowerCase());
    isCritical = recentTexts.some(text => 
      text.includes('ingin mati') || text.includes('bunuh diri') || 
      text.includes('menyakiti diri') || text.includes('tidak kuat') || 
      text.includes('mengakhiri hidup') || text.includes('depresi berat')
    );
  }

  // Massive +40 boost for critical priority if psychologist handles trauma/depression/anxiety
  if (isCritical && (psikolog.conditions.includes('anxiety') || psikolog.conditions.includes('sadness') || psikolog.categories.includes('Depresi') || psikolog.categories.includes('Trauma'))) {
    score += 40;
  }

  // +25 points: condition match (most important signal)
  if (psikolog.conditions.includes(dominantCondition)) {
    score += 25;
  }

  // +15 points: AI analysis alignment
  if (aiAnalysis) {
    const aiEmotion = aiAnalysis.dominantEmotion.toLowerCase();
    
    // Check if the psychologist's specialty keywords overlap with AI-detected emotion
    const emotionTerms = aiEmotion.split(/[\s/,]+/);
    const conditionMap: Record<string, DominantCondition[]> = {
      'kritis': ['anxiety', 'sadness'],
      'krisis': ['anxiety', 'sadness'],
      'sedih': ['sadness'],
      'depresi': ['sadness'],
      'cemas': ['anxiety'],
      'stres': ['stress'],
      'marah': ['stress'],
      'positif': ['positive'],
      'tenang': ['positive', 'neutral'],
      'netral': ['neutral'],
    };

    for (const term of emotionTerms) {
      const mapped = conditionMap[term];
      if (mapped && mapped.some(c => psikolog.conditions.includes(c))) {
        score += 15;
        break;
      }
    }
  }

  // +10 points: keyword match from recent chat messages
  if (chatHistory.length > 0) {
    const recentUserTexts = chatHistory
      .filter(m => m.role === 'user')
      .slice(-10)
      .map(m => m.text.toLowerCase())
      .join(' ');

    const keywordHits = psikolog.keywords.filter(kw => recentUserTexts.includes(kw)).length;
    score += Math.min(10, keywordHits * 3); // max +10 from keywords
  }

  // +5 bonus: available now
  if (psikolog.isAvailableNow) {
    score += 5;
  }

  // Clamp to 0-100
  return Math.min(100, Math.max(0, score));
}

const CONDITION_LABELS: Record<DominantCondition, string> = {
  anxiety: 'Kecemasan',
  stress: 'Stres',
  sadness: 'Mood Rendah',
  positive: 'Positif',
  neutral: 'Umum',
};

// --- Component ---

export default function PsikologScreen() {
  const [activeFilter, setActiveFilter] = useState('Semua');
  const { moodLogs, chatHistory } = useAppStore();
  const [aiAnalysis, setAiAnalysis] = useState<MoodAnalysisResult | null>(null);

  const dominantCondition = useMemo(() => detectDominantCondition(moodLogs), [moodLogs]);
  const hasData = moodLogs.length > 0;

  // Fetch AI analysis for smarter matching
  useEffect(() => {
    let mounted = true;
    if (moodLogs.length === 0 && chatHistory.length === 0) {
      setAiAnalysis(null);
      return;
    }
    const fetch = async () => {
      const result = await analyzeMoodPattern(moodLogs, chatHistory);
      if (mounted) setAiAnalysis(result);
    };
    fetch();
    return () => { mounted = false; };
  }, [moodLogs.length, chatHistory.length]);

  // Build scored, sorted & annotated psychologist list
  const scoredPsikolog = useMemo(() => {
    const isPositiveState = dominantCondition === 'positive' || dominantCondition === 'neutral';

    return MOCK_PSIKOLOG
      .map(p => {
        const matchScore = hasData ? computeMatchScore(p, dominantCondition, chatHistory, aiAnalysis) : 0;
        
        let isCritical = aiAnalysis?.riskLevel === 'Kritis';
        if (!aiAnalysis && chatHistory.length > 0) {
          const recentTexts = chatHistory.slice(-10).map(m => m.text.toLowerCase());
          isCritical = recentTexts.some(text => 
            text.includes('ingin mati') || text.includes('bunuh diri') || 
            text.includes('menyakiti diri') || text.includes('tidak kuat') || 
            text.includes('mengakhiri hidup') || text.includes('depresi berat')
          );
        }

        const isRecommended = hasData && (
          (isCritical && (p.conditions.includes('anxiety') || p.conditions.includes('sadness') || p.categories.includes('Depresi'))) ||
          (!isPositiveState && p.conditions.includes(dominantCondition))
        );
        return { ...p, matchScore, isRecommended };
      })
      .sort((a, b) => {
        // Recommended first, then by match score descending
        if (a.isRecommended && !b.isRecommended) return -1;
        if (!a.isRecommended && b.isRecommended) return 1;
        return b.matchScore - a.matchScore;
      });
  }, [dominantCondition, hasData, chatHistory, aiAnalysis]);

  const filteredPsikolog = activeFilter === 'Semua' 
    ? scoredPsikolog 
    : scoredPsikolog.filter(p => p.categories.includes(activeFilter));

  // Best match percentage for the banner
  const bestMatchPercent = useMemo(() => {
    if (!hasData) return null;
    const recommended = scoredPsikolog.filter(p => p.isRecommended);
    if (recommended.length === 0) return null;
    return recommended[0].matchScore;
  }, [scoredPsikolog, hasData]);

  const bannerText = useMemo(() => {
    if (!hasData) return 'Mulai catat suasana hatimu agar kami bisa merekomendasikan psikolog yang paling tepat untukmu.';
    if (aiAnalysis?.source === 'ai') {
      return `Analisis AI mendeteksi pola ${aiAnalysis.dominantEmotion.toLowerCase()}. Berikut psikolog yang paling sesuai.`;
    }
    return `Berdasarkan pola emosi terakhirmu (${CONDITION_LABELS[dominantCondition]}), kami merekomendasikan psikolog berikut.`;
  }, [dominantCondition, hasData, aiAnalysis]);

  const handleBook = (name: string) => {
    Alert.alert(
      'Buat Janji',
      `Mulai sesi konsultasi dengan ${name}?`,
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Lanjut Booking', onPress: () => Alert.alert('Berhasil', 'Sesi Anda telah dijadwalkan.') }
      ]
    );
  };

  const handleViewProfile = (name: string) => {
    Alert.alert('Profil Psikolog', `Membuka halaman detail profil untuk ${name}.`);
  };

  const renderHeader = () => (
    <View className="px-6 py-4 bg-surface/80">
      <Text className="font-headline-lg text-on-surface tracking-tight mb-1">Rekomendasi Psikolog</Text>
      <Text className="font-body-md text-on-surface-variant">Berdasarkan profil kesehatanmu</Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      {renderHeader()}

      <FlatList
        data={filteredPsikolog}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
        ListHeaderComponent={
          <>
            {/* AI Match Banner */}
            <View className="px-4 mb-6 mt-2">
              <View 
                className="bg-primary-container p-5 rounded-[24px] relative overflow-hidden"
                style={shadows.shadowCard}
              >
                <View className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-xl" />
                <View className="flex-row items-start">
                  <MaterialCommunityIcons name="robot-outline" size={28} color="#f4fffb" style={{ marginRight: 12 }} />
                  <View className="flex-1">
                    {bestMatchPercent ? (
                      <Text className="font-label-bold text-on-primary-container mb-1">{bestMatchPercent}% Cocok dengan Anda</Text>
                    ) : (
                      <Text className="font-label-bold text-on-primary-container mb-1">Rekomendasi AI</Text>
                    )}
                    <Text className="font-body-md text-on-primary-container/90">
                      {bannerText}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Filter Chips */}
            <View className="mb-6">
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16 }}
              >
                {CATEGORIES.map(cat => (
                  <FilterChip 
                    key={cat}
                    label={cat}
                    isActive={activeFilter === cat}
                    onPress={() => setActiveFilter(cat)}
                  />
                ))}
              </ScrollView>
            </View>
          </>
        }
        renderItem={({ item }) => (
          <PsikologCard 
            name={item.name}
            title={item.title}
            specialty={item.specialty}
            rating={item.rating}
            reviews={item.reviews}
            isAvailableNow={item.isAvailableNow}
            price={item.price}
            isRecommended={item.isRecommended}
            matchScore={item.isRecommended ? item.matchScore : null}
            onBook={() => handleBook(item.name)}
            onViewProfile={() => handleViewProfile(item.name)}
          />
        )}
        ListEmptyComponent={
          <View className="px-6 py-10 items-center justify-center">
            <Text className="font-body-lead text-on-surface-variant text-center">
              Belum ada psikolog yang tersedia untuk kategori ini.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
