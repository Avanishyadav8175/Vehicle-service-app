import { useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { invoicesApi } from '../../api/services';
import { Badge } from '../../components/Badge';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { Payment, WorkEntry } from '../../types';
import { BORDER_RADIUS, COLORS, SPACING } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/helpers';

export const InvoiceDetailScreen: React.FC = () => {
  const route = useRoute<any>();
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const res = await invoicesApi.getOne(route.params.invoiceId);
      setInvoice(res);
    } catch { }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <View style={{ padding: SPACING.md }}><CardSkeleton /><CardSkeleton /></View>;
  if (!invoice) return <View style={styles.center}><Text>Invoice nahi mila</Text></View>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[COLORS.primary]} />}>

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.invoiceNo}>{invoice.invoice_number}</Text>
          <Text style={styles.clientName}>{invoice.client?.name ?? '—'}</Text>
          <Text style={styles.period}>{formatDate(invoice.from_date)} → {formatDate(invoice.to_date)}</Text>
        </View>
        <Badge status={invoice.status} />
      </View>

      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Total</Text>
          <Text style={styles.summaryValue}>{formatCurrency(invoice.total_amount)}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Paid</Text>
          <Text style={[styles.summaryValue, { color: COLORS.success }]}>{formatCurrency(invoice.paid_amount)}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Due</Text>
          <Text style={[styles.summaryValue, { color: COLORS.danger }]}>{formatCurrency(invoice.due_amount)}</Text>
        </View>
      </View>

      {/* Work Entries */}
      {invoice.work_entries?.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Work Entries</Text>
          {invoice.work_entries.map((e: WorkEntry, i: number) => (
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

      {/* Payments */}
      {invoice.payments?.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Payments</Text>
          {invoice.payments.map((p: Payment, i: number) => (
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

      {invoice.notes && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Notes</Text>
          <Text style={styles.notes}>{invoice.notes}</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.md,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  invoiceNo: { fontSize: 16, fontWeight: 'bold', color: COLORS.primary },
  clientName: { fontSize: 15, fontWeight: '600', color: COLORS.text, marginTop: 4 },
  period: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  summaryRow: {
    flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryLabel: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 4 },
  summaryValue: { fontSize: 15, fontWeight: 'bold', color: COLORS.text },
  card: {
    backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  cardTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: SPACING.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  rowLeft: { flex: 1 },
  rowTitle: { fontSize: 13, fontWeight: '500', color: COLORS.text },
  rowSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  rowAmount: { fontSize: 13, fontWeight: 'bold', color: COLORS.text },
  notes: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20 },
});
