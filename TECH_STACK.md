# 🛠 QisNews Technology Stack & Architecture

This document provides a comprehensive overview of the technologies, libraries, and frameworks used in the **QisNews** project for academic and professional review.

---

## 🏗 System Architecture
The system follows a **Cloud-Native Decoupled Architecture**:
- **Admin Portal**: Web-based interface for content creators.
- **Backend API**: Secure Flask server handling administrative logic.
- **Cloud Database**: Real-time NoSQL database (Firebase Firestore).
- **Mobile Client**: Native Android application for news consumers.

---

## 📱 Android App (Viewer)
Built with modern Android standards for performance and scalability.

- **Language**: Kotlin (100%)
- **UI Toolkit**: **Jetpack Compose** (Declarative UI framework).
- **Architecture**: **MVVM** (Model-View-ViewModel) for clean separation of concerns.
- **Key Libraries**:
    - **Firebase Firestore SDK**: Used for direct, real-time data streaming without intermediate APIs.
    - **Navigation Compose**: Handles screen-to-screen transitions and deep linking.
    - **Coil (Coroutine Image Loader)**: Used for high-performance, asynchronous image loading.
    - **Kotlin Coroutines**: Manages background threading and flow-based data updates.
    - **Material Design 3**: Google's latest design system for a premium look and feel.

---

## ☁ Backend (Admin logic)
A lightweight and scalable server-side implementation.

- **Language**: Python 3.x
- **Framework**: **Flask** (Micro-web framework).
- **Security**: **Firebase Admin SDK** (Direct privileged access to Firestore).
- **Features**:
    - **RESTful API**: Clean JSON endpoints for stats, news management, and ad rotation.
    - **CORS Support**: `flask-cors` integrated for secure cross-origin requests from the web dashboard.
    - **Data Processing**: Uses `Counter` and `stream` methods for real-time analytics calculations.

---

## 🌐 Frontend (Admin Dashboard)
A high-performance "Pro-Grade" administrative interface.

- **Languages**: HTML5, CSS3, JavaScript (Vanilla ES6+).
- **Styling**: **Vanilla CSS3** with Custom Properties (Variables) to support **Dark Mode** & **Glassmorphism**.
- **Interactivity**: 
    - **AJAX / Fetch API**: Used for real-time communication with the Flask backend without refreshing pages.
    - **LocalStorage**: Persists user preferences like theme (Light/Dark mode) across sessions.
    - **Responsive Design**: Mobile-friendly layout using Flexbox and CSS Grid.

---

## 🗄 Cloud Infrastructure
- **Provider**: Google Firebase
- **Database**: **Cloud Firestore** (NoSQL Document-based database).
- **Authentication**: Service-Account based authentication for the backend.
- **Rules**: Custom **Firestore Security Rules** ensuring Android users have **Read-Only** access while the Admin has **Full Write** access.

---

## 🚀 Version 1.0 Highlights
- Full **CRUD** (Create, Read, Update, Delete) capabilities.
- Real-time search and analytics.
- Premium UI with **Shimmer effects** and **Dynamic Ad Overlays**.
- High-availability global image hosting integration.
