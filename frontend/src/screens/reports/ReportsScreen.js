import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { PieChart } from 'react-native-chart-kit';
import { useTheme } from '../../context/ThemeContext';
import { expenseApi } from '../../api/expenseApi';
import { formatCurrency } from '../../utils/currencyUtils';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';

const screenWidth = Dimensions.get('window').width;

export default function ReportsScreen() {
  const { colors, isDark } = useTheme();

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadSummary = async () => {
    try {
      const data = await expenseApi.getDashboardSummary();
      setSummary(data);
    } catch (e) {
      // silently ignore — empty state will be shown
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadSummary();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadSummary();
  };

  if (loading) return <LoadingSpinner />;

  const breakdown = summary?.categoryBreakdown || [];
  const hasData = breakdown.length > 0;

  const chartData = breakdown.map((item) => ({
    name: item.categoryName,
    amount: item.total,
    color: item.color,
    legendFontColor: colors.text,
    legendFontSize: 12,
  }));

  const savingsRate =
    summary && Number(summary.totalIncome) > 0
      ? Math.round(((summary.totalIncome - summary.totalExpense) / summary.totalIncome) * 100)
      : 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.scroll}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <Text style={[styles.title, { color: colors.text }]}>Reports</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Spending breakdown by category</Text>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total Spent</Text>
          <Text style={[styles.statValue, { color: colors.expense }]}>{formatCurrency(summary?.totalExpense || 0)}</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Savings Rate</Text>
          <Text style={[styles.statValue, { color: colors.income }]}>{savingsRate}%</Text>
        </View>
      </View>

      {hasData ? (
        <>
          <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <PieChart
              data={chartData}
              width={screenWidth - 72}
              height={200}
              chartConfig={{
                color: () => colors.text,
                labelColor: () => colors.text,
              }}
              accessor="amount"
              backgroundColor="transparent"
              paddingLeft="0"
              hasLegend={false}
            />
          </View>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>By Category</Text>
          {breakdown.map((item) => {
            const percentage = summary.totalExpense > 0 ? Math.round((item.total / summary.totalExpense) * 100) : 0;
            return (
              <View key={item.categoryName} style={styles.breakdownRow}>
                <View style={styles.breakdownLeft}>
                  <View style={[styles.dot, { backgroundColor: item.color }]} />
                  <Text style={[styles.breakdownName, { color: colors.text }]}>{item.categoryName}</Text>
                </View>
                <View style={styles.breakdownRight}>
                  <Text style={[styles.breakdownAmount, { color: colors.text }]}>{formatCurrency(item.total)}</Text>
                  <Text style={[styles.breakdownPercent, { color: colors.textSecondary }]}>{percentage}%</Text>
                </View>
              </View>
            );
          })}
        </>
      ) : (
        <EmptyState
          icon="pie-chart-outline"
          title="No spending data yet"
          subtitle="Add a few expenses to see your category breakdown here"
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingTop: 60, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 4, marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  statCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 16 },
  statLabel: { fontSize: 12, marginBottom: 6 },
  statValue: { fontSize: 18, fontWeight: '800' },
  chartCard: { borderRadius: 16, borderWidth: 1, padding: 16, alignItems: 'center', marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  breakdownLeft: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  breakdownName: { fontSize: 14, fontWeight: '600' },
  breakdownRight: { alignItems: 'flex-end' },
  breakdownAmount: { fontSize: 14, fontWeight: '700' },
  breakdownPercent: { fontSize: 11, marginTop: 2 },
});
