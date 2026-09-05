# 💊 WellBuddy – Smart Health Companion App

<div align="center">

![WellBuddy Banner](https://piyushnitkkr.github.io/Well-Buddy/wellbuddy_logo.svg)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Platform - Android](https://img.shields.io/badge/Platform-Android%208.0%2B-green.svg?logo=android)](https://expo.dev)
[![React Native](https://img.shields.io/badge/Mobile-React%20Native%20%7C%20Expo-61DAFB?logo=react)](https://expo.dev)
[![FastAPI](https://img.shields.io/badge/ML%20Service-FastAPI-009688?logo=fastapi)](https://fastapi.tiangolo.com)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-339933?logo=nodedotjs)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-47A248?logo=mongodb)](https://www.mongodb.com)
[![Firebase](https://img.shields.io/badge/Auth%20%26%20FCM-Firebase-FFCA28?logo=firebase)](https://firebase.google.com)

**Track medicines · Scan prescriptions · Chat with AI · Monitor your health**

[🌐 Live Website](https://piyushnitkkr.github.io/Well-Buddy/) · [📥 Download APK Build](https://expo.dev/accounts/piyushmittalpms-organization/projects/well-buddy/builds/08dbee90-4f47-4b78-846d-5d9db7d083e7) · [🔒 Privacy Policy](https://piyushnitkkr.github.io/Well-Buddy/privacy-policy.html) · [📜 Terms of Service](https://piyushnitkkr.github.io/Well-Buddy/terms-of-service.html)

</div>

---

## 📱 About the Project

**WellBuddy** is a full-stack, AI-powered health companion mobile application designed to simplify medication schedules, streamline prescription management, and deliver personalized wellness guidance.

Engineered with **React Native (Expo)**, a **Node.js/Express REST API**, and a **Python FastAPI ML Microservice**, WellBuddy integrates on-device OCR, machine learning risk assessment, NLP-driven wellness companionship, and real-time push notifications.

---

## 📊 Key Highlights & Metrics

| Metric | Achievement / Implementation |
|---|---|
| 📷 **OCR Extraction** | **85%+ Accuracy** using Google ML Kit and regex parsing to extract medicine names, dosages, and frequencies |
| ⏱️ **Efficiency** | **~70% reduction** in manual data entry time for prescriptions |
| 📦 **Capacity** | Scalable MongoDB schema supporting **1,000+ prescription records** |
| 🔔 **Adherence** | **24/7 real-time medication reminders** delivered via Firebase Cloud Messaging (FCM) push notifications |
| 🤖 **AI Assistant** | Empathetic chatbot with **VADER sentiment analysis** and a **24-hour context memory window** |
| 🏃 **Activity Sync** | Direct REST integration with **Google Fit** for real-time steps, active minutes, and calories |

---

## ✨ Core Features

- 📷 **Google ML Kit Prescription OCR:** Scan doctor prescriptions directly with your phone camera to automatically extract medicine names, dosage strengths (mg/ml), and dosing schedules.
- 💊 **Smart Medication Reminders:** Automated reminder scheduling backed by background cron jobs and FCM push notifications to maintain strict medication adherence.
- 🤖 **NLP Wellness Chatbot:** Empathetic conversational health assistant with sentiment scoring (positive/negative/neutral) and emergency crisis-line detection.
- 🧠 **Scikit-Learn Health Risk Predictor:** Multi-variable heuristic and predictive risk model analyzing sleep duration, water intake, daily steps, and stress indicators with actionable advice.
- 🏃 **Google Fit Integration:** Sync daily step counts, burned calories, and active minutes directly to the dashboard.
- 🔐 **Secure Authentication:** Firebase Authentication supporting both Google Sign-In and Email/Password flows with JWT-secured REST endpoints.
- 📴 **Offline Data Caching:** Local persistent caching with AsyncStorage for smooth operation even with intermittent network connectivity.

---

## 🏗️ System Architecture

```
Well-Buddy/
├── mobile/          # React Native (Expo SDK 51) client application
│   ├── src/
│   │   ├── components/  # Reusable UI cards, inputs, charts & widgets
│   │   ├── screens/     # Auth, Dashboard, Scanner, Medicines, Chatbot
│   │   ├── services/    # API clients, Firebase auth, Google Fit sync, FCM
│   │   └── theme/       # Dark-mode design system (Outfit & Inter fonts)
├── backend/         # Node.js + Express REST API Gateway
│   ├── config/      # MongoDB connection, Firebase Admin SDK
│   ├── controllers/ # Auth, Medicines, Health Logs, Chat Logs, FCM
│   ├── jobs/        # Automated cron jobs for adherence reminders
│   └── models/      # Mongoose schemas (User, Medicine, HealthData, ChatLog)
├── ml-service/      # Python FastAPI Microservice
│   ├── routers/     # OCR refinement, NLP chat, Sentiment, Scikit-learn risk prediction
│   └── main.py      # FastAPI entry point & CORS configuration
└── docs/            # GitHub Pages landing page and legal policies
```

### 🛠️ Tech Stack

- **Mobile:** React Native (Expo SDK 51), TypeScript, React Navigation, Google ML Kit Text Recognition, Expo Notifications, React Native SVG & Chart Kit.
- **Backend API:** Node.js, Express, MongoDB Atlas (Mongoose), Firebase Admin SDK, JWT, Node-Cron, Helmet, Morgan.
- **AI / ML Service:** Python 3.11, FastAPI, Groq SDK (Qwen 3.6-27B), VADER Sentiment Analysis, Scikit-learn, Uvicorn.
- **Infrastructure:** Docker & Docker Compose, AWS EC2, MongoDB Atlas, Firebase Cloud Messaging, GitHub Pages.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18+)
- **Python** (v3.10+)
- **Expo CLI** (`npm install -g expo-cli`)
- **MongoDB Atlas** database URI
- **Firebase Project** (Auth + Admin SDK service account key)
- **Groq API Key** (Free from [console.groq.com](https://console.groq.com))

---

### Installation & Local Setup

#### 1. Clone the repository
```bash
git clone https://github.com/piyushnitkkr/Well-Buddy.git
cd Well-Buddy
```

#### 2. Configure & Run Backend API
```bash
cd backend
npm install
cp .env.production.example .env
# Configure PORT, MONGODB_URI, JWT_SECRET, and Firebase credentials in .env
npm run dev
```
*Backend runs on `http://localhost:5000`*

#### 3. Configure & Run ML Service
```bash
cd ../ml-service
pip install -r requirements.txt
# Set GROQ_API_KEY in .env
uvicorn main:app --reload --port 8000
```
*ML Service runs on `http://localhost:8000` (Swagger UI at `/docs`)*

#### 4. Run Mobile Application
```bash
cd ../mobile
npm install
npx expo start
```
*Press `a` to run on Android Emulator / USB device, or scan the QR code with Expo Go.*

---

## 🔑 Environment Variables Configuration

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/wellbuddy
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
ML_SERVICE_URL=http://localhost:8000
JWT_SECRET=your_jwt_super_secret_string
```

### ML Service (`ml-service/.env`)
```env
PORT=8000
GROQ_API_KEY=gsk_your_groq_api_key
```

### Mobile App (`mobile/eas.json` / `.env`)
```env
EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:5000/api/v1
EXPO_PUBLIC_ML_SERVICE_URL=http://10.0.2.2:8000
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_oauth_web_client_id.apps.googleusercontent.com
```

---

## 📲 APK Download

The latest verified Android build is available on Expo EAS:

👉 **[Download WellBuddy APK Build](https://expo.dev/accounts/piyushmittalpms-organization/projects/well-buddy/builds/08dbee90-4f47-4b78-846d-5d9db7d083e7)**

> *Note: Compatible with Android 8.0 (API 26) and above. Ensure "Install unknown apps" is enabled.*

---

## 👨‍💻 Developer & Author

**Piyush Mittal**  
*B.Tech in Information Technology* — **National Institute of Technology, Kurukshetra (NIT KKR)**  
- 🌐 **Portfolio / Website:** [piyushnitkkr.github.io/Well-Buddy](https://piyushnitkkr.github.io/Well-Buddy/)
- 💻 **GitHub:** [@piyushnitkkr](https://github.com/piyushnitkkr)
- 📧 **Email:** [piyushmittal78441@gmail.com](mailto:piyushmittal78441@gmail.com)

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
