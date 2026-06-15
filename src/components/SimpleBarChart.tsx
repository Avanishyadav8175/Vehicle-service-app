import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { COLORS, SPACING } from '../utils/constants';

interface BarData {
  label: string;
  work: number;
  paid: number;
}

interface Props {
  data: BarData[];
}

const { width } = Dimensions.get('window');

export const SimpleBarChart: React.FC<Props> = ({ data }) => {
  if (!data || data.length === 0) return null;

  const maxVal = Math.max(...data.map(d => Math.max(d.work, d.paid)), 1);

  return (
    <View style={styles.container}>
      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: COLORS.primary }]} />
          <Text style={styles.legendText}>Work</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#22C55E' }]} />
          <Text style={styles.legendText}>Paid</Text>
        </View>
      </View>

      {/* Bars */}
      <View style={styles.chart}>
        {data.map((item, i) => (
          <View key={i} style={styles.barGroup}>
            <View style={styles.bars}>
              {/* Work bar */}
              <View style={styles.barWrap}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max((item.work / maxVal) * 100, 2),
                      backgroundColor: COLORS.primary,
                    },
                  ]}
                />
              </View>
              {/* Paid bar */}
              <View style={styles.barWrap}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max((item.paid / maxVal) * 100, 2),
                      backgroundColor: '#22C55E',
                    },
                  ]}
                />
              </View>
            </View>
            <Text style={styles.barLabel}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingTop: SPACING.sm },
  legend: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: SPACING.sm,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 11, color: COLORS.textSecondary },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 110,
    gap: 4,
  },
  barGroup: {
    flex: 1,
    alignItems: 'center',
  },
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: 100,
  },
  barWrap: {
    flex: 1,
    justifyContent: 'flex-end',
    height: 100,
  },
  bar: {
    borderRadius: 3,
    minHeight: 2,
  },
  barLabel: {
    fontSize: 9,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
});
