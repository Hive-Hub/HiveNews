import { Alert, PermissionsAndroid, Platform } from 'react-native';

function extractPostId(payload) {
  return (
    payload?.data?.postId?.toString?.() ||
    payload?.postId?.toString?.() ||
    ''
  );
}

function normalizeRemoteMessage(remoteMessage) {
  return {
    title: remoteMessage?.notification?.title || '',
    body: remoteMessage?.notification?.body || '',
    data: remoteMessage?.data || {}
  };
}

class NotificationService {
  constructor() {
    this.initialized = false;
    this.onNavigateToPost = null;
    this.pendingPostId = null;
    this.subscribedTopics = new Set();
    this.fcmToken = null;
    this.unsubscribeOnMessage = null;
    this.unsubscribeOnOpen = null;
    this.unsubscribeOnTokenRefresh = null;
    this.backgroundHandlerSet = false;
    this.messaging = null;
  }

  async init() {
    if (this.initialized) return this.fcmToken;

    this.messaging = this.getMessagingModule();
    if (!this.messaging) {
      this.initialized = true;
      return null;
    }

    await this.requestLocalPermissionIfNeeded();
    this.fcmToken = await this.registerDeviceToken();
    this.attachListeners();

    const initialMessage = await this.messaging().getInitialNotification();
    if (initialMessage) {
      this.handleMessageOpenedApp(initialMessage);
    }

    if (!this.backgroundHandlerSet) {
      this.messaging().setBackgroundMessageHandler(async () => {
        // Background data handling can be extended here when needed.
      });
      this.backgroundHandlerSet = true;
    }

    this.initialized = true;
    return this.fcmToken;
  }

  async requestLocalPermissionIfNeeded() {
    if (!this.messaging) return 'unavailable';

    if (Platform.OS === 'android' && Number(Platform.Version) >= 33) {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
      );
      return result;
    }

    if (Platform.OS === 'ios') {
      const status = await this.messaging().requestPermission();
      return status;
    }

    return 'granted';
  }

  async registerDeviceToken() {
    if (!this.messaging) return null;

    try {
      await this.messaging().registerDeviceForRemoteMessages();
      return await this.messaging().getToken();
    } catch (_) {
      return null;
    }
  }

  attachListeners() {
    if (!this.unsubscribeOnMessage) {
      this.unsubscribeOnMessage = this.messaging().onMessage(async (remoteMessage) => {
        await this.showNotification(remoteMessage);
      });
    }

    if (!this.unsubscribeOnOpen) {
      this.unsubscribeOnOpen = this.messaging().onNotificationOpenedApp((remoteMessage) => {
        this.handleMessageOpenedApp(remoteMessage);
      });
    }

    if (!this.unsubscribeOnTokenRefresh) {
      this.unsubscribeOnTokenRefresh = this.messaging().onTokenRefresh((token) => {
        this.fcmToken = token;
      });
    }
  }

  getPushToken() {
    return this.fcmToken;
  }

  async subscribeToTopic(topic) {
    if (!topic) return false;
    if (!this.messaging) return false;

    try {
      await this.messaging().subscribeToTopic(topic);
      this.subscribedTopics.add(topic);
      return true;
    } catch (_) {
      return false;
    }
  }

  setNavigationHandler(handler) {
    this.onNavigateToPost = typeof handler === 'function' ? handler : null;
  }

  queuePostNavigation(postId) {
    if (!postId) return;
    this.pendingPostId = String(postId);
  }

  handleMessageOpenedApp(message) {
    const postId = extractPostId(message);

    if (!postId) return false;

    if (typeof this.onNavigateToPost === 'function') {
      this.onNavigateToPost(postId);
      return true;
    }

    this.pendingPostId = postId;
    return false;
  }

  consumePendingNavigation() {
    if (!this.pendingPostId) return false;
    if (typeof this.onNavigateToPost !== 'function') return false;

    const postId = this.pendingPostId;
    this.pendingPostId = null;
    this.onNavigateToPost(postId);
    return true;
  }

  async showNotification(message) {
    const payload = normalizeRemoteMessage(message);
    const title = payload.title || message?.title || 'HIveNews';
    const body = payload.body || message?.body || 'You have a new update.';

    Alert.alert(title, body);
  }

  dispose() {
    if (typeof this.unsubscribeOnMessage === 'function') {
      this.unsubscribeOnMessage();
      this.unsubscribeOnMessage = null;
    }

    if (typeof this.unsubscribeOnOpen === 'function') {
      this.unsubscribeOnOpen();
      this.unsubscribeOnOpen = null;
    }

    if (typeof this.unsubscribeOnTokenRefresh === 'function') {
      this.unsubscribeOnTokenRefresh();
      this.unsubscribeOnTokenRefresh = null;
    }
  }

  getMessagingModule() {
    try {
      const moduleFactory = require('@react-native-firebase/messaging').default;
      return typeof moduleFactory === 'function' ? moduleFactory : null;
    } catch (_) {
      return null;
    }
  }
}

export const notificationService = new NotificationService();
