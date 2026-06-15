import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList, KeyboardAvoidingView, Platform,
  StyleSheet, Text, TextInput, TouchableOpacity, View
} from 'react-native';
import { Message, messagesApi } from '../../api/messages';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { useAuthStore } from '../../store/authStore';
import { COLORS } from '../../utils/constants';

export const ClientMessagesScreen: React.FC = () => {
  const { user } = useAuthStore();
  const [adminName, setAdminName] = useState('Admin');
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await messagesApi.getClientThread();
      setAdminName(res.admin?.name ?? 'Admin');
      setMessages(res.messages ?? []);
    } catch { }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      await messagesApi.sendClientMessage(text.trim());
      setText('');
      load();
    } catch { }
    finally { setSending(false); }
  };

  return (
    <KeyboardAvoidingView style={S.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={S.header}>
        <Text style={S.title}>Messages</Text>
        <Text style={S.sub}>Chat with {adminName}</Text>
      </View>

      {loading ? (
        <View style={{ padding: 20 }}>{[1, 2, 3].map(i => <CardSkeleton key={i} />)}</View>
      ) : (
        <FlatList
          data={messages}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={S.list}
          renderItem={({ item }) => {
            const mine = item.sender_id === user?.id;
            return (
              <View style={[S.bubble, mine ? S.mine : S.other]}>
                <Text style={[S.bubbleText, mine ? S.mineText : S.otherText]}>{item.message}</Text>
                <Text style={[S.time, mine && { color: 'rgba(255,255,255,0.75)' }]}>
                  {new Date(item.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={S.empty}>
              <Text style={S.emptyIcon}>💬</Text>
              <Text style={S.emptyText}>Abhi koi message nahi</Text>
            </View>
          }
        />
      )}

      <View style={S.inputRow}>
        <TextInput
          style={S.input}
          placeholder="Message likhein..."
          placeholderTextColor="#94A3B8"
          value={text}
          onChangeText={setText}
          multiline
        />
        <TouchableOpacity style={[S.sendBtn, (!text.trim() || sending) && { opacity: 0.5 }]} onPress={send} disabled={!text.trim() || sending}>
          <Text style={S.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { padding: 18, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  title: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  sub: { fontSize: 12, color: '#64748B', marginTop: 3 },
  list: { padding: 16, paddingBottom: 20 },
  bubble: { maxWidth: '80%', borderRadius: 16, padding: 12, marginBottom: 8 },
  mine: { backgroundColor: COLORS.primary, alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  other: { backgroundColor: '#fff', alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  mineText: { color: '#fff' },
  otherText: { color: '#0F172A' },
  time: { fontSize: 10, color: '#94A3B8', marginTop: 4, textAlign: 'right' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 42 },
  emptyText: { fontSize: 13, color: '#94A3B8', marginTop: 10 },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, padding: 12, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  input: { flex: 1, maxHeight: 100, borderWidth: 1.5, borderColor: '#E2E8F0', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, color: '#0F172A', backgroundColor: '#F8FAFC' },
  sendBtn: { backgroundColor: COLORS.primary, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12 },
  sendText: { color: '#fff', fontWeight: '800', fontSize: 12 },
});
