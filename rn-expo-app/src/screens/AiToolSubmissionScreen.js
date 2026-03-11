import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/Header';
import EmptyState from '../components/EmptyState';
import CustomButton from '../components/CustomButton';
import { useAuth } from '../context/AuthContext';
import { aiToolsRepository } from '../repositories/aiToolsRepository';
import { palette, shadow } from '../theme/palette';
import { formatDate } from '../utils/formatters';

const CATEGORY_OPTIONS = [
  'LLM',
  'Coding',
  'Study',
  'Design',
  'Research',
  'Productivity',
  'General'
];

function statusStyle(status) {
  if (status === 'approved') {
    return { chip: styles.approvedChip, text: styles.approvedText };
  }

  if (status === 'rejected') {
    return { chip: styles.rejectedChip, text: styles.rejectedText };
  }

  return { chip: styles.pendingChip, text: styles.pendingText };
}

export default function AiToolSubmissionScreen({ navigation }) {
  const { user, isAuthenticated } = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [iconUrl, setIconUrl] = useState('');
  const [category, setCategory] = useState('General');
  const [submissions, setSubmissions] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [infoText, setInfoText] = useState('');

  const canSubmit = useMemo(() => {
    return Boolean(
      name.trim() &&
      description.trim() &&
      url.trim() &&
      isAuthenticated &&
      !user?.isGuest
    );
  }, [name, description, url, isAuthenticated, user?.isGuest]);

  useEffect(() => {
    if (!user?.uid) {
      setSubmissions([]);
      return undefined;
    }

    const unsub = aiToolsRepository.getUserAiToolSubmissions(
      user.uid,
      (items) => setSubmissions(items),
      (error) => setInfoText(error?.message || 'Unable to load submissions')
    );

    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [user?.uid]);

  const onSubmit = async () => {
    if (!canSubmit) {
      setInfoText('Login with Google and complete required fields to submit.');
      return;
    }

    setIsSubmitting(true);
    setInfoText('');

    try {
      await aiToolsRepository.submitAiToolSubmission({
        name: name.trim(),
        description: description.trim(),
        url: url.trim(),
        iconUrl: iconUrl.trim(),
        category,
        submittedByUserId: user.uid,
        submittedByEmail: user.email || 'unknown@hivenews.local',
        submittedByName: user.displayName || 'Student',
        status: 'pending',
        reviewNote: '',
        reviewedBy: '',
        reviewedAt: null,
        createdAt: Date.now(),
        updatedAt: Date.now()
      });

      setName('');
      setDescription('');
      setUrl('');
      setIconUrl('');
      setCategory('General');
      setInfoText('Submitted successfully. The admin team will review your tool.');
    } catch (error) {
      setInfoText(error?.message || 'Submission failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAuthenticated || user?.isGuest) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Header
            title="Submit AI Tool"
            subtitle="Student submissions require authenticated login."
          />

          <EmptyState
            title="Login required"
            description="Please sign in with Google to submit AI tools for review."
          />

          <View style={styles.loginBtnWrap}>
            <CustomButton
              title="Go to Login"
              icon="login"
              onPress={() => navigation.replace('Login')}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={submissions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.contentContainer}
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            <Header
              title="Submit AI Tool"
              subtitle="Share useful AI tools. Admin approval publishes them to the AI Tools Hub."
            />

            <View style={styles.formCard}>
              <View style={styles.inputWrap}>
                <MaterialCommunityIcons name="robot-outline" size={17} color={palette.textMuted} />
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Tool name"
                  placeholderTextColor={palette.textMuted}
                  style={styles.input}
                />
              </View>

              <View style={styles.inputWrapTop}>
                <MaterialCommunityIcons name="text-box-outline" size={17} color={palette.textMuted} />
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="What does this tool do?"
                  placeholderTextColor={palette.textMuted}
                  style={[styles.input, styles.multilineInput]}
                  multiline
                />
              </View>

              <View style={styles.inputWrap}>
                <MaterialCommunityIcons name="link-variant" size={17} color={palette.textMuted} />
                <TextInput
                  value={url}
                  onChangeText={setUrl}
                  placeholder="https://tool-url.com"
                  placeholderTextColor={palette.textMuted}
                  style={styles.input}
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputWrap}>
                <MaterialCommunityIcons name="image-outline" size={17} color={palette.textMuted} />
                <TextInput
                  value={iconUrl}
                  onChangeText={setIconUrl}
                  placeholder="Icon URL (optional)"
                  placeholderTextColor={palette.textMuted}
                  style={styles.input}
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.categoriesRow}>
                {CATEGORY_OPTIONS.map((item) => {
                  const active = item === category;
                  return (
                    <Text
                      key={item}
                      onPress={() => setCategory(item)}
                      style={[styles.categoryChip, active ? styles.categoryChipActive : null]}
                    >
                      {item}
                    </Text>
                  );
                })}
              </View>

              <CustomButton
                title={isSubmitting ? 'Submitting...' : 'Submit for Review'}
                icon="send-outline"
                loading={isSubmitting}
                onPress={onSubmit}
                variant={canSubmit ? 'primary' : 'neutral'}
              />

              {infoText ? <Text style={styles.infoText}>{infoText}</Text> : null}
            </View>

            <Text style={styles.sectionTitle}>Your Submission History</Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <EmptyState
            title="No submissions yet"
            description="Your pending/approved/rejected submissions will appear here."
          />
        }
        renderItem={({ item }) => {
          const statusStyles = statusStyle(item.status);

          return (
            <View style={styles.submissionCard}>
              <View style={styles.topRow}>
                <Text style={styles.toolName}>{item.name}</Text>
                <View style={[styles.statusChip, statusStyles.chip]}>
                  <Text style={[styles.statusText, statusStyles.text]}>{item.status}</Text>
                </View>
              </View>

              <Text style={styles.toolMeta}>{item.category} • {formatDate(item.createdAt)}</Text>
              <Text style={styles.toolDesc} numberOfLines={3}>{item.description}</Text>

              {item.reviewNote ? (
                <View style={styles.reviewNoteBox}>
                  <Text style={styles.reviewTitle}>Admin Note</Text>
                  <Text style={styles.reviewText}>{item.reviewNote}</Text>
                </View>
              ) : null}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.background },
  container: { flex: 1, padding: 16 },
  contentContainer: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  headerWrap: { gap: 12, marginBottom: 16 },
  formCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    padding: 12,
    gap: 10,
    ...shadow.card
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.background,
    paddingHorizontal: 12
  },
  inputWrapTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.background,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  input: {
    flex: 1,
    color: palette.text,
    paddingVertical: 10
  },
  multilineInput: {
    minHeight: 82,
    textAlignVertical: 'top',
    paddingVertical: 0
  },
  categoriesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  categoryChip: {
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.border,
    color: palette.textMuted,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
    fontSize: 12,
    fontWeight: '700'
  },
  categoryChipActive: {
    backgroundColor: palette.primarySoft,
    borderColor: palette.primary,
    color: palette.primary
  },
  infoText: {
    color: palette.textMuted,
    fontSize: 12
  },
  sectionTitle: {
    marginTop: 8,
    color: palette.text,
    fontSize: 15,
    fontWeight: '800'
  },
  separator: { height: 10 },
  submissionCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    padding: 13,
    ...shadow.card
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10
  },
  toolName: {
    flex: 1,
    color: palette.text,
    fontWeight: '800',
    fontSize: 15
  },
  toolMeta: {
    marginTop: 5,
    color: palette.textMuted,
    fontSize: 12
  },
  toolDesc: {
    marginTop: 8,
    color: palette.text,
    fontSize: 14,
    lineHeight: 20
  },
  statusChip: {
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase'
  },
  pendingChip: { backgroundColor: '#FEF3C7' },
  pendingText: { color: '#92400E' },
  approvedChip: { backgroundColor: '#DCFCE7' },
  approvedText: { color: '#166534' },
  rejectedChip: { backgroundColor: '#FEE2E2' },
  rejectedText: { color: '#991B1B' },
  reviewNoteBox: {
    marginTop: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.background,
    padding: 10
  },
  reviewTitle: {
    color: palette.text,
    fontWeight: '700',
    fontSize: 12
  },
  reviewText: {
    marginTop: 4,
    color: palette.textMuted,
    fontSize: 13,
    lineHeight: 18
  },
  loginBtnWrap: {
    marginTop: 16
  }
});
