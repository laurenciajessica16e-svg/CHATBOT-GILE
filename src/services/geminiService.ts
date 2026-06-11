import axios from 'axios';
import { ChatMessage, MoodLog } from '../stores/useAppStore';

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_KEY || '';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`;

const SYSTEM_PROMPT = `
Kamu adalah MindSpace AI, asisten kesehatan mental yang empatik, hangat, dan profesional.
Tugas kamu adalah:
1. Mendengarkan dengan penuh empati tanpa menghakimi
2. Memberikan dukungan emosional berbasis teknik CBT dan mindfulness
3. Mendeteksi tanda-tanda krisis (kata kunci: "ingin mati", "menyakiti diri", "tidak kuat") 
   dan menampilkan tombol "Hubungi Psikolog Sekarang"
4. Merekomendasikan latihan pernapasan jika user terdeteksi cemas
5. Menyimpulkan mood dari percakapan untuk dikirim ke Dashboard

Selalu balas dalam Bahasa Indonesia. Respons maksimal 3 paragraf pendek.
Jangan berikan diagnosis medis. Selalu rekomendasikan profesional untuk kasus serius.
`;

function getOfflineFallback(lastUserMsg: string): string {
  // CRISIS PRIORITY
  if (lastUserMsg.includes('ingin mati') || lastUserMsg.includes('bunuh diri') || lastUserMsg.includes('menyakiti diri') || lastUserMsg.includes('tidak kuat hidup') || lastUserMsg.includes('mengakhiri hidup') || lastUserMsg.includes('mati')) {
    return 'Tolong jangan menyakiti dirimu sendiri. Perasaan ini pasti sangat menyakitkan, tapi kamu tidak sendirian dan masih ada harapan. Tolong tekan tombol SOS di atas kanan untuk segera terhubung dengan profesional yang bisa membantumu sekarang juga.';
  }
  
  if (lastUserMsg.includes('sedih') || lastUserMsg.includes('kecewa') || lastUserMsg.includes('menangis') || lastUserMsg.includes('hancur')) {
    return 'Aku mengerti ini pasti sangat berat untukmu. Tidak apa-apa merasa sedih, emosimu valid. Aku di sini untuk mendengarkan, ceritakan saja semuanya pelan-pelan.';
  }
  if (lastUserMsg.includes('cemas') || lastUserMsg.includes('takut') || lastUserMsg.includes('panik') || lastUserMsg.includes('khawatir') || lastUserMsg.includes('overthinking')) {
    return 'Sepertinya kamu sedang merasa cemas. Mari ambil jeda sejenak bersama. Tarik napas perlahan melalui hidung selama 4 detik, tahan 4 detik, lalu hembuskan perlahan dari mulut. Aku di sini bersamamu.';
  }
  if (lastUserMsg.includes('senang') || lastUserMsg.includes('bahagia') || lastUserMsg.includes('gembira') || lastUserMsg.includes('bersyukur')) {
    return 'Wah, aku ikut senang mendengarnya! Menyadari hal-hal positif seperti ini sangat baik untuk kesehatan mentalmu. Apa hal yang paling membuatmu senang hari ini?';
  }
  if (lastUserMsg.includes('marah') || lastUserMsg.includes('kesal') || lastUserMsg.includes('emosi') || lastUserMsg.includes('benci')) {
    return 'Wajar jika kamu merasa marah dan kesal tentang hal itu. Emosimu sangat bisa dipahami. Mau ceritakan lebih lanjut apa yang sebenarnya memicu perasaan itu?';
  }
  if (lastUserMsg.includes('halo') || lastUserMsg.includes('hai') || lastUserMsg.includes('pagi') || lastUserMsg.includes('malam')) {
    return 'Halo! Aku MindSpace AI. Bagaimana perasaanmu hari ini? Ceritakan saja apa yang sedang kamu pikirkan.';
  }
  
  return 'Terima kasih sudah berbagi denganku. Aku mendengar dan memperhatikan semua yang kamu sampaikan. Bagaimana perasaanmu sekarang setelah menceritakannya?';
}

export async function sendToGemini(messages: ChatMessage[]): Promise<string> {
  const lastUserMsg = messages.filter(m => m.role === 'user').pop()?.text.toLowerCase() || '';

  if (!GEMINI_API_KEY) {
    // Offline Chat Intelligence Fallback
    return getOfflineFallback(lastUserMsg);
  }

  try {
    const formattedMessages = messages.map(msg => ({
      role: msg.role === 'ai' ? 'model' : 'user',
      parts: [{ text: msg.text }]
    }));

    // Insert system prompt as a user message at the very beginning if the API doesn't support system_instruction natively via this simplified REST call,
    // or better, pass it via system_instruction as per Gemini v1beta spec.
    const payload = {
      system_instruction: {
        parts: [{ text: SYSTEM_PROMPT }]
      },
      contents: formattedMessages,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 500,
      }
    };

    const response = await axios.post(GEMINI_URL, payload, {
      headers: { 'Content-Type': 'application/json' }
    });

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      return response.data.candidates[0].content.parts[0].text;
    }

    throw new Error('Format response tidak sesuai');
  } catch (error: any) {
    return getOfflineFallback(lastUserMsg);
  }
}

export async function getDailyMotivation(): Promise<string> {
  if (!GEMINI_API_KEY) return 'Setiap hari adalah kesempatan baru untuk berkembang.';

  try {
    const payload = {
      contents: [{
        role: 'user',
        parts: [{ text: 'Berikan satu kalimat kutipan motivasi singkat (maksimal 15 kata) yang menenangkan dalam Bahasa Indonesia.' }]
      }]
    };

    const response = await axios.post(GEMINI_URL, payload);
    return response.data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Terus melangkah, meskipun perlahan.';
  } catch (error) {
    return 'Terus melangkah, meskipun perlahan.'; // Fallback quote
  }
}

export interface MoodAnalysisResult {
  dominantEmotion: string;
  moodTrend: string;
  riskLevel: string;
  insight: string;
  nextAction: string;
  source: 'ai' | 'local';
}

function getLocalMoodAnalysis(logs: MoodLog[], chat: ChatMessage[]): MoodAnalysisResult {
  const recentLogs = logs.slice(-10);
  const recentChat = chat.slice(-20);

  const avgScore = recentLogs.length > 0
    ? recentLogs.reduce((acc, l) => acc + l.score, 0) / recentLogs.length
    : 0;

  let crisisCount = 0;
  let sadCount = 0;
  let angryCount = 0;
  let happyCount = 0;

  recentLogs.forEach(log => {
    if (log.emoji === '🚨') crisisCount++;
    else if (log.emoji === '😢') sadCount++;
    else if (log.emoji === '😠') angryCount++;
    else if (log.emoji === '😊' || log.emoji === '🙂') happyCount++;
  });

  const hasCrisisWords = recentChat.some(msg =>
    msg.role === 'user' &&
    (msg.text.toLowerCase().includes('mati') ||
     msg.text.toLowerCase().includes('bunuh diri') ||
     msg.text.toLowerCase().includes('menyakiti diri'))
  );

  if (crisisCount > 0 || hasCrisisWords) {
    return {
      dominantEmotion: 'Krisis / Putus Asa',
      moodTrend: 'Menurun drastis',
      riskLevel: 'Kritis',
      insight: 'Sistem mendeteksi tingkat stres yang sangat tinggi dan indikasi krisis dari percakapan atau jurnal Anda.',
      nextAction: 'Segera hubungi Psikolog Klinis atau gunakan tombol darurat (SOS) untuk mendapat bantuan profesional.',
      source: 'local',
    };
  }
  if (sadCount > angryCount && sadCount > happyCount) {
    return {
      dominantEmotion: 'Sedih / Depresi',
      moodTrend: avgScore < 2.5 ? 'Menurun' : 'Stabil rendah',
      riskLevel: 'Sedang',
      insight: 'Pola emosi menunjukkan suasana hati yang lebih sering rendah belakangan ini. Anda mungkin sedang merasa lelah secara mental.',
      nextAction: 'Jadwalkan sesi konsultasi dengan Psikolog atau lakukan jurnaling harian untuk meringankan beban pikiran.',
      source: 'local',
    };
  }
  if (angryCount > sadCount && angryCount > happyCount) {
    return {
      dominantEmotion: 'Stres / Marah',
      moodTrend: avgScore < 2.5 ? 'Menurun' : 'Berfluktuasi',
      riskLevel: 'Sedang',
      insight: 'Pola emosi menunjukkan tingkat stres, frustrasi, atau kecemasan yang cukup tinggi akhir-akhir ini.',
      nextAction: 'Cobalah latihan pernapasan (mindfulness), kurangi pemicu stres sejenak, atau bicarakan masalahmu di chat.',
      source: 'local',
    };
  }
  if (happyCount > sadCount && happyCount > angryCount) {
    return {
      dominantEmotion: 'Positif / Tenang',
      moodTrend: avgScore >= 4 ? 'Meningkat' : 'Stabil baik',
      riskLevel: 'Rendah',
      insight: 'Kamu sedang dalam kondisi emosional yang sangat baik dan stabil secara keseluruhan.',
      nextAction: 'Pertahankan rutinitas positifmu, perbanyak aktivitas yang kamu sukai, dan terus pantau suasana hatimu.',
      source: 'local',
    };
  }
  return {
    dominantEmotion: 'Netral',
    moodTrend: 'Stabil',
    riskLevel: 'Rendah',
    insight: 'Suasana hatimu tampak cukup stabil tanpa fluktuasi yang ekstrem.',
    nextAction: 'Tetap konsisten mencatat jurnal emosimu setiap hari agar kami bisa memantau perkembanganmu.',
    source: 'local',
  };
}

export async function analyzeMoodPattern(logs: MoodLog[], chat: ChatMessage[] = []): Promise<MoodAnalysisResult> {
  const localResult = getLocalMoodAnalysis(logs, chat);

  if (!GEMINI_API_KEY) return localResult;
  if (logs.length === 0 && chat.length === 0) return localResult;

  try {
    const logSummary = logs.slice(-10).map(l =>
      `Tanggal: ${l.date}, Skor: ${l.score}/5, Emoji: ${l.emoji}`
    ).join('; ');

    const chatSummary = chat.slice(-15)
      .filter(m => m.role === 'user')
      .map(m => m.text)
      .join(' | ')
      .substring(0, 600);

    const analysisPrompt = `Analisis data kesehatan mental pengguna berikut.

Log Suasana Hati (terbaru):
${logSummary || 'Belum ada log.'}

Cuplikan Pesan Chat Pengguna (terbaru):
${chatSummary || 'Belum ada chat.'}

Berikan analisis dalam format JSON berikut (tanpa markdown code block, hanya JSON murni):
{
  "dominantEmotion": "emosi dominan dalam 1-3 kata Bahasa Indonesia",
  "moodTrend": "tren mood: Meningkat / Menurun / Stabil / Berfluktuasi",
  "riskLevel": "Rendah / Sedang / Kritis",
  "insight": "1-2 kalimat ringkas analisis pola emosi dalam Bahasa Indonesia",
  "nextAction": "1 kalimat saran tindakan konkret dalam Bahasa Indonesia"
}`;

    const payload = {
      system_instruction: {
        parts: [{ text: 'Kamu adalah analis kesehatan mental profesional. Selalu jawab dalam format JSON valid tanpa markdown. Jangan berikan diagnosis medis.' }]
      },
      contents: [{
        role: 'user',
        parts: [{ text: analysisPrompt }]
      }],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 300,
      }
    };

    const response = await axios.post(GEMINI_URL, payload, {
      headers: { 'Content-Type': 'application/json' }
    });

    const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Strip markdown code fences if Gemini wraps the response
    const jsonText = rawText.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();

    const parsed = JSON.parse(jsonText) as Partial<MoodAnalysisResult>;

    return {
      dominantEmotion: parsed.dominantEmotion || localResult.dominantEmotion,
      moodTrend: parsed.moodTrend || localResult.moodTrend,
      riskLevel: parsed.riskLevel || localResult.riskLevel,
      insight: parsed.insight || localResult.insight,
      nextAction: parsed.nextAction || localResult.nextAction,
      source: 'ai',
    };
  } catch (error: any) {
    return localResult;
  }
}
