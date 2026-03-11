import React, { useMemo, useState } from 'react';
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
import CustomButton from '../components/CustomButton';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import useFeedback from '../hooks/useFeedback';
import { palette, shadow } from '../theme/palette';
import { formatDate } from '../utils/formatters';

export default function FeedbackScreen() {
  const { user, isAuthenticated } = useAuth();
  const { isSubmitting, userTickets, errorMessage, sendFeedback } = useFeedback(user?.uid);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitInfo, setSubmitInfo] = useState('');

  const onSubmit = async () => {
    setSubmitInfo('');
    if (!subject.trim() || !message.trim()) {
      setSubmitInfo('Please fill in subject and message.');
      return;
    }

    const ok = await sendFeedback({
      userEmail: user?.email || 'no-email@qis.edu.in',
      subject: subject.trim(),
      message: message.trim()
    });

    if (ok) {
      setSubject('');
      setMessage('');
      setSubmitInfo('Ticket submitted successfully.');
    } else {
      setSubmitInfo('Submission failed. Please try again.');
    }
  };

  const sortedTickets = useMemo(
    () => [...userTickets].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)),
    [userTickets]
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={sortedTickets}
        keyExtractor={(item) => item.id || `${item.timestamp}-${item.subject}`}
        contentContainerStyle={styles.contentContainer}
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            <Header
              title="Student Support"
              subtitle="Submit issues and track your service tickets."
            />

            {!isAuthenticated ? (
              <EmptyState
                title="Login required"
                description="Please sign in to submit and view support tickets."
              />
            ) : (
              <View style={styles.formWrap}>
                <View style={styles.inputWrap}>
                  <MaterialCommunityIcons name="form-textbox" size={16} color={palette.textMuted} />
                <TextInput
                  value={subject}
                  onChangeText={setSubject}
                  placeholder="Subject"
                  placeholderTextColor={palette.textMuted}
                  style={styles.input}
                />
                </View>
                <View style={styles.inputWrapTop}>
                  <MaterialCommunityIcons name="message-outline" size={16} color={palette.textMuted} />
                <TextInput
                  value={message}
                  onChangeText={setMessage}
                  placeholder="Describe your issue"
                  placeholderTextColor={palette.textMuted}
                  style={[styles.input, styles.messageInput]}
                  multiline
                />
                </View>
                <CustomButton
                  title={isSubmitting ? 'Submitting...' : 'Submit Ticket'}
                  icon="send-outline"
                  onPress={onSubmit}
                  loading={isSubmitting}
                />
                {!!(submitInfo || errorMessage) && (
                  <Text style={styles.infoText}>{submitInfo || errorMessage}</Text>
                )}
              </View>
            )}

            <Text style={styles.sectionTitle}>Your Service Tokens</Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <EmptyState
            title="No tickets yet"
            description="Submit your first support ticket from the form above."
          />
        }
        renderItem={({ item }) => (
          <View style={styles.ticketCard}>
            <View style={styles.ticketTopRow}>
              <Text style={styles.ticketCode}>{(item.id || 'pending').slice(0, 8).toUpperCase()}</Text>
              <View style={styles.statusChip}>
                <Text style={styles.ticketStatus}>{(item.status || 'pending').toUpperCase()}</Text>
              </View>
            </View>
            <Text style={styles.ticketSubject}>{item.subject}</Text>
            <View style={styles.ticketMetaWrap}>
              <MaterialCommunityIcons name="clock-outline" size={12} color={palette.textMuted} />
              <Text style={styles.ticketMeta}>{formatDate(item.timestamp)}</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.background },
  contentContainer: { padding: 16, paddingBottom: 40, flexGrow: 1 },
  headerWrap: { gap: 12, marginBottom: 16 },
  formWrap: {
    backgroundColor: palette.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 12,
    gap: 10,
    ...shadow.card
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: palette.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: 12
  },
  inputWrapTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    backgroundColor: palette.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    color: palette.text
  },
  messageInput: { minHeight: 90, textAlignVertical: 'top', paddingVertical: 0 },
  sectionTitle: { marginTop: 8, fontWeight: '800', color: palette.text },
  infoText: { fontSize: 12, color: palette.textMuted },
  separator: { height: 10 },
  ticketCard: {
    backgroundColor: palette.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 13,
    ...shadow.card
  },
  ticketTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  ticketCode: { fontWeight: '800', color: palette.primary, fontSize: 14 },
  ticketSubject: { marginTop: 6, color: palette.text, fontSize: 14, fontWeight: '600' },
  ticketMetaWrap: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  ticketMeta: { color: palette.textMuted, fontSize: 12 },
  statusChip: {
    backgroundColor: palette.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4
  },
  ticketStatus: { color: palette.primary, fontSize: 11, fontWeight: '700' }
});
