# rn-expo-app

React Native (Expo) implementation of the QIS/HIveNews experience, redesigned in a production-style structure.

## What's improved

- Feature-oriented structure: `data`, `services`, `hooks`, `components`, `screens`, `theme`.
- Feed UX closer to the Flutter app reference:
   - Search input
   - Category tabs
   - Pull-to-refresh
   - Better loading and empty states
- Richer article detail page:
   - Hero image
   - Metadata and estimated read time
   - Tag chips and cleaner typography
- Reusable design tokens in `src/theme/palette.js`.
- Google-only login flow using Firebase Authentication.
- Android-only Google AdMob banner/interstitial integration.

## Project structure

```text
src/
   components/
   data/
   hooks/
   navigation/
   screens/
   services/
   theme/
   utils/
```

## Quick start

```bash
cd rn-expo-app
npm install
npm start
```

## Run targets

```bash
npm run android
npm run ios
npm run web
```

## Notes

- The feed currently uses mock data in `src/data/mockNews.js`.
- Replace `src/services/newsService.js` with your real backend/Firebase API calls when ready.
- Firestore repositories are now available:
   - `src/repositories/AuthRepository.js`
   - `src/repositories/aiToolsRepository.js`
   - `src/repositories/feedbackRepository.js`
   - `src/repositories/newsRepository.js`
   - `src/repositories/socialRepository.js`
   - `src/repositories/githubReposRepository.js`
- Hook for GitHub repos stream: `src/hooks/useGithubRepos.js`
- Logic-equivalent hooks from Flutter providers:
   - `src/hooks/useAiTools.js`
   - `src/hooks/useFeedback.js`
   - `src/hooks/useNewsFeed.js`
   - `src/hooks/usePostSocial.js`
   - `src/hooks/useGithubRepos.js`
- Context providers equivalent to Flutter providers:
   - `src/context/AuthContext.js`
   - `src/context/ThemeContext.js`
- Flutter model equivalents imported in RN:
   - `src/models/aiToolModels.js`
   - `src/models/feedbackModels.js`
   - `src/models/githubRepoModels.js`
   - `src/models/newsModels.js`
   - unified export: `src/models/index.js`

## Firebase + Google Login

- Firebase app config is in `src/config/firebase.js`.
- Google Sign-In config is in `src/config/googleAuthConfig.js`.
- Auth repository pattern: `src/repositories/AuthRepository.js` (mirrors Flutter `AuthRepository`).
- Login screen is `src/screens/LoginScreen.js`, and route guard is in `src/navigation/AppNavigator.js`.

Sign-in flow used:
- Native Google Sign-In (`@react-native-google-signin/google-signin`)
- Firebase credential login via `GoogleAuthProvider.credential(idToken, accessToken)`

If you add iOS support for Google login, set `iosClientId` in `src/config/googleAuthConfig.js`.

## Android AdMob (Native)

- Android banner component: `src/components/GoogleAdmobBanner.android.js`
- Android interstitial helper: `src/services/admobInterstitial.android.js`
- Ad unit/app IDs config: `src/config/admobConfig.js` and `app.json` plugin.

Important:
- AdMob native module does not run in Expo Go.
- Use an Android development build (`npx expo run:android` or EAS Dev Build) to test ads.