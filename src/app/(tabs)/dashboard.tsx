import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LineChart } from 'react-native-gifted-charts';

import { useAppStore } from '../../stores/useAppStore';
import { getDailyMotivation, analyzeMoodPattern, MoodAnalysisResult } from '../../services/geminiService';
import { colors } from '../../constants/colors';
import { shadows } from '../../constants/shadows';

import MoodRing from '../../components/ui/MoodRing';
import EmotionProgressBar from '../../components/ui/EmotionProgressBar';

export default function DashboardScreen() {
  const { moodLogs, chatHistory } = useAppStore();
  const [motivation, setMotivation] = useState('Memuat inspirasi hari ini...');
  const [analysis, setAnalysis] = useState<MoodAnalysisResult | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    const fetchMotivation = async () => {
      const quote = await getDailyMotivation();
      if (mounted) setMotivation(quote);
    };
    fetchMotivation();
    return () => { mounted = false; };
  }, []);

  // Fetch AI mood analysis when data changes
  useEffect(() => {
    let mounted = true;
    const hasData = moodLogs.length > 0 || chatHistory.length > 0;
    if (!hasData) {
      setAnalysis(null);
      return;
    }

    setAnalysisLoading(true);
    const fetchAnalysis = async () => {
      const result = await analyzeMoodPattern(moodLogs, chatHistory);
      if (mounted) {
        setAnalysis(result);
        setAnalysisLoading(false);
      }
    };
    fetchAnalysis();
    return () => { mounted = false; };
  }, [moodLogs.length, chatHistory.length]);

  const hasData = moodLogs.length > 0 || chatHistory.length > 0;

  // Process data for the chart
  const chartData = moodLogs.length > 0 
    ? moodLogs.slice(-7).map((log, index) => ({
        value: log.score,
        label: ['S','S','R','K','J','S','M'][index % 7]
      }))
    : [{ value: 0, label: '-' }];

  const avgScore = moodLogs.length > 0 
    ? moodLogs.reduce((acc, log) => acc + log.score, 0) / moodLogs.length 
    : 0;
  
  const moodProgress = avgScore / 5;

  let anxietyProgress = 0.4;
  let energyProgress = 0.8;
  let socialProgress = 0.65;

  if (hasData && moodLogs.length > 0) {
    const recentLogs = moodLogs.slice(-10);
    const lowMoodCount = recentLogs.filter(l => l.score <= 2).length;
    const highMoodCount = recentLogs.filter(l => l.score >= 4).length;

    anxietyProgress = Math.min(0.95, (lowMoodCount / recentLogs.length) + 0.15); 
    energyProgress = Math.max(0.1, Math.min(0.95, (highMoodCount / recentLogs.length) + 0.3)); 
    socialProgress = Math.max(0.1, Math.min(0.95, (highMoodCount / recentLogs.length) + 0.2));
  }

  // Use analysis result or defaults
  const sessionDominantEmotion = analysis?.dominantEmotion || 'Netral';
  const sessionMoodTrend = analysis?.moodTrend || 'Stabil';
  const sessionRiskLevel = analysis?.riskLevel || 'Rendah';
  const sessionSummaryText = analysis?.insight || '';
  const sessionNextAction = analysis?.nextAction || '';
  const analysisSource = analysis?.source || 'local';

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="flex-row items-center justify-between px-6 py-4 bg-surface/80">
        <View>
          <Text className="font-headline-lg text-on-surface tracking-tight">Dashboard Anda</Text>
          <Text className="font-body-md text-on-surface-variant">Ringkasan aktivitas terakhir</Text>
        </View>
        <Pressable className="w-10 h-10 rounded-full bg-surface-container overflow-hidden items-center justify-center">
          <MaterialCommunityIcons name="bell-outline" size={24} color="#3e4946" />
        </Pressable>
      </View>

      <ScrollView 
        className="flex-1" 
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {sessionRiskLevel === 'Kritis' && (
          <View className="bg-error-container p-5 rounded-[24px] mb-6 mt-2 relative overflow-hidden" style={shadows.shadowCard}>
            <View className="flex-row items-start">
              <MaterialCommunityIcons name="alert-circle" size={28} color="#ba1a1a" style={{ marginRight: 12 }} />
              <View className="flex-1">
                <Text className="font-label-bold text-on-error-container mb-1">Perhatian Khusus</Text>
                <Text className="font-body-md text-on-error-container">
                  Sistem mendeteksi indikasi krisis. Kami sangat menyarankan Anda untuk segera terhubung dengan Psikolog Klinis atau menggunakan tombol SOS untuk mendapatkan bantuan.
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Daily Motivation */}
        <View className={`bg-primary-container p-5 rounded-[24px] mb-6 relative overflow-hidden ${sessionRiskLevel !== 'Kritis' ? 'mt-2' : ''}`} style={shadows.shadowCard}>
          <MaterialCommunityIcons name="format-quote-open" size={40} color="rgba(244,255,251,0.2)" style={{ position: 'absolute', top: 10, left: 10 }} />
          <Text className="font-body-lead text-on-primary-container relative z-10 text-center font-bold">
            "{motivation}"
          </Text>
        </View>

        {!hasData ? (
          // Empty State
          <View className="bg-surface-white rounded-[24px] p-8 items-center justify-center mb-6 border border-outline-variant/30" style={shadows.shadowCard}>
            <View className="w-20 h-20 bg-surface-container rounded-full items-center justify-center mb-4">
              <MaterialCommunityIcons name="chart-line" size={40} color="#6e7976" />
            </View>
            <Text className="font-headline-md text-on-surface mb-2 text-center">Belum Ada Data</Text>
            <Text className="font-body-md text-on-surface-variant text-center mb-6">
              Mulai catat suasana hatimu di Beranda atau chat dengan AI untuk melihat analisis pola emosimu di sini.
            </Text>
          </View>
        ) : (
          <>
            {/* Session Summary Card */}
            <View className="bg-surface-white border-[1px] border-outline-variant/30 rounded-[24px] p-5 mb-6 shadow-sm">
              <View className="flex-row items-center mb-4 pb-3 border-b border-outline-variant/20">
                <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center mr-3">
                  <MaterialCommunityIcons name="clipboard-text-outline" size={24} color="#00685c" />
                </View>
                <View className="flex-1">
                  <Text className="font-headline-sm text-on-surface">Ringkasan Sesi</Text>
                  <Text className="font-body-sm text-on-surface-variant">
                    {analysisLoading ? 'Menganalisis...' : analysisSource === 'ai' ? 'Analisis AI Gemini' : 'Analisis Otomatis Lokal'}
                  </Text>
                </View>
                {analysisSource === 'ai' && !analysisLoading && (
                  <View className="bg-primary/10 px-2.5 py-1 rounded-full">
                    <Text className="font-micro-label text-primary uppercase tracking-wider">AI</Text>
                  </View>
                )}
              </View>
              
              <View className="flex-row flex-wrap mb-4">
                <View className="w-1/2 mb-3 pr-2">
                  <Text className="font-micro-label text-outline uppercase tracking-wider mb-1">Emosi Dominan</Text>
                  <Text className="font-label-bold text-on-surface">{sessionDominantEmotion}</Text>
                </View>
                <View className="w-1/2 mb-3 pl-2">
                  <Text className="font-micro-label text-outline uppercase tracking-wider mb-1">Tren Mood</Text>
                  <Text className="font-label-bold text-on-surface">{sessionMoodTrend}</Text>
                </View>
                <View className="w-1/2 mb-3 pr-2">
                  <Text className="font-micro-label text-outline uppercase tracking-wider mb-1">Skor Rata-rata</Text>
                  <Text className="font-label-bold text-on-surface">{moodLogs.length > 0 ? avgScore.toFixed(1) : '-'} / 5.0</Text>
                </View>
                <View className="w-1/2 mb-3 pl-2">
                  <Text className="font-micro-label text-outline uppercase tracking-wider mb-1">Tingkat Risiko</Text>
                  <Text className={`font-label-bold ${sessionRiskLevel === 'Kritis' ? 'text-crisis-crimson' : sessionRiskLevel === 'Sedang' ? 'text-energy-blue' : 'text-primary'}`}>
                    {sessionRiskLevel}
                  </Text>
                </View>
              </View>

              {sessionSummaryText ? (
                <View className="bg-surface-container-high/30 rounded-[16px] p-4 mb-4">
                  <Text className="font-body-sm text-on-surface-variant italic leading-relaxed">
                    "{sessionSummaryText}"
                  </Text>
                </View>
              ) : null}

              {sessionNextAction ? (
                <View className="flex-row items-start mt-1">
                  <MaterialCommunityIcons name="lightbulb-on" size={20} color="#F6AD55" style={{ marginRight: 8, marginTop: 2 }} />
                  <Text className="font-label-bold text-on-surface flex-1 leading-relaxed">
                    Saran: <Text className="font-body-sm font-normal">{sessionNextAction}</Text>
                  </Text>
                </View>
              ) : null}
            </View>

            {moodLogs.length > 0 && (
              <>
                {/* Chart Section */}
                <View className="bg-surface-white rounded-[24px] p-5 mb-6 border border-outline-variant/30" style={shadows.shadowCard}>
                  <Text className="font-label-bold text-on-surface-variant uppercase tracking-wider mb-4">Pola Suasana Hati</Text>
                  <View className="items-center w-full overflow-hidden">
                    <LineChart
                      data={chartData}
                      width={280}
                      height={180}
                      spacing={Math.max(30, 280 / Math.max(chartData.length, 1))}
                      initialSpacing={10}
                      color={colors.primary}
                      thickness={3}
                      dataPointsColor={colors['primary-container']}
                      dataPointsRadius={5}
                      yAxisColor={colors['outline-variant']}
                      xAxisColor={colors['outline-variant']}
                      yAxisTextStyle={{ color: colors['on-surface-variant'], fontSize: 11 }}
                      xAxisLabelTextStyle={{ color: colors['on-surface-variant'], fontSize: 11 }}
                      maxValue={5}
                      noOfSections={5}
                      yAxisLabelTexts={['1','2','3','4','5']}
                      isAnimated
                      animationDuration={1000}
                    />
                  </View>
                </View>

                {/* Progress Rings Grid */}
                <View className="flex-row flex-wrap justify-between mb-6">
                  <View className="bg-surface-white w-[48%] rounded-[24px] p-4 items-center mb-4 border border-outline-variant/30" style={shadows.shadowCard}>
                    <MoodRing type="mood" progress={moodProgress} size={70} />
                    <Text className="font-label-bold text-on-surface mt-3">Mood</Text>
                  </View>
                  <View className="bg-surface-white w-[48%] rounded-[24px] p-4 items-center mb-4 border border-outline-variant/30" style={shadows.shadowCard}>
                    <MoodRing type="anxiety" progress={anxietyProgress} size={70} />
                    <Text className="font-label-bold text-on-surface mt-3">Kecemasan</Text>
                  </View>
                  <View className="bg-surface-white w-[48%] rounded-[24px] p-4 items-center border border-outline-variant/30" style={shadows.shadowCard}>
                    <MoodRing type="energy" progress={energyProgress} size={70} />
                    <Text className="font-label-bold text-on-surface mt-3">Energi</Text>
                  </View>
                  <View className="bg-surface-white w-[48%] rounded-[24px] p-4 items-center border border-outline-variant/30" style={shadows.shadowCard}>
                    <MoodRing type="social" progress={socialProgress} size={70} />
                    <Text className="font-label-bold text-on-surface mt-3">Sosial</Text>
                  </View>
                </View>

                {/* Detailed Progress Bars */}
                <View className="bg-surface-white rounded-[24px] p-6 mb-6 border border-outline-variant/30" style={shadows.shadowCard}>
                  <Text className="font-headline-md text-on-surface mb-5">Rincian Metrik</Text>
                  <EmotionProgressBar label="Stabilitas Suasana Hati" percentage={Math.round(moodProgress * 100)} colorClass="bg-primary" />
                  <EmotionProgressBar label="Tingkat Kecemasan" percentage={Math.round(anxietyProgress * 100)} colorClass="bg-anxiety-red" />
                  <EmotionProgressBar label="Level Energi" percentage={Math.round(energyProgress * 100)} colorClass="bg-energy-blue" />
                  <EmotionProgressBar label="Kualitas Interaksi" percentage={Math.round(socialProgress * 100)} colorClass="bg-social-purple" />
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
