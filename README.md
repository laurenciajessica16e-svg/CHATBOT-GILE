# MindSpace AI 🧠

![MindSpace AI Banner](https://via.placeholder.com/1200x400.png?text=MindSpace+AI)

**MindSpace AI** is a modern, empathetic mental health assistant application built with React Native (Expo) and NativeWind. Designed to bridge the gap in accessible mental wellness resources, the application leverages edge-based offline intelligence and cloud-based Large Language Models (Google Gemini 2.5 Flash Lite) to provide responsive emotional support, daily mood tracking, and intelligent psychologist recommendations.

---

## 📖 Project Background & Problem Statement

### Problem Statement
Mental health resources are often inaccessible due to high costs, stigma, or a lack of immediate availability. In times of acute stress or emotional distress, individuals frequently lack an immediate, non-judgmental outlet or the guidance necessary to seek professional help. 

### Solution Overview
MindSpace AI serves as a proactive, supportive companion. It offers a secure, locally-persistent environment where users can freely express their feelings, track their emotional trends over time, and receive actionable, context-aware recommendations—including emergency escalation to professional psychological services when critical states are detected.

---

## ✨ Core Features

- **Empathetic AI Companion:** A conversational agent trained on CBT and mindfulness principles.
- **Robust Offline Fallback:** Uninterrupted crisis support and chat functionality even without internet connectivity.
- **Dynamic Mood Tracking:** Intuitive daily mood logging using interactive sliders.
- **Visual Analytics Dashboard:** Progress rings and trend charts mapping long-term emotional stability.
- **Smart Psychologist Matching:** An algorithmic recommendation engine that pairs users with the most relevant clinical professionals based on their recent chat history and mood trajectory.
- **Automated Crisis Escalation:** Real-time detection of high-risk keywords, immediately prioritizing emergency intervention workflows.

---

## 🏗️ System Architecture & AI Integration

### System Architecture Summary
- **UI Layer:** Built with React Native and Expo Router for seamless cross-platform navigation. Styled with NativeWind (TailwindCSS) utilizing a custom glassmorphism and modern aesthetic design system.
- **State Management:** Handled globally by Zustand, ensuring synchronized data flow across the Chat, Dashboard, and Matching engine.
- **Persistence:** Local-first architecture utilizing `AsyncStorage` to guarantee privacy and offline availability of sensitive user health logs.

### AI Integration Overview
- **Primary Engine:** Google Gemini 2.5 Flash Lite via REST API. Used for deep conversational context, holistic mood pattern analysis, and generating structured JSON insights.
- **Offline Intelligence:** A deterministic, regex-based fallback engine that guarantees immediate, safe, and contextually appropriate responses during API failures or network outages.

### Technology Stack
- **Framework**: React Native, Expo Router (v56)
- **Styling**: NativeWind (TailwindCSS)
- **State Management**: Zustand, AsyncStorage
- **AI / APIs**: Google Gemini API (`gemini-2.5-flash-lite`), Axios
- **Data Visualization**: `react-native-gifted-charts`, `react-native-svg`

---

## 📱 Screens Overview

1. **Beranda (Home)**: The central hub for daily mood logging, dynamic greetings, and personalized daily activity recommendations.
2. **Chat AI**: The core conversational interface where users interact with the empathetic assistant.
3. **Dashboard**: The analytical view summarizing emotional health metrics, progress bars, and AI-generated session insights.
4. **Psikolog**: A directory of clinical professionals dynamically sorted by a computed "Match Score" based on the user's current psychological needs.

## 🖼️ Screenshots

<div align="center">
<img src="./screenshots/Beranda.png" alt="Beranda" width="220" />
<img src="./screenshots/Chat%20AI.png" alt="Chat AI" width="220" />
<img src="./screenshots/Dashboard.png" alt="Dashboard" width="220" />
<img src="./screenshots/Psikolog.png" alt="Psikolog" width="220" />
</div>

---

## 📂 Project Structure

```text
mindspace-ai/
├── src/
│   ├── app/                # Expo Router screen definitions & layouts
│   │   ├── (tabs)/         # Bottom tab navigation screens
│   │   └── _layout.tsx     # Root layout and web SEO metadata
│   ├── components/         # Reusable UI components (Cards, Buttons, Charts)
│   ├── constants/          # Theme colors, shadows, and string resources
│   ├── services/           # API integration (Gemini service & AI logic)
│   └── stores/             # Zustand state management and models
├── assets/                 # Static images and fonts
├── global.css              # NativeWind global stylesheet
└── tailwind.config.js      # Tailwind theme and plugin configuration
```

---

## 🛠️ Installation Guide

### Prerequisites
- Node.js (v18+)
- npm or yarn
- Expo Go app on your physical device (or an iOS Simulator / Android Emulator)

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd mindspace-ai
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up Environment Variables**:
   See the Environment Setup section below.

4. **Start the Expo server**:
   ```bash
   npm start
   ```
   *Press `i` to open iOS simulator, `a` for Android, or scan the QR code with Expo Go.*

---

## 🔐 Environment Variables

To enable the intelligent Gemini Chat and AI Dashboard Summaries, you must provide your own Gemini API Key.

1. Locate the `.env.example` file in the root directory.
2. Create a new file named `.env` in the root directory.
3. Copy the contents of `.env.example` into `.env` and add your API key:
   ```env
   EXPO_PUBLIC_GEMINI_KEY=your_actual_api_key_here
   ```
4. **Restart Expo with cleared cache** if the server was already running:
   ```bash
   npx expo start -c
   ```

> [!WARNING]
> **NEVER commit your `.env` file!** It contains your secret API keys. The `.gitignore` is already configured to ignore `.env`, but remain vigilant.

---

## ⚠️ Current Limitations (MVP Scope)

MindSpace AI is currently designed and deployed as a **Minimum Viable Product (MVP)** for academic and portfolio demonstration. 

- **UI Placeholders:** Several icons, buttons, and navigation elements are intentionally presented as UI placeholders. These components are included to represent planned functionality and future user flows.
- **Mocked Workflows:** Some interactions currently display local mock behavior instead of complete backend-driven workflows.
- **Prototype Features:** Psychologist booking, emergency escalation, and long-term analytics remain prototype implementations.

**Note:** This does *not* affect the demonstration of the primary core system features, which are fully functional locally:
- ✅ AI Chat 
- ✅ Mood Tracking 
- ✅ Dashboard Analytics 
- ✅ Smart Matching 
- ✅ Crisis Escalation

---

## 🗺️ Future Development Roadmap

As the project scales beyond its current MVP state, the following architecture and feature enhancements are planned:

- [ ] **Real Psychologist Booking System:** Integration with telehealth scheduling APIs.
- [ ] **Authentication & Security:** Secure OAuth and JWT-based user authentication.
- [ ] **Cloud Database Integration:** Migrating from local `AsyncStorage` to a secure cloud database (e.g., Firebase, Supabase) for cross-device synchronization.
- [ ] **User Profile System:** Allowing granular control over privacy, preferences, and personal health data.
- [ ] **Session History Synchronization:** Backing up and restoring chat and mood histories securely.
- [ ] **Real Emergency Support Integration:** Direct API hooks to local emergency responders and suicide prevention hotlines.
- [ ] **Advanced AI Emotion Analysis:** Multi-modal analysis including voice tone and typing cadence.
- [ ] **Personalized Recommendations:** Expanding the recommendation engine to include localized wellness activities, articles, and community support groups.
