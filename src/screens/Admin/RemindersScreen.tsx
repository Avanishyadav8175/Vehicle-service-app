import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert, FlatList, Linking, RefreshControl,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { ClientWithDue, Reminder, remindersApi } from '../../api/reminders';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { COLORS } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/helpers';

export const RemindersScreen: React.FC = () => {
  const [clients, setClients] = useState<ClientWithDue[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await remindersApi.getAll();
      setClients(res.clients);
      setReminders(res.reminders);
    } catch { }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const sendWhatsApp = async (client: ClientWithDue) => {
    try {
      const res = await remindersApi.send(client.id);
      await load();
      Linking.openURL(res.whatsapp).catch(() => Alert.alert('Error', 'WhatsApp open nahi ho saka'));
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message ?? 'Reminder send nahi ho saka');
    }
  };

  const sendBulk = () => {
    Alert.alert(
      'Bulk Reminder',
      `${clients.length} clients ko reminder bhejein?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create', onPress: async () => {
            try {
              const res = await remindersApi.bulk();
              Alert.alert('Done', res.message);
              load();
            } catch { Alert.alert('Error', 'Bulk reminder create nahi ho saka'); }
          }
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: ClientWithDue }) => (
    <View style={S.card}>
      <View style={S.cardTop}>
        <View style={S.ava}>
          <Text style={S.avaT}>{item.name[0].toUpperCase()}</Text>
        </View>
        <View style={S.info}>
          <Text style={S.name}>{item.name}</Text>
          <Text style={S.sub}>{item.mobile}{item.village ? ` · ${item.village}` : ''}</Text>
        </View>
        <View style={S.dueBox}>
          <Text style={S.dueAmt}>{formatCurrency(item.due)}</Text>
          <Text style={S.dueLabel}>बकाया</Text>
        </View>
      </View>
      <View style={S.cardBottom}>
        <View style={S.progressWrap}>
          <View style={[S.progressBar, { width: `${Math.min((item.total_paid / Math.max(item.total_work, 1)) * 100, 100)}%` as any }]} />
        </View>
        <Text style={S.progressText}>
          {formatCurrency(item.total_paid)} / {formatCurrency(item.total_work)} paid
        </Text>
        <TouchableOpacity style={S.waBtn} onPress={() => sendWhatsApp(item)} activeOpacity={0.8}>
          <Text style={S.waBtnText}>📱 WhatsApp Reminder</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={S.root}>
      {/* Header */}
      <View style={S.header}>
        <View style={S.headerLeft}>
          <Text style={S.headerTitle}>{clients.length} clients का बकाया है</Text>
        </View>
        {clients.length > 0 && (
          <TouchableOpacity style={S.bulkBtn} onPress={sendBulk} activeOpacity={0.8}>
            <Text style={S.bulkBtnText}>📢 Bulk</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={{ padding: 20 }}>{[1, 2, 3].map(i => <CardSkeleton key={i} />)}</View>
      ) : (
        <FlatList
          data={clients}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={S.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[COLORS.primary]} />}
          renderItem={renderItem}
          ListHeaderComponent={reminders.length > 0 ? (
            <View style={S.history}>
              <Text style={S.historyTitle}>Recent Reminders</Text>
              {reminders.slice(0, 5).map(r => (
                <View key={r.id} style={S.historyRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={S.historyClient}>{r.client?.name ?? 'Client'}</Text>
                    <Text style={S.historyMsg} numberOfLines={2}>{r.message}</Text>
                  </View>
                  <Text style={S.historyDate}>{formatDate(r.sent_at ?? r.created_at)}</Text>
                </View>
              ))}
            </View>
          ) : null}
          ListEmptyComponent={
            <EmptyState title="सभी भुगतान हो गए!" subtitle="कोई बकाया नहीं है" />
          }
        />
      )}
    </View>
  );
};

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  headerLeft: {},
  headerTitle: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  bulkBtn: { backgroundColor: '#FFF7ED', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5, borderColor: '#FED7AA' },
  bulkBtnText: { fontSize: 13, fontWeight: '700', color: '#F97316' },

  list: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  ava: { width: 44, height: 44, borderRadius: 13, backgroundColor: '#FEF2F2', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avaT: { color: '#EF4444', fontWeight: '800', fontSize: 17 },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  sub: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  dueBox: { alignItems: 'flex-end' },
  dueAmt: { fontSize: 16, fontWeight: '800', color: '#EF4444' },
  dueLabel: { fontSize: 10, color: '#94A3B8', marginTop: 2 },

  cardBottom: {},
  progressWrap: { height: 6, backgroundColor: '#F1F5F9', borderRadius: 3, marginBottom: 6, overflow: 'hidden' },
  progressBar: { height: 6, backgroundColor: '#22C55E', borderRadius: 3 },
  progressText: { fontSize: 11, color: '#64748B', marginBottom: 10 },
  waBtn: {
    backgroundColor: '#DCFCE7', borderRadius: 12, paddingVertical: 10,
    alignItems: 'center', borderWidth: 1.5, borderColor: '#BBF7D0',
  },
  waBtnText: { fontSize: 13, fontWeight: '700', color: '#16A34A' },
  history: {
    backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  historyTitle: { fontSize: 14, fontWeight: '800', color: '#0F172A', marginBottom: 8 },
  historyRow: { flexDirection: 'row', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  historyClient: { fontSize: 12, fontWeight: '700', color: '#0F172A' },
  historyMsg: { fontSize: 11, color: '#64748B', marginTop: 2 },
  historyDate: { fontSize: 10, color: '#94A3B8' },
});
