# 🏥 Smart Health Companion

> A production-ready, Play Store–ready mobile healthcare application built with React Native (Expo) — featuring AI-powered mental health support, medicine reminders, OCR prescription scanning, health risk predictions, and Google Fit integration. **100% free tools and services.**

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-Expo-blue?logo=expo" />
  <img src="https://img.shields.io/badge/Backend-Node.js_+_Express-green?logo=nodedotjs" />
  <img src="https://img.shields.io/badge/ML-Python_FastAPI-yellow?logo=python" />
  <img src="https://img.shields.io/badge/Database-MongoDB_Atlas-brightgreen?logo=mongodb" />
  <img src="https://img.shields.io/badge/Auth-Firebase-orange?logo=firebase" />
  <img src="https://img.shields.io/badge/Platform-Android-blue?logo=android" />
  <img src="https://img.shields.io/badge/License-MIT-lightgrey" />
</p>

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [System Architecture](#-system-architecture)
- [Features Breakdown](#-features-breakdown)
- [Phase-wise Development Plan](#-phase-wise-development-plan)
- [Project Structure](#-project-structure)
- [API Design](#-api-design)
- [Database Schema](#-database-schema)
- [ML Implementation](#-ml-implementation)
- [Google Fit Integration](#-google-fit-integration)
- [Notifications System](#-notifications-system)
- [Setup Instructions](#-setup-instructions)
- [Deployment](#-deployment)
- [Challenges & Solutions](#-challenges--solutions)
- [Future Enhancements](#-future-enhancements)

---

## 📌 Project Overview

### Problem Statement

Millions of people struggle daily with:
- **Medication adherence** — forgetting to take prescribed medicines on time
- **Mental health awareness** — lack of accessible, judgment-free emotional support
- **Health record chaos** — physical prescriptions are lost, illegible, or hard to track
- **Fragmented health data** — fitness data, mood logs, and medical history exist in silos
- **Preventive care gaps** — most users have no visibility into early health risk signals

Existing healthcare apps are either too expensive, require hospital integrations, or demand paid API subscriptions — making them inaccessible to the average user.

### Solution

**Smart Health Companion** is an all-in-one, offline-capable mobile health assistant that:
- Reminds users to take their medicines with intelligent push notifications
- Provides an empathetic AI chatbot for mental wellness check-ins
- Scans and digitizes physical prescriptions using on-device OCR
- Predicts basic health risks using lightweight ML models
- Syncs real-time fitness data from Google Fit

All features are built using **free-tier services only**, making it accessible and deployable at zero infrastructure cost.

### Key Features

| Feature | Technology | Cost |
|---|---|---|
| 🧠 Mental Health Chatbot | Python FastAPI + NLTK/VADER | Free |
| 💊 Medicine Reminder | FCM + Node.js Scheduler | Free |
| 📷 Prescription Scanner | Google ML Kit (On-device) | Free |
| 📊 Health Insights Dashboard | Scikit-learn + FastAPI | Free |
| ⌚ Google Fit Integration | Google Fitness REST API | Free |
| 🔐 Authentication | Firebase Auth | Free |
| 🗄️ Database | MongoDB Atlas (512MB) | Free |
| ☁️ Backend Hosting | Render / Railway | Free |

---

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    REACT NATIVE (EXPO) APP                      │
│                                                                 │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌───────────┐   │
│  │  Chatbot  │  │ Medicine  │  │    OCR    │  │  Google   │   │
│  │   Screen  │  │ Reminder  │  │  Scanner  │  │    Fit    │   │
│  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘   │
│        │              │              │              │          │
│        └──────────────┴──────────────┴──────────────┘          │
│                              │                                  │
│                    ┌─────────▼─────────┐                       │
│                    │   Axios / Fetch   │                        │
│                    │   (HTTP Client)   │                        │
│                    └─────────┬─────────┘                       │
└──────────────────────────────┼──────────────────────────────────┘
                               │ REST API
           ┌───────────────────┼───────────────────┐
           │                   │                   │
           ▼                   ▼                   ▼
┌─────────────────┐  ┌─────────────────┐  ┌───────────────────┐
│  NODE.JS API    │  │  PYTHON FASTAPI  │  │  FIREBASE SERVICES│
│  (Express)      │  │  (ML Service)   │  │                   │
│                 │  │                 │  │  ┌─────────────┐  │
│  • Auth routes  │  │  • /predict     │  │  │ Firebase    │  │
│  • User routes  │  │  • /chat        │  │  │ Auth (JWT)  │  │
│  • Medicine API │  │  • /sentiment   │  │  └─────────────┘  │
│  • Health API   │  │                 │  │  ┌─────────────┐  │
│  • FCM trigger  │  │  Scikit-learn   │  │  │ FCM Push    │  │
│                 │  │  NLTK / VADER   │  │  │ Notifications│ │
└────────┬────────┘  └────────┬────────┘  │  └─────────────┘  │
         │                    │           └───────────────────┘
         ▼                    ▼
┌─────────────────────────────────────┐
│        MONGODB ATLAS (Free Tier)    │
│                                     │
│  Collections:                       │
│  • users        • medicines         │
│  • health_data  • chat_logs         │
│  • reminders    • ocr_records       │
└─────────────────────────────────────┘

         ┌────────────────────────────────┐
         │       GOOGLE SERVICES          │
         │                                │
         │  • Google ML Kit (On-device)   │
         │  • Google Fitness REST API     │
         │  • Google Sign-In (OAuth2)     │
         └────────────────────────────────┘
```

### Data Flow Summary

```
User Action
    │
    ▼
React Native App
    │
    ├──► Firebase Auth ──────────────────► JWT Token
    │
    ├──► Node.js Backend (Express) ──────► MongoDB Atlas
    │         │
    │         └──► FCM (Firebase) ───────► Push Notification
    │
    ├──► FastAPI ML Service ─────────────► Prediction / Chat Response
    │
    ├──► Google ML Kit (on-device) ──────► OCR Text (No network needed)
    │
    └──► Google Fitness API ─────────────► Steps / Calories / Activity
```

---

## 📱 Features Breakdown

### 🧠 1. Mental Health Chatbot

The chatbot uses a combination of rule-based NLP and sentiment analysis to simulate an empathetic mental wellness assistant.

**How it works:**
1. User types a message in the chat UI
2. Message is sent to the FastAPI `/chat` endpoint
3. VADER (Valence Aware Dictionary and sEntiment Reasoner) analyzes the sentiment score
4. A rule-based intent classifier maps keywords to emotional categories (anxious, sad, overwhelmed, happy)
5. A pre-defined response template system generates empathetic, context-aware replies
6. Chat history is stored in MongoDB for session continuity

**Mood Detection Categories:**
- 😊 Positive (score > 0.5) → Affirmative responses
- 😐 Neutral (-0.5 to 0.5) → Gentle check-in prompts
- 😔 Negative (< -0.5) → Supportive, de-escalation responses
- 🚨 Crisis keywords detected → Emergency resource suggestions

**Key Libraries:** `nltk`, `vaderSentiment`, `transformers` (optional upgrade)

---

### 💊 2. Medicine Reminder System

A fully automated reminder engine that sends push notifications at user-defined medication times.

**How it works:**
1. User adds a medicine with name, dosage, frequency, and time(s)
2. Data is stored in MongoDB with a `nextReminderAt` timestamp
3. A Node.js cron job (`node-cron`) runs every minute to check due reminders
4. When a reminder is due, the backend sends an FCM push notification to the user's device
5. User marks the medicine as taken/skipped in the app
6. The `nextReminderAt` is recalculated based on frequency (daily, twice daily, weekly)

**Notification Payload:**
```json
{
  "title": "💊 Medicine Reminder",
  "body": "Time to take Paracetamol 500mg",
  "data": { "medicineId": "abc123", "screen": "MedicineReminder" }
}
```

---

### 📷 3. Prescription Scanner (OCR)

Uses **Google ML Kit's Text Recognition API** — fully on-device, no internet required, and completely free.

**How it works:**
1. User opens the scanner and captures/selects a prescription photo
2. `expo-camera` captures the image
3. The image is passed to `@react-native-ml-kit/text-recognition`
4. ML Kit processes the image on-device and returns extracted text blocks
5. A regex-based parser extracts medicine names, dosages, and frequencies from the raw text
6. The parsed data is auto-filled into the Medicine Reminder form for quick addition
7. Full OCR records are saved to MongoDB for history

**Parsing Logic (example):**
```
Raw OCR Text: "Tab. Amoxicillin 500mg - 1-0-1 for 7 days"
Parsed Output:
  medicine: "Amoxicillin"
  dosage: "500mg"
  frequency: "twice daily"
  duration: "7 days"
```

---

### 📊 4. Health Insights Dashboard

A lightweight ML pipeline that predicts basic health risk levels based on user-reported data.

**Prediction Models:**
| Model | Input Features | Output |
|---|---|---|
| Stress Risk | Sleep hours, mood score, activity level | Low / Medium / High |
| Hydration Risk | Water intake logs, activity level | Risk level + tip |
| BMI Classifier | Height, weight | Underweight / Normal / Overweight / Obese |
| Activity Risk | Steps, active minutes, rest days | Sedentary / Active / Overactive |

**How it works:**
1. User logs daily health entries (sleep, water, mood, meals)
2. App sends the data to FastAPI `/predict` endpoint
3. Pre-trained Scikit-learn models (Random Forest / Logistic Regression) return risk predictions
4. Dashboard renders color-coded risk cards and trend charts using `react-native-chart-kit`

---

### ⌚ 5. Google Fit Integration

Syncs real-time fitness data directly from the user's Google Fit account.

**Data Points Fetched:**
- 🚶 Step count (daily/weekly)
- 🔥 Calories burned
- ❤️ Heart rate (if available from wearable)
- 🏃 Active minutes
- 😴 Sleep duration

**How it works:**
1. User authenticates with Google Sign-In via `expo-auth-session`
2. OAuth2 token with `fitness.activity.read` scope is obtained
3. App calls Google Fitness REST API with the token
4. Data is stored locally and synced to MongoDB
5. Fitness data feeds into the ML health predictions

---

## 🚀 Phase-wise Development Plan

### Phase 1: Project Setup & Authentication (Week 1–2)

**Goals:**
- Bootstrap project structure
- Set up all services and environments
- Implement user authentication

**Tasks:**
- [ ] Initialize Expo project with TypeScript template
- [ ] Set up Node.js + Express backend
- [ ] Initialize FastAPI ML service
- [ ] Configure MongoDB Atlas cluster and connect via Mongoose
- [ ] Set up Firebase project (Auth + FCM)
- [ ] Implement Firebase Email/Password + Google Sign-In
- [ ] Build Login, Register, and Onboarding screens
- [ ] Implement JWT middleware on Node.js backend
- [ ] Set up React Navigation (Stack + Bottom Tabs)
- [ ] Configure environment variables (`.env`)

**Expected Output:**
- Working authentication flow (Register → Login → Home)
- Secure JWT-protected API routes
- Connected MongoDB Atlas database

---

### Phase 2: Medicine Reminder System (Week 3–4)

**Goals:**
- Full CRUD for medicines
- Automated push notification reminders

**Tasks:**
- [ ] Create `Medicine` MongoDB schema
- [ ] Build REST APIs: POST/GET/PUT/DELETE `/api/medicines`
- [ ] Build Add Medicine screen with form validation
- [ ] Build Medicine List screen with status indicators
- [ ] Integrate `expo-notifications` for local fallback notifications
- [ ] Set up Firebase Cloud Messaging on backend
- [ ] Implement `node-cron` scheduler for reminder checks
- [ ] Build "Mark as Taken / Skipped" interaction
- [ ] Handle notification deep-linking to Medicine screen
- [ ] Add medicine adherence history view

**Expected Output:**
- Users can add medicines with custom schedules
- Push notifications arrive reliably at scheduled times
- Adherence tracking is visible on the dashboard

---

### Phase 3: Prescription Scanner (Week 5–6)

**Goals:**
- On-device OCR using Google ML Kit
- Auto-populate medicine form from scanned text

**Tasks:**
- [ ] Install `@react-native-ml-kit/text-recognition`
- [ ] Set up `expo-camera` with permission handling
- [ ] Build Scanner screen with camera preview and capture button
- [ ] Implement image-to-text pipeline
- [ ] Write regex parser for medicine name, dosage, frequency extraction
- [ ] Build confirmation screen to review parsed data before saving
- [ ] Add gallery image picker as fallback
- [ ] Store OCR history in MongoDB
- [ ] Handle low-quality image errors gracefully

**Expected Output:**
- Users can scan physical prescriptions
- Parsed data pre-fills the medicine form
- Scanner works fully offline

---

### Phase 4: Health Insights Dashboard (ML) (Week 7–9)

**Goals:**
- Daily health logging
- ML-based risk predictions
- Visual charts and insights

**Tasks:**
- [ ] Create `HealthData` MongoDB schema
- [ ] Build daily health log form (sleep, water, mood, steps)
- [ ] Set up FastAPI ML service with Scikit-learn
- [ ] Collect/generate training data for stress, BMI, activity models
- [ ] Train and serialize models with `joblib`
- [ ] Implement `/predict` endpoint in FastAPI
- [ ] Build Dashboard UI with `react-native-chart-kit`
- [ ] Render risk cards with color-coded indicators
- [ ] Add weekly trend line charts
- [ ] Connect Node.js backend to ML service (proxy or direct call)

**Expected Output:**
- Users can log daily health data
- ML predictions display as risk scores with recommendations
- Weekly trends visible on dashboard

---

### Phase 5: Mental Health Chatbot (Week 10–11)

**Goals:**
- NLP-based mood detection
- Empathetic chat responses
- Chat history persistence

**Tasks:**
- [ ] Implement VADER sentiment analysis in FastAPI
- [ ] Build intent classifier with keyword mapping
- [ ] Design response template library (categorized by mood)
- [ ] Add crisis keyword detection with safety resources
- [ ] Build Chat UI screen (bubble-style messages)
- [ ] Implement `/chat` API endpoint
- [ ] Store chat history in MongoDB
- [ ] Add mood tracking from chat sessions to health dashboard
- [ ] Implement "How are you feeling today?" daily prompt

**Expected Output:**
- Working chatbot with mood-aware responses
- Crisis detection with helpline suggestions
- Chat history viewable per session

---

### Phase 6: Google Fit Integration (Week 12–13)

**Goals:**
- OAuth2 Google Sign-In
- Real-time fitness data sync

**Tasks:**
- [ ] Enable Google Fitness API in Google Cloud Console
- [ ] Configure OAuth2 credentials for Android
- [ ] Implement `expo-auth-session` Google Sign-In flow
- [ ] Fetch steps, calories, active minutes from Fitness REST API
- [ ] Sync fitness data to MongoDB
- [ ] Display fitness metrics on Health Dashboard
- [ ] Feed Google Fit data into ML predictions
- [ ] Add manual entry fallback if Fit is not connected

**Expected Output:**
- Google Fit connected and syncing
- Steps and calories visible on dashboard
- Fitness data improving ML prediction accuracy

---

### Phase 7: UI/UX Polish & Optimization (Week 14–15)

**Goals:**
- Production-quality UI
- Performance optimization
- Accessibility

**Tasks:**
- [ ] Apply consistent design system (colors, typography, spacing)
- [ ] Add loading skeletons for async data
- [ ] Implement error boundaries and fallback UI
- [ ] Add haptic feedback for key interactions
- [ ] Optimize FlatList performance (keyExtractor, memo)
- [ ] Add dark mode support
- [ ] Implement offline mode with AsyncStorage caching
- [ ] Add onboarding tutorial (first-time users)
- [ ] Write unit tests for critical components
- [ ] Profile and fix render performance bottlenecks

**Expected Output:**
- Polished, performant UI
- Graceful error handling
- Accessible to screen reader users

---

### Phase 8: Deployment & Play Store Release (Week 16)

**Goals:**
- Build production APK/AAB
- Publish to Google Play Store

**Tasks:**
- [ ] Configure `app.json` with production settings
- [ ] Set up EAS Build for cloud builds
- [ ] Generate signed AAB with EAS
- [ ] Deploy Node.js backend to Render (free tier)
- [ ] Deploy FastAPI ML service to Railway / Render
- [ ] Set up MongoDB Atlas production cluster
- [ ] Configure production environment variables
- [ ] Create Play Store listing with screenshots and description
- [ ] Submit for review

**Expected Output:**
- App live on Google Play Store
- Backend and ML service running in production

---

## 📂 Project Structure

```
smart-health-companion/
│
├── mobile/                          # React Native (Expo) App
│   ├── app.json                     # Expo app configuration
│   ├── App.js                       # Root component, navigation setup
│   ├── babel.config.js
│   ├── package.json
│   ├── .env                         # API URLs, Firebase config
│   │
│   ├── assets/                      # Images, icons, fonts
│   │   ├── icons/
│   │   └── images/
│   │
│   ├── src/
│   │   ├── navigation/
│   │   │   ├── AppNavigator.js      # Root navigator (Auth vs Main)
│   │   │   ├── AuthNavigator.js     # Login / Register / Onboarding stack
│   │   │   ├── MainNavigator.js     # Bottom tab navigator
│   │   │   └── HomeStack.js         # Nested stack for Home tab
│   │   │
│   │   ├── screens/
│   │   │   ├── auth/
│   │   │   │   ├── LoginScreen.js
│   │   │   │   ├── RegisterScreen.js
│   │   │   │   └── OnboardingScreen.js
│   │   │   ├── home/
│   │   │   │   └── HomeScreen.js
│   │   │   ├── medicines/
│   │   │   │   ├── MedicineListScreen.js
│   │   │   │   ├── AddMedicineScreen.js
│   │   │   │   └── MedicineDetailScreen.js
│   │   │   ├── scanner/
│   │   │   │   ├── ScannerScreen.js
│   │   │   │   └── ScanConfirmScreen.js
│   │   │   ├── chatbot/
│   │   │   │   └── ChatScreen.js
│   │   │   ├── dashboard/
│   │   │   │   ├── DashboardScreen.js
│   │   │   │   └── HealthLogScreen.js
│   │   │   └── profile/
│   │   │       └── ProfileScreen.js
│   │   │
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Button.js
│   │   │   │   ├── Input.js
│   │   │   │   ├── Card.js
│   │   │   │   ├── Loader.js
│   │   │   │   └── Avatar.js
│   │   │   ├── medicines/
│   │   │   │   ├── MedicineCard.js
│   │   │   │   └── ReminderBadge.js
│   │   │   ├── chatbot/
│   │   │   │   ├── ChatBubble.js
│   │   │   │   └── TypingIndicator.js
│   │   │   └── dashboard/
│   │   │       ├── RiskCard.js
│   │   │       ├── StepsWidget.js
│   │   │       └── MoodChart.js
│   │   │
│   │   ├── services/
│   │   │   ├── api.js               # Axios instance with interceptors
│   │   │   ├── authService.js       # Firebase Auth wrapper
│   │   │   ├── medicineService.js   # Medicine API calls
│   │   │   ├── chatService.js       # Chatbot API calls
│   │   │   ├── mlService.js         # FastAPI ML calls
│   │   │   ├── googleFitService.js  # Fitness API calls
│   │   │   └── notificationService.js # FCM setup & token management
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useMedicines.js
│   │   │   ├── useHealthData.js
│   │   │   └── useGoogleFit.js
│   │   │
│   │   ├── context/
│   │   │   ├── AuthContext.js
│   │   │   └── ThemeContext.js
│   │   │
│   │   ├── utils/
│   │   │   ├── dateHelpers.js
│   │   │   ├── prescriptionParser.js  # OCR text → structured data
│   │   │   ├── validators.js
│   │   │   └── constants.js
│   │   │
│   │   └── theme/
│   │       ├── colors.js
│   │       ├── typography.js
│   │       └── spacing.js
│
├── backend/                         # Node.js + Express API
│   ├── server.js                    # Entry point
│   ├── package.json
│   ├── .env                         # Secrets (MongoDB URI, FCM key, etc.)
│   │
│   ├── config/
│   │   ├── db.js                    # MongoDB connection
│   │   ├── firebase.js              # Firebase Admin SDK init
│   │   └── constants.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── medicineRoutes.js
│   │   ├── healthRoutes.js
│   │   └── notificationRoutes.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── medicineController.js
│   │   ├── healthController.js
│   │   └── notificationController.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Medicine.js
│   │   ├── HealthData.js
│   │   ├── ChatLog.js
│   │   └── OcrRecord.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js        # Firebase JWT verification
│   │   ├── errorHandler.js
│   │   └── rateLimiter.js
│   │
│   ├── services/
│   │   ├── fcmService.js            # FCM push notification sender
│   │   └── mlProxyService.js        # Proxy calls to FastAPI
│   │
│   └── jobs/
│       └── reminderJob.js           # node-cron reminder scheduler
│
└── ml-service/                      # Python FastAPI ML Microservice
    ├── main.py                      # FastAPI app entry point
    ├── requirements.txt
    ├── .env
    │
    ├── routers/
    │   ├── chat.py                  # Chatbot endpoint
    │   ├── predict.py               # Health prediction endpoint
    │   └── sentiment.py             # Sentiment analysis endpoint
    │
    ├── models/
    │   ├── stress_model.pkl         # Serialized Scikit-learn model
    │   ├── bmi_model.pkl
    │   └── activity_model.pkl
    │
    ├── services/
    │   ├── chatbot_service.py       # NLP logic, VADER, response templates
    │   ├── prediction_service.py    # Load models, run inference
    │   └── sentiment_service.py     # Standalone sentiment scorer
    │
    ├── training/
    │   ├── train_stress.py
    │   ├── train_bmi.py
    │   └── generate_data.py         # Synthetic training data generator
    │
    └── utils/
        ├── response_templates.py    # Chatbot reply library
        └── preprocessor.py          # Feature engineering helpers
```

---

## 🔌 API Design

### Base URL
```
Production:  https://smart-health-api.onrender.com/api/v1
ML Service:  https://smart-health-ml.onrender.com
Local:       http://localhost:5000/api/v1
```

### Authentication Headers
```http
Authorization: Bearer <firebase_jwt_token>
Content-Type: application/json
```

---

### Auth Routes

#### Register User
```http
POST /api/v1/auth/register
```
```json
// Request
{
  "uid": "firebase_uid_string",
  "name": "John Doe",
  "email": "john@example.com",
  "age": 28,
  "gender": "male"
}

// Response 201
{
  "success": true,
  "user": {
    "_id": "mongo_object_id",
    "uid": "firebase_uid_string",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Get Current User
```http
GET /api/v1/auth/me
Authorization: Bearer <token>
```
```json
// Response 200
{
  "success": true,
  "user": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "age": 28,
    "fcmToken": "device_token"
  }
}
```

---

### Medicine Routes

#### Add Medicine
```http
POST /api/v1/medicines
Authorization: Bearer <token>
```
```json
// Request
{
  "name": "Amoxicillin",
  "dosage": "500mg",
  "frequency": "twice_daily",
  "times": ["08:00", "20:00"],
  "startDate": "2024-01-15",
  "endDate": "2024-01-22",
  "notes": "Take after food",
  "fromOcr": true
}

// Response 201
{
  "success": true,
  "medicine": {
    "_id": "med_id",
    "name": "Amoxicillin",
    "dosage": "500mg",
    "nextReminderAt": "2024-01-15T08:00:00.000Z"
  }
}
```

#### Get All Medicines
```http
GET /api/v1/medicines
Authorization: Bearer <token>
```
```json
// Response 200
{
  "success": true,
  "count": 3,
  "medicines": [
    {
      "_id": "...",
      "name": "Amoxicillin",
      "dosage": "500mg",
      "frequency": "twice_daily",
      "adherenceRate": 0.85,
      "nextReminderAt": "2024-01-16T08:00:00.000Z",
      "isActive": true
    }
  ]
}
```

#### Mark Medicine as Taken
```http
PATCH /api/v1/medicines/:id/taken
Authorization: Bearer <token>
```
```json
// Request
{ "status": "taken" }   // or "skipped"

// Response 200
{
  "success": true,
  "message": "Marked as taken",
  "nextReminderAt": "2024-01-16T08:00:00.000Z"
}
```

#### Update Medicine
```http
PUT /api/v1/medicines/:id
Authorization: Bearer <token>
```

#### Delete Medicine
```http
DELETE /api/v1/medicines/:id
Authorization: Bearer <token>
```

---

### Health Data Routes

#### Log Daily Health Entry
```http
POST /api/v1/health/log
Authorization: Bearer <token>
```
```json
// Request
{
  "date": "2024-01-15",
  "sleepHours": 7.5,
  "waterIntakeLiters": 2.1,
  "moodScore": 6,
  "stressLevel": 4,
  "steps": 8234,
  "caloriesBurned": 320,
  "weight": 72.5
}

// Response 201
{
  "success": true,
  "healthLog": { ... },
  "predictions": {
    "stressRisk": "medium",
    "activityRisk": "active",
    "hydrationRisk": "low"
  }
}
```

#### Get Health History
```http
GET /api/v1/health/history?days=30
Authorization: Bearer <token>
```
```json
// Response 200
{
  "success": true,
  "data": [
    {
      "date": "2024-01-15",
      "sleepHours": 7.5,
      "moodScore": 6,
      "steps": 8234,
      "predictions": { "stressRisk": "medium" }
    }
  ],
  "weeklyAverages": {
    "sleep": 7.2,
    "mood": 6.1,
    "steps": 7800
  }
}
```

---

### ML Service Routes (FastAPI)

#### Chat Endpoint
```http
POST /chat
```
```json
// Request
{
  "message": "I've been feeling really anxious lately",
  "userId": "user_123",
  "sessionId": "sess_abc"
}

// Response 200
{
  "response": "I hear you, and it's completely valid to feel anxious. Would you like to talk about what's been on your mind?",
  "sentiment": "negative",
  "sentimentScore": -0.62,
  "mood": "anxious",
  "suggestProfessional": false
}
```

#### Health Prediction Endpoint
```http
POST /predict
```
```json
// Request
{
  "sleepHours": 5.0,
  "waterIntakeLiters": 1.2,
  "moodScore": 3,
  "stressLevel": 8,
  "steps": 2100,
  "age": 28,
  "bmi": 24.5
}

// Response 200
{
  "stressRisk": "high",
  "stressScore": 0.81,
  "activityRisk": "sedentary",
  "hydrationRisk": "high",
  "recommendations": [
    "Try to get at least 7 hours of sleep",
    "Aim for 8 glasses of water per day",
    "A 20-minute walk can significantly reduce stress"
  ]
}
```

---

## 🗄️ Database Schema

### User Schema (`users` collection)

```javascript
// models/User.js
const UserSchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    unique: true,        // Firebase UID
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  age: Number,
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer_not_to_say'],
  },
  height: Number,        // cm
  weight: Number,        // kg
  fcmToken: String,      // Firebase Cloud Messaging device token
  googleFitToken: {
    accessToken: String,
    refreshToken: String,
    expiresAt: Date,
  },
  preferences: {
    reminderSound: { type: Boolean, default: true },
    darkMode: { type: Boolean, default: false },
    language: { type: String, default: 'en' },
  },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});
```

### Medicine Schema (`medicines` collection)

```javascript
// models/Medicine.js
const MedicineSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  name: { type: String, required: true, trim: true },
  dosage: String,          // "500mg", "10ml"
  form: {
    type: String,
    enum: ['tablet', 'capsule', 'syrup', 'injection', 'drops', 'other'],
    default: 'tablet',
  },
  frequency: {
    type: String,
    enum: ['once_daily', 'twice_daily', 'thrice_daily', 'weekly', 'as_needed'],
    required: true,
  },
  times: [String],         // ["08:00", "14:00", "20:00"]
  startDate: Date,
  endDate: Date,
  notes: String,
  fromOcr: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  nextReminderAt: { type: Date, index: true },
  adherenceLog: [
    {
      date: Date,
      status: { type: String, enum: ['taken', 'skipped', 'missed'] },
      takenAt: Date,
    },
  ],
  createdAt: { type: Date, default: Date.now },
});
```

### Health Data Schema (`health_data` collection)

```javascript
// models/HealthData.js
const HealthDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  date: { type: Date, required: true },
  vitals: {
    sleepHours: Number,
    waterIntakeLiters: Number,
    weight: Number,
    bloodPressureSystolic: Number,
    bloodPressureDiastolic: Number,
  },
  wellness: {
    moodScore: { type: Number, min: 1, max: 10 },
    stressLevel: { type: Number, min: 1, max: 10 },
    energyLevel: { type: Number, min: 1, max: 10 },
    notes: String,
  },
  fitness: {
    steps: Number,
    caloriesBurned: Number,
    activeMinutes: Number,
    distanceKm: Number,
    source: { type: String, enum: ['manual', 'google_fit'], default: 'manual' },
  },
  predictions: {
    stressRisk: { type: String, enum: ['low', 'medium', 'high'] },
    activityRisk: { type: String, enum: ['sedentary', 'light', 'active', 'overactive'] },
    hydrationRisk: { type: String, enum: ['low', 'medium', 'high'] },
    generatedAt: Date,
  },
  createdAt: { type: Date, default: Date.now },
});

// Compound index for efficient user + date queries
HealthDataSchema.index({ userId: 1, date: -1 });
```

### Chat Log Schema (`chat_logs` collection)

```javascript
// models/ChatLog.js
const ChatLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sessionId: { type: String, required: true },
  messages: [
    {
      role: { type: String, enum: ['user', 'bot'], required: true },
      content: { type: String, required: true },
      sentiment: String,
      sentimentScore: Number,
      timestamp: { type: Date, default: Date.now },
    },
  ],
  overallMood: String,
  sessionStart: { type: Date, default: Date.now },
  sessionEnd: Date,
});
```

### OCR Record Schema (`ocr_records` collection)

```javascript
// models/OcrRecord.js
const OcrRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rawText: String,
  parsedMedicines: [
    {
      name: String,
      dosage: String,
      frequency: String,
      duration: String,
      confidence: Number,   // 0–1 parsing confidence score
    },
  ],
  imageUri: String,        // Local or cloud URI
  scannedAt: { type: Date, default: Date.now },
  medicinesAdded: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Medicine' }],
});
```

---

## 🧠 ML Implementation

### Overview

The ML service is a standalone FastAPI microservice. It uses lightweight Scikit-learn models trained on synthetic and open-source health datasets. All models are serialized with `joblib` and loaded at startup.

### Model Details

#### 1. Stress Risk Classifier (Random Forest)

```python
# training/train_stress.py
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
import joblib, pandas as pd

# Features: sleep_hours, water_intake, mood_score, stress_level, steps, active_minutes
# Labels: 0=low, 1=medium, 2=high

df = pd.read_csv('data/stress_dataset.csv')
X = df[['sleep_hours', 'water_intake', 'mood_score', 'stress_level', 'steps', 'active_minutes']]
y = df['stress_risk']

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_scaled, y)

joblib.dump(model, '../models/stress_model.pkl')
joblib.dump(scaler, '../models/stress_scaler.pkl')
print("Accuracy:", model.score(X_scaled, y))
```

#### 2. Chatbot Service (VADER Sentiment + Rule-based NLP)

```python
# services/chatbot_service.py
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from utils.response_templates import TEMPLATES
import re

analyzer = SentimentIntensityAnalyzer()

CRISIS_KEYWORDS = ['suicide', 'kill myself', 'end my life', 'want to die', 'self harm']
MOOD_KEYWORDS = {
    'anxious': ['anxious', 'anxiety', 'panic', 'worried', 'nervous', 'scared'],
    'sad': ['sad', 'depressed', 'lonely', 'hopeless', 'crying', 'unhappy'],
    'angry': ['angry', 'frustrated', 'furious', 'mad', 'irritated'],
    'overwhelmed': ['overwhelmed', 'too much', 'cant cope', 'exhausted', 'burnout'],
}

def get_chat_response(message: str) -> dict:
    message_lower = message.lower()

    # Crisis detection (highest priority)
    if any(kw in message_lower for kw in CRISIS_KEYWORDS):
        return {
            "response": TEMPLATES['crisis'],
            "mood": "crisis",
            "sentimentScore": -1.0,
            "suggestProfessional": True
        }

    # Sentiment scoring
    scores = analyzer.polarity_scores(message)
    compound = scores['compound']

    # Intent/mood detection
    detected_mood = 'neutral'
    for mood, keywords in MOOD_KEYWORDS.items():
        if any(kw in message_lower for kw in keywords):
            detected_mood = mood
            break

    # Response selection
    if compound >= 0.5:
        response = TEMPLATES['positive'][0]
    elif compound <= -0.5:
        response = TEMPLATES.get(detected_mood, TEMPLATES['negative'])[0]
    else:
        response = TEMPLATES['neutral'][0]

    return {
        "response": response,
        "mood": detected_mood,
        "sentimentScore": compound,
        "suggestProfessional": compound < -0.7
    }
```

#### 3. FastAPI Prediction Endpoint

```python
# routers/predict.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import joblib, numpy as np

router = APIRouter()

stress_model = joblib.load('models/stress_model.pkl')
stress_scaler = joblib.load('models/stress_scaler.pkl')

RISK_LABELS = {0: 'low', 1: 'medium', 2: 'high'}

class HealthInput(BaseModel):
    sleep_hours: float
    water_intake: float
    mood_score: int
    stress_level: int
    steps: int
    active_minutes: int = 0

@router.post("/predict")
async def predict_health_risk(data: HealthInput):
    try:
        features = np.array([[
            data.sleep_hours, data.water_intake,
            data.mood_score, data.stress_level,
            data.steps, data.active_minutes
        ]])
        scaled = stress_scaler.transform(features)
        prediction = stress_model.predict(scaled)[0]
        probability = stress_model.predict_proba(scaled)[0].max()

        return {
            "stressRisk": RISK_LABELS[prediction],
            "stressScore": round(float(probability), 2),
            "recommendations": get_recommendations(prediction, data)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

### How the App Connects to the ML Service

```javascript
// mobile/src/services/mlService.js
import axios from 'axios';

const ML_BASE_URL = process.env.EXPO_PUBLIC_ML_SERVICE_URL;

export const getChatResponse = async (message, userId) => {
  const response = await axios.post(`${ML_BASE_URL}/chat`, {
    message,
    userId,
    sessionId: `sess_${Date.now()}`,
  });
  return response.data;
};

export const getHealthPrediction = async (healthData) => {
  const response = await axios.post(`${ML_BASE_URL}/predict`, healthData);
  return response.data;
};
```

---

## ⌚ Google Fit Integration

### Step 1: Set Up Google Cloud Console

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project: `smart-health-companion`
3. Navigate to **APIs & Services > Enable APIs**
4. Search and enable: **Fitness API**
5. Go to **APIs & Services > Credentials**
6. Click **Create Credentials > OAuth 2.0 Client ID**
7. Application type: **Android**
8. Enter your **package name** (from `app.json`: `com.yourusername.smarthealthcompanion`)
9. Enter your **SHA-1 fingerprint**:
   ```bash
   # Get SHA-1 for development
   cd android && ./gradlew signingReport
   # Or using keytool:
   keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
   ```
10. Save the **Client ID**

### Step 2: Configure OAuth Consent Screen

1. Go to **OAuth Consent Screen**
2. User Type: **External**
3. Add scopes:
   - `https://www.googleapis.com/auth/fitness.activity.read`
   - `https://www.googleapis.com/auth/fitness.body.read`
   - `https://www.googleapis.com/auth/fitness.sleep.read`
4. Add test users during development

### Step 3: Install Dependencies

```bash
cd mobile
npx expo install expo-auth-session expo-web-browser expo-crypto
```

### Step 4: Implement Google Sign-In & Fitness Fetch

```javascript
// mobile/src/services/googleFitService.js
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

const CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID;
const SCOPES = [
  'https://www.googleapis.com/auth/fitness.activity.read',
  'https://www.googleapis.com/auth/fitness.body.read',
];

const discovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
};

export const useGoogleFitAuth = () => {
  const redirectUri = AuthSession.makeRedirectUri({ useProxy: true });

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: CLIENT_ID,
      scopes: SCOPES,
      redirectUri,
    },
    discovery
  );

  return { request, response, promptAsync };
};

// Fetch steps for today
export const fetchTodaySteps = async (accessToken) => {
  const now = Date.now();
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const body = {
    aggregateBy: [{ dataTypeName: 'com.google.step_count.delta' }],
    bucketByTime: { durationMillis: 86400000 },
    startTimeMillis: startOfDay.getTime(),
    endTimeMillis: now,
  };

  const res = await fetch(
    'https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  );

  const data = await res.json();
  const steps =
    data.bucket?.[0]?.dataset?.[0]?.point?.[0]?.value?.[0]?.intVal || 0;
  return steps;
};

// Fetch calories burned today
export const fetchTodayCalories = async (accessToken) => {
  const now = Date.now();
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const body = {
    aggregateBy: [{ dataTypeName: 'com.google.calories.expended' }],
    bucketByTime: { durationMillis: 86400000 },
    startTimeMillis: startOfDay.getTime(),
    endTimeMillis: now,
  };

  const res = await fetch(
    'https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  );

  const data = await res.json();
  const calories =
    data.bucket?.[0]?.dataset?.[0]?.point?.[0]?.value?.[0]?.fpVal || 0;
  return Math.round(calories);
};
```

### Step 5: Required Android Permissions

Add to `app.json`:
```json
{
  "expo": {
    "android": {
      "permissions": [
        "android.permission.ACTIVITY_RECOGNITION",
        "android.permission.BODY_SENSORS"
      ]
    }
  }
}
```

---

## 🔔 Notifications System

### Architecture

```
Node.js Cron Job (every 1 min)
        │
        ▼
Query MongoDB for medicines where:
  nextReminderAt <= now AND isActive = true
        │
        ▼
For each due medicine:
  1. Get user's FCM token from DB
  2. Call Firebase Admin SDK
  3. Send FCM push notification
  4. Update nextReminderAt (based on frequency)
        │
        ▼
FCM → Google Push Service → User's Android Device
        │
        ▼
User taps notification → Deep links to MedicineReminder screen
```

### Backend Cron Job

```javascript
// backend/jobs/reminderJob.js
const cron = require('node-cron');
const Medicine = require('../models/Medicine');
const User = require('../models/User');
const fcmService = require('../services/fcmService');

// Run every minute
cron.schedule('* * * * *', async () => {
  try {
    const now = new Date();
    const dueMedicines = await Medicine.find({
      isActive: true,
      nextReminderAt: { $lte: now },
    }).populate('userId', 'fcmToken name');

    for (const medicine of dueMedicines) {
      const { fcmToken, name } = medicine.userId;
      if (!fcmToken) continue;

      await fcmService.sendNotification(fcmToken, {
        title: '💊 Medicine Reminder',
        body: `Time to take ${medicine.name} ${medicine.dosage}`,
        data: {
          medicineId: medicine._id.toString(),
          screen: 'MedicineDetail',
        },
      });

      // Calculate and update next reminder time
      medicine.nextReminderAt = calculateNextReminder(
        medicine.frequency,
        medicine.times
      );
      await medicine.save();
    }
  } catch (error) {
    console.error('Reminder job error:', error);
  }
});

function calculateNextReminder(frequency, times) {
  const now = new Date();
  // Find next scheduled time after now
  const today = now.toISOString().split('T')[0];
  for (const time of times.sort()) {
    const candidate = new Date(`${today}T${time}:00`);
    if (candidate > now) return candidate;
  }
  // All times passed today → next occurrence is tomorrow's first time
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + (frequency === 'weekly' ? 7 : 1));
  return new Date(`${tomorrow.toISOString().split('T')[0]}T${times[0]}:00`);
}
```

### FCM Service

```javascript
// backend/services/fcmService.js
const admin = require('firebase-admin');

exports.sendNotification = async (fcmToken, { title, body, data }) => {
  const message = {
    token: fcmToken,
    notification: { title, body },
    data: data || {},
    android: {
      priority: 'high',
      notification: {
        sound: 'default',
        channelId: 'medicine_reminders',
      },
    },
  };

  return admin.messaging().send(message);
};
```

### Mobile: FCM Token Registration

```javascript
// mobile/src/services/notificationService.js
import * as Notifications from 'expo-notifications';
import { getMessaging, getToken } from 'firebase/messaging';

export const registerForPushNotifications = async () => {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return null;

  // For FCM with Expo, use the Expo push token or native FCM token
  const token = (await Notifications.getExpoPushTokenAsync()).data;

  // Send token to backend
  await apiClient.patch('/users/fcm-token', { fcmToken: token });
  return token;
};

// Handle notification tap (deep link)
Notifications.addNotificationResponseReceivedListener((response) => {
  const { screen, medicineId } = response.notification.request.content.data;
  if (screen === 'MedicineDetail') {
    navigationRef.navigate('Medicines', { screen, params: { medicineId } });
  }
});
```

---

## ⚙️ Setup Instructions

### Prerequisites

| Tool | Version | Install |
|---|---|---|
| Node.js | >= 18.x | [nodejs.org](https://nodejs.org) |
| Python | >= 3.9 | [python.org](https://python.org) |
| Expo CLI | Latest | `npm install -g expo-cli` |
| EAS CLI | Latest | `npm install -g eas-cli` |
| MongoDB Atlas Account | Free | [mongodb.com/atlas](https://mongodb.com/atlas) |
| Firebase Account | Free | [firebase.google.com](https://firebase.google.com) |

---

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/smart-health-companion.git
cd smart-health-companion
```

---

### 2. Set Up the Mobile App

```bash
cd mobile
npm install
```

Create `.env` in `mobile/`:
```env
EXPO_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
EXPO_PUBLIC_ML_SERVICE_URL=http://localhost:8000
EXPO_PUBLIC_GOOGLE_CLIENT_ID=your_google_oauth_client_id
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
```

Start the development server:
```bash
npx expo start
# Press 'a' for Android emulator
# Scan QR code with Expo Go app on physical device
```

---

### 3. Set Up the Backend

```bash
cd backend
npm install
```

Create `.env` in `backend/`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/smart-health?retryWrites=true&w=majority

FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

ML_SERVICE_URL=http://localhost:8000

JWT_SECRET=your_fallback_jwt_secret
```

Download Firebase Admin SDK key:
1. Firebase Console → Project Settings → Service Accounts
2. Click **Generate New Private Key**
3. Copy values into `.env`

Start the backend:
```bash
# Development
npm run dev       # Uses nodemon

# Production
npm start
```

---

### 4. Set Up the ML Service

```bash
cd ml-service
python -m venv venv
source venv/bin/activate      # Linux/Mac
# OR
venv\Scripts\activate         # Windows

pip install -r requirements.txt
```

`requirements.txt`:
```
fastapi==0.110.0
uvicorn==0.27.1
scikit-learn==1.4.0
pandas==2.2.0
numpy==1.26.4
vaderSentiment==3.3.2
nltk==3.8.1
joblib==1.3.2
pydantic==2.6.0
python-dotenv==1.0.1
```

Download NLTK data:
```bash
python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords')"
```

Train the ML models:
```bash
cd training
python generate_data.py    # Generate synthetic training data
python train_stress.py     # Train and save stress model
python train_bmi.py        # Train and save BMI model
```

Start the ML service:
```bash
# Development
uvicorn main:app --reload --port 8000

# Production
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 2
```

API documentation available at: `http://localhost:8000/docs`

---

### 5. Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Add an Android app with package name `com.yourusername.smarthealthcompanion`
4. Download `google-services.json` → place in `mobile/`
5. Enable **Authentication** → Sign-in providers:
   - Email/Password
   - Google
6. Enable **Cloud Messaging** (FCM) — no additional setup needed
7. Get the **Server Key** from Cloud Messaging settings → add to backend `.env`

---

### 6. MongoDB Atlas Setup

```bash
# 1. Create free cluster at mongodb.com/atlas
# 2. Create database user (username + password)
# 3. Whitelist IP: 0.0.0.0/0 (all IPs — for development)
# 4. Get connection string:
#    mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/smart-health
# 5. Add connection string to backend/.env as MONGODB_URI
```

---

## 🚀 Deployment

### Step 1: Configure EAS Build

```bash
cd mobile
eas login
eas build:configure
```

Update `app.json`:
```json
{
  "expo": {
    "name": "Smart Health Companion",
    "slug": "smart-health-companion",
    "version": "1.0.0",
    "android": {
      "package": "com.yourusername.smarthealthcompanion",
      "versionCode": 1,
      "googleServicesFile": "./google-services.json",
      "permissions": [
        "CAMERA",
        "NOTIFICATIONS",
        "RECEIVE_BOOT_COMPLETED",
        "VIBRATE",
        "android.permission.ACTIVITY_RECOGNITION"
      ]
    }
  }
}
```

### Step 2: Build Production AAB (for Play Store)

```bash
# Build Android App Bundle (required for Play Store)
eas build --platform android --profile production

# Build APK (for direct install / testing)
eas build --platform android --profile preview
```

`eas.json`:
```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}
```

### Step 3: Deploy Backend to Render (Free)

```bash
# 1. Push backend to GitHub
# 2. Go to render.com → New Web Service
# 3. Connect your GitHub repo
# 4. Set:
#    Build Command: npm install
#    Start Command: npm start
#    Root Directory: backend/
# 5. Add all environment variables from backend/.env
# 6. Deploy
```

### Step 4: Deploy ML Service to Render / Railway

```bash
# Option A: Render
# 1. New Web Service → connect repo
# 2. Build Command: pip install -r requirements.txt
# 3. Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
# 4. Root Directory: ml-service/
# 5. Set environment variables

# Option B: Railway (even simpler)
# 1. railway.app → New Project from GitHub
# 2. Select ml-service/ directory
# 3. Railway auto-detects Python and deploys
```

### Step 5: Submit to Play Store

1. Create a [Google Play Console](https://play.google.com/console) account ($25 one-time fee)
2. Create a new app → Select **App** → Android
3. Fill in:
   - App name: Smart Health Companion
   - Default language
   - App or game: App
   - Free or paid: Free
4. Upload the `.aab` file generated by EAS
5. Add screenshots (at least 2 phone screenshots)
6. Write a store description
7. Set content rating (follow the questionnaire)
8. Set target audience (healthcare → 18+)
9. Submit for review (typically 1–3 days)

---

## ⚠️ Challenges & Solutions

### 1. Push Notification Reliability on Android

**Challenge:** Android Doze mode and battery optimization can kill background processes, causing delayed or missed notifications.

**Solution:**
- Use FCM (Firebase Cloud Messaging) instead of local-only notifications. FCM uses Google's servers, which bypass Doze mode via high-priority messages.
- Set `priority: 'high'` in FCM payload for medicine reminders.
- Guide users to whitelist the app in battery settings via an in-app prompt on first launch.
- Implement a fallback: if FCM fails, expo-notifications provides a local scheduler.

---

### 2. OCR Accuracy on Low-Quality Prescriptions

**Challenge:** Handwritten prescriptions, poor lighting, or blurry images result in incorrect OCR output.

**Solution:**
- Implement image preprocessing tips in the UI (frame guide, brightness indicator).
- Use ML Kit's block-level text detection to filter low-confidence text blocks.
- Show the raw OCR output to the user for manual correction before saving.
- Add a confidence score threshold — only auto-populate fields above 80% confidence.

---

### 3. Google Fit OAuth Token Expiry

**Challenge:** Google OAuth access tokens expire after 1 hour. Silently failing API calls confuse users.

**Solution:**
- Store both `accessToken` and `refreshToken` in MongoDB (encrypted).
- Implement a token refresh middleware that automatically refreshes the token before Fitness API calls.
- If refresh fails, prompt user to re-authenticate with a non-intrusive banner.

---

### 4. Data Syncing Across Offline Sessions

**Challenge:** Users may log health data offline. When they reconnect, data must sync without duplicates.

**Solution:**
- Use `AsyncStorage` to queue offline actions with timestamps.
- On network reconnect, replay the queue with idempotent API calls.
- Use `date` as a unique key per health log entry to prevent duplicate submissions.

---

### 5. ML Model Accuracy with Sparse Data

**Challenge:** A new user has no historical data. Predictions based on a single entry are unreliable.

**Solution:**
- Show predictions only after 3+ days of logged data.
- Use population-level defaults for missing features.
- Display a "Building your health profile…" placeholder for new users.
- Make model confidence visible in the UI so users understand uncertainty.

---

### 6. Android Camera Permissions

**Challenge:** Camera permission flow is fragmented across Android versions (10, 11, 12, 13+).

**Solution:**
- Use `expo-camera`'s built-in permission hook: `useCameraPermissions()`.
- Handle `DENIED` state with a user-friendly explanation screen and a direct link to app settings.
- Test on multiple API levels using Android Virtual Devices.

---

### 7. Free Tier Service Limitations

**Challenge:** Render free tier spins down after 15 minutes of inactivity, causing a ~30s cold start.

**Solution:**
- Implement a "keep-alive" ping from the mobile app on launch using a lightweight `/health` endpoint.
- Use Railway for the ML service (better free tier uptime).
- Cache ML predictions in MongoDB with a 6-hour TTL to reduce cold-start calls.

---

## 🔮 Future Enhancements

| Enhancement | Priority | Effort |
|---|---|---|
| 🌐 Multi-language support (Hindi, Spanish) | High | Medium |
| 📱 iOS support (TestFlight + App Store) | High | Low (Expo already supports it) |
| 🤖 GPT-based chatbot upgrade (via free Groq API) | High | Medium |
| 📸 Food logging with calorie estimation (ML Kit barcode) | Medium | High |
| 👨‍⚕️ PDF prescription export and sharing | Medium | Low |
| ⌚ Wear OS companion app | Low | High |
| 🔗 Apple HealthKit integration | Medium | Medium |
| 🧬 Family health profiles (multi-user) | Medium | Medium |
| 📈 Advanced analytics with Pandas + Plotly reports | Low | Medium |
| 🏥 Telemedicine video call integration (via Daily.co free tier) | Low | High |
| 🔔 Smart notification scheduling using ML (optimal timing prediction) | Medium | High |
| 💬 Community support forum (peer mental wellness) | Low | High |

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m 'feat: add your feature'`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a Pull Request

Please follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

---

## 👨‍💻 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [linkedin.com/in/yourprofile](https://linkedin.com/in/yourprofile)

---

<p align="center">
  Made with ❤️ for better health, accessible to everyone.
</p>