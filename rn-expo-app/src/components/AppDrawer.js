import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useThemeController } from '../context/ThemeContext';
import { notificationService } from '../services/notificationService';
import { palette, shadow } from '../theme/palette';

function DrawerItem({ label, onPress, danger = false, icon }) {
  return (
    <Pressable style={styles.item} onPress={onPress}>
      {icon ? (
        <MaterialCommunityIcons
          name={icon}
          size={18}
          color={danger ? palette.danger : palette.textMuted}
          style={styles.itemIcon}
        />
      ) : null}
      <Text style={[styles.itemText, danger ? styles.dangerText : null]}>{label}</Text>
    </Pressable>
  );
}

function QuickAction({ label, icon, onPress }) {
  return (
    <Pressable style={styles.quickAction} onPress={onPress}>
      <MaterialCommunityIcons name={icon} size={18} color={palette.primary} />
      <Text style={styles.quickActionText}>{label}</Text>
    </Pressable>
  );
}

export default function AppDrawer({ visible, onClose, navigation }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useThemeController();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const onToggleNotifications = async (next) => {
    setNotificationsEnabled(next);
    if (next) {
      await notificationService.requestLocalPermissionIfNeeded();
    }
  };

  const onAuthTap = async () => {
    onClose?.();
    if (isAuthenticated) {
      await logout();
      navigation.replace('Login');
      return;
    }

    navigation.replace('Login');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <SafeAreaView style={styles.overlay}>
        <View style={styles.drawer}>
          <ScrollView contentContainerStyle={styles.drawerContent} showsVerticalScrollIndicator={false}>
            <View style={styles.profileSection}>
              {user?.photoURL ? (
                <Image source={{ uri: user.photoURL }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Text style={styles.avatarText}>U</Text>
                </View>
              )}
              <Text style={styles.name}>{user?.displayName || 'Guest User'}</Text>
              <Text style={styles.email}>{user?.email || 'Sign in for full access'}</Text>
              <View style={styles.modePill}>
                <MaterialCommunityIcons
                  name={isAuthenticated ? 'check-decagram-outline' : 'account-outline'}
                  size={13}
                  color={palette.primary}
                />
                <Text style={styles.modePillText}>{isAuthenticated ? 'Authenticated' : 'Guest Mode'}</Text>
              </View>
            </View>

            <Text style={styles.sectionLabel}>Quick Access</Text>
            <View style={styles.quickRow}>
              <QuickAction
                label="Home"
                icon="home-variant-outline"
                onPress={() => {
                  onClose?.();
                  navigation.navigate('Home');
                }}
              />
              <QuickAction
                label="News"
                icon="newspaper-variant-outline"
                onPress={() => {
                  onClose?.();
                  navigation.navigate('News');
                }}
              />
              <QuickAction
                label="AI Tools"
                icon="robot-outline"
                onPress={() => {
                  onClose?.();
                  navigation.navigate('AI Tools');
                }}
              />
              <QuickAction
                label="Repos"
                icon="source-repository"
                onPress={() => {
                  onClose?.();
                  navigation.navigate('Repos');
                }}
              />
            </View>

            <Text style={styles.sectionLabel}>Preferences</Text>

            <View style={styles.switchRow}>
              <View style={styles.switchLeft}>
                <MaterialCommunityIcons name="theme-light-dark" size={18} color={palette.textMuted} />
                <Text style={styles.switchLabel}>Dark Mode</Text>
              </View>
              <Switch value={isDarkMode} onValueChange={toggleTheme} />
            </View>

            <View style={styles.switchRow}>
              <View style={styles.switchLeft}>
                <MaterialCommunityIcons name="bell-outline" size={18} color={palette.textMuted} />
                <Text style={styles.switchLabel}>Enable Notifications</Text>
              </View>
              <Switch value={notificationsEnabled} onValueChange={onToggleNotifications} />
            </View>

            <Text style={styles.sectionLabel}>Account</Text>
            <DrawerItem
              label="Update Profile"
              icon="account-edit-outline"
              onPress={() => {
                onClose?.();
                navigation.navigate('Profile');
              }}
            />

            <DrawerItem
              label="Support Center"
              icon="lifebuoy"
              onPress={() => {
                onClose?.();
                navigation.navigate('Feedback');
              }}
            />

            <DrawerItem
              label="Check for Updates"
              icon="update"
              onPress={() => {
                onClose?.();
                Alert.alert('HIveNews', 'App is up to date!');
              }}
            />

            <View style={styles.spacer} />

            <DrawerItem
              label={isAuthenticated ? 'Logout' : 'Login'}
              icon={isAuthenticated ? 'logout' : 'login'}
              danger={isAuthenticated}
              onPress={onAuthTap}
            />
          </ScrollView>
        </View>
        <Pressable style={styles.backdrop} onPress={onClose} />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row'
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)'
  },
  drawer: {
    width: 320,
    maxWidth: '85%',
    backgroundColor: palette.surface,
    borderRightWidth: 1,
    borderRightColor: palette.border,
    paddingHorizontal: 16,
    paddingVertical: 16,
    ...shadow.card
  },
  drawerContent: {
    flexGrow: 1
  },
  profileSection: {
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 10,
    backgroundColor: palette.background
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#CBD5E1'
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: {
    color: palette.text,
    fontSize: 22,
    fontWeight: '800'
  },
  name: {
    marginTop: 10,
    color: palette.text,
    fontWeight: '800',
    fontSize: 16
  },
  email: {
    marginTop: 4,
    color: palette.textMuted,
    fontSize: 12,
    textAlign: 'center'
  },
  modePill: {
    marginTop: 10,
    backgroundColor: palette.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5
  },
  modePillText: {
    color: palette.primary,
    fontSize: 11,
    fontWeight: '700'
  },
  sectionLabel: {
    marginTop: 10,
    marginBottom: 8,
    color: palette.textMuted,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4
  },
  quickAction: {
    width: '48%',
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 12,
    backgroundColor: palette.background,
    paddingVertical: 10,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  quickActionText: {
    color: palette.text,
    fontSize: 12,
    fontWeight: '700'
  },
  item: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
    flexDirection: 'row',
    alignItems: 'center'
  },
  itemIcon: {
    marginRight: 10
  },
  itemText: {
    color: palette.text,
    fontSize: 15,
    fontWeight: '600'
  },
  dangerText: {
    color: palette.danger
  },
  switchRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  switchLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  switchLabel: {
    color: palette.text,
    fontWeight: '600'
  },
  spacer: {
    flex: 1
  }
});
