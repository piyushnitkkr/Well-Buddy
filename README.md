# 💊 WellBuddy – AI-Powered Health Companion

<div align="center">

![WellBuddy Banner](https://piyushnitkkr.github.io/Well-Buddy/)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Android](https://img.shields.io/badge/Platform-Android-green.svg)](https://expo.dev)
[![Expo](https://img.shields.io/badge/Built%20with-Expo-000020?logo=expo)](https://expo.dev)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi)](https://fastapi.tiangolo.com)
[![AI](https://img.shields.io/badge/AI-Llama%203.3%2070B%20%7C%20Llama%204%20Scout-blueviolet)](https://groq.com)

**Track medicines · Scan prescriptions · Chat with AI · Monitor your health**

[🌐 Website](https://piyushnitkkr.github.io/Well-Buddy/) · [📥 Download APK](https://expo.dev/accounts/piyushmittalpms-organization/projects/well-buddy/builds/ec8eb46e-1409-4b7e-b579-a22ae06bae25) · [🔒 Privacy Policy](https://piyushnitkkr.github.io/Well-Buddy/privacy-policy.html)

</div>

---

## 📱 About

WellBuddy is a full-stack AI-powered health companion mobile app built with **React Native (Expo)**. It helps users track their daily medicines, scan prescriptions using AI-powered OCR, log health metrics, and get wellness support through an AI chatbot — all in one beautiful, dark-themed app.

---

## ✨ Features

| Feature | Description |
|---|---|
| 💊 **Medicine Reminders** | Daily recurring notifications at custom time slots |
| 📷 **Prescription Scanner** | AI OCR using Llama 4 Scout to extract medicine details |
| 🤖 **AI Health Chat** | Empathetic wellness chatbot powered by Llama 3.3 70B |
| 📊 **Health Dashboard** | Track mood, sleep, water intake, stress & steps |
| 🏃 **Google Fit Sync** | Sync step count, calories, and activity data |
| 🧠 **AI Risk Insights** | Personalized health risk predictions via ML model |
| 🔐 **Secure Auth** | Firebase Authentication (Google + Email/Password) |
| 📴 **Offline Support** | Local caching for dashboard data |

---

## 🏗️ Architecture

```
Well-Buddy/
├── mobile/          # React Native (Expo) app
├── backend/         # Node.js + Express REST API
├── ml-service/      # Python FastAPI AI/ML service
└── docs/            # GitHub Pages website
```

### Tech Stack

**Mobile:** React Native · Expo · TypeScript · React Navigation · Expo Notifications

**Backend:** Node.js · Express · MongoDB Atlas · Firebase Admin SDK · JWT

**ML Service:** Python · FastAPI · Groq SDK · Llama 3.3 70B · Llama 4 Scout · VADER Sentiment

**Infrastructure:** Railway (backend + ML) · MongoDB Atlas · Firebase · GitHub Pages

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Python 3.10+
- Expo CLI (`npm install -g expo-cli`)
- EAS CLI (`npm install -g eas-cli`)
- MongoDB Atlas account
- Firebase project
- Groq API key (free at [console.groq.com](https://console.groq.com))

### 1. Clone the repository
```bash
git clone https://github.com/piyushnitkkr/Well-Buddy.git
cd Well-Buddy
```

### 2. Setup Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in your values
npm run dev
```

### 3. Setup ML Service
```bash
cd ml-service
pip install -r requirements.txt
cp .env.example .env   # fill in GROQ_API_KEY, GEMINI_API_KEY
uvicorn main:app --reload --port 8000
```

### 4. Setup Mobile App
```bash
cd mobile
npm install
npx expo start
```

---

## 🔑 Environment Variables

### Backend (`backend/.env`)
```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY=your_firebase_private_key
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
ML_SERVICE_URL=http://localhost:8000
JWT_SECRET=your_jwt_secret
```

### ML Service (`ml-service/.env`)
```
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key  # for OCR fallback
PORT=8000
```

### Mobile (`mobile/.env`)
```
EXPO_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
EXPO_PUBLIC_ML_SERVICE_URL=http://localhost:8000
```

---

## 📲 Download

**Android APK:** [Download v1.0.0](https://expo.dev/accounts/piyushmittalpms-organization/projects/well-buddy/builds/ec8eb46e-1409-4b7e-b579-a22ae06bae25)

> Enable "Install from unknown sources" in Android Settings before installing.

---

## 📄 Legal

- [Privacy Policy](https://piyushnitkkr.github.io/Well-Buddy/privacy-policy.html)
- [Terms of Service](https://piyushnitkkr.github.io/Well-Buddy/terms-of-service.html)

---

## 👨‍💻 Developer

**Piyush Nitkkr**
📧 wellbuddy.app@yahoo.com

---

## 📝 License

This project is licensed under the MIT License.
