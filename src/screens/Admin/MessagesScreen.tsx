import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList, KeyboardAvoidingView, Platform, RefreshControl,
  StyleSheet, Text, TextInput, TouchableOpacity, View
} from 'react-native';
import { Message, messagesApi } from '../../api/messages';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { useAuthStore } from '../../store/authStore';
import { COLORS } from '../../utils/constants';

// ── Conversations List ────────────────────────────────────────────────────────
export const MessagesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await messagesApi.getAll();
      setConversations(Array.isArray(res) ? res : []);
    } catch { }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  return (
    <View style={S.root}>
      {loading ? (
        <View style={{ padding: 20 }}>{[1, 2, 3].map(i => <CardSkeleton key={i} />)}</View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={item => String(item.client?.id ?? item.client_id)}
          contentContainerStyle={S.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[COLORS.primary]} />}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={S.card}
              onPress={() => navigation.navigate('MessageThread', { clientId: item.client.id, clientName: item.client.name })}
              activeOpacity={0.75}
            >
              <View style={S.ava}>
                <Text style={S.avaT}>{item.client.name[0].toUpperCase()}</Text>
              </View>
              <View style={S.info}>
                <Text style={S.name}>{item.client.name}</Text>
                <Text style={S.sub} numberOfLines={1}>{item.last_message?.message ?? item.client.mobile}</Text>
              </View>
              {item.unread > 0 ? <View style={S.unread}><Text style={S.unreadT}>{item.unread}</Text></View> : <Text style={S.arrow}>💬</Text>}
            </TouchableOpacity>
          )}
          ListEmptyComponent={<EmptyState title="कोई conversation नहीं" />}
        />
      )}
    </View>
  );
};

// ── Message Thread ────────────────────────────────────────────────────────────
export const MessageThreadScreen: React.FC = () => {
  const route = useRoute<any>();
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await messagesApi.getThread(route.params.clientId);
      setMessages(Array.isArray(res) ? res : []);
    } catch { }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const handleSend = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      await messagesApi.reply(route.params.clientId, text.trim());
      setText('');
      load();
    } catch { }
    finally { setSending(false); }
  };

  return (
    <KeyboardAvoidingView style={S.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {loading ? (
        <View style={{ padding: 20 }}>{[1, 2, 3].map(i => <CardSkeleton key={i} />)}</View>
      ) : (
        <FlatList
          data={messages}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={S.msgList}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const isMine = item.sender_id === user?.id;
            return (
              <View style={[S.bubble, isMine ? S.bubbleMine : S.bubbleOther]}>
                <Text style={[S.bubbleText, isMine ? S.bubbleTextMine : S.bubbleTextOther]}>
                  {item.message}
                </Text>
                <Text style={[S.bubbleTime, isMine ? { color: 'rgba(255,255,255,0.7)' } : { color: '#94A3B8' }]}>
                  {new Date(item.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingTop: 60 }}>
              <Text style={{ fontSize: 40 }}>💬</Text>
              <Text style={{ color: '#94A3B8', marginTop: 12, fontSize: 14 }}>अभी कोई संदेश नहीं</Text>
            </View>
          }
        />
      )}
      {/* Input */}
      <View style={S.inputRow}>
        <TextInput
          style={S.msgInput}
          placeholder="संदेश लिखें..."
          placeholderTextColor="#94A3B8"
          value={text}
          onChangeText={setText}
          multiline
        />
        <TouchableOpacity
          style={[S.sendBtn, (!text.trim() || sending) && { opacity: 0.5 }]}
          onPress={handleSend}
          disabled={!text.trim() || sending}
          activeOpacity={0.8}
        >
          <Text style={S.sendIcon}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  list: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  ava: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avaT: { color: '#3B82F6', fontWeight: '800', fontSize: 18 },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  sub: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  arrow: { fontSize: 20 },
  unread: { minWidth: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  unreadT: { color: '#fff', fontWeight: '800', fontSize: 11 },

  msgList: { padding: 16, paddingBottom: 20 },
  bubble: { maxWidth: '80%', borderRadius: 16, padding: 12, marginBottom: 8 },
  bubbleMine: { backgroundColor: COLORS.primary, alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  bubbleOther: { backgroundColor: '#fff', alignSelf: 'flex-start', borderBottomLeftRadius: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 1 },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  bubbleTextMine: { color: '#fff' },
  bubbleTextOther: { color: '#0F172A' },
  bubbleTime: { fontSize: 10, marginTop: 4, textAlign: 'right' },

  inputRow: {
    flexDirection: 'row', alignItems: 'flex-end', padding: 12,
    backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#F1F5F9',
    gap: 10,
  },
  msgInput: {
    flex: 1, backgroundColor: '#F8FAFC', borderRadius: 20, paddingHorizontal: 16,
    paddingVertical: 10, fontSize: 14, color: '#0F172A', maxHeight: 100,
    borderWidth: 1.5, borderColor: '#E2E8F0',
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  sendIcon: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
