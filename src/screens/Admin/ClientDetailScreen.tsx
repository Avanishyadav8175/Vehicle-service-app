import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { clientsApi } from '../../api/clients';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { Payment, WorkEntry } from '../../types';
import { BORDER_RADIUS, COLORS, SPACING } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/helpers';

export const ClientDetailScreen: React.FC = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const [client, setClient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try { const res = await clientsApi.getOne(route.params.clientId); setClient(res); }
    catch { } finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <View style={{ padding: SPACING.md }}><CardSkeleton /><CardSkeleton /></View>;
  if (!client) return <View style={styles.center}><Text>Client nahi mila</Text></View>;

  const totalWork = client.total_work ?? 0;
  const totalPaid = client.total_paid ?? 0;
  const balance = client.balance_due ?? (totalWork - totalPaid);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[COLORS.primary]} />}>

      {/* Client Info */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{client.name[0].toUpperCase()}</Text></View>
        <View style={styles.profileInfo}>
          <Text style={styles.clientName}>{client.name}</Text>
          <Text style={styles.clientSub}>{client.mobile} {client.village ? `· ${client.village}` : ''}</Text>
          {client.address && <Text style={styles.clientSub}>{client.address}</Text>}
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('AddClient', { client })} style={styles.editBtn}>
          <Text style={styles.editBtnText}>✏️ Edit</Text>
        </TouchableOpacity>
      </View>

      {/* Balance Summary */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Total Work</Text>
          <Text style={[styles.summaryValue, { color: COLORS.danger }]}>{formatCurrency(totalWork)}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Total Paid</Text>
          <Text style={[styles.summaryValue, { color: COLORS.success }]}>{formatCurrency(totalPaid)}</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Balance Due</Text>
          <Text style={[styles.summaryValue, { color: balance > 0 ? COLORS.danger : COLORS.success }]}>{formatCurrency(balance)}</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('AddWorkEntry', { clientId: client.id })}>
          <Text style={styles.actionIcon}>📋</Text>
          <Text style={styles.actionLabel}>Add Work</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('AddPayment', { clientId: client.id })}>
          <Text style={styles.actionIcon}>💰</Text>
          <Text style={styles.actionLabel}>Add Payment</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('CreateInvoice', { clientId: client.id })}>
          <Text style={styles.actionIcon}>🧾</Text>
          <Text style={styles.actionLabel}>Invoice</Text>
        </TouchableOpacity>
      </View>

      {/* Recent Work */}
      {client.work_entries?.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recent Work</Text>
          {client.work_entries.slice(0, 5).map((e: WorkEntry, i: number) => (
            <View key={i} style={styles.row}>
              <View style={styles.rowLeft}>
                <Text style={styles.rowTitle}>{e.service?.name ?? '—'}</Text>
                <Text style={styles.rowSub}>{formatDate(e.work_date)} · {e.quantity} {e.service?.unit ?? ''}</Text>
              </View>
              <Text style={styles.rowAmount}>{formatCurrency(e.total_amount)}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Recent Payments */}
      {client.payments?.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recent Payments</Text>
          {client.payments.slice(0, 5).map((p: Payment, i: number) => (
            <View key={i} style={styles.row}>
              <View style={styles.rowLeft}>
                <Text style={styles.rowTitle}>{p.payment_method}</Text>
                <Text style={styles.rowSub}>{formatDate(p.payment_date)}</Text>
              </View>
              <Text style={[styles.rowAmount, { color: COLORS.success }]}>{formatCurrency(p.amount)}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  profileCard: {
    backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md, padding: SPACING.md,
    flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { color: COLORS.primary, fontWeight: 'bold', fontSize: 20 },
  profileInfo: { flex: 1 },
  clientName: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  clientSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  editBtn: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  editBtnText: { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
  summaryRow: {
    flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryLabel: { fontSize: 10, color: COLORS.textSecondary, marginBottom: 4 },
  summaryValue: { fontSize: 14, fontWeight: 'bold' },
  summaryDivider: { width: 1, backgroundColor: COLORS.border },
  actionsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  actionCard: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md, padding: SPACING.md,
    alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  actionIcon: { fontSize: 24, marginBottom: 4 },
  actionLabel: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '500' },
  card: {
    backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  cardTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: SPACING.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  rowLeft: { flex: 1 },
  rowTitle: { fontSize: 13, fontWeight: '500', color: COLORS.text },
  rowSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  rowAmount: { fontSize: 13, fontWeight: 'bold', color: COLORS.text },
});
