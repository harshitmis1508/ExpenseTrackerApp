import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { expenseApi } from '../../api/expenseApi';
import { formatCurrency } from '../../utils/currencyUtils';
import { currentMonthLabel } from '../../utils/dateUtils';
import ExpenseCard from '../../components/ExpenseCard';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function HomeScreen({ navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadSummary = async () => {
    try {
      const data = await expenseApi.getDashboardSummary();
      setSummary(data);
    } catch (e) {
      // Dashboard failing to load isn't fatal — just show empty state below.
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

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.scroll}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>Welcome back,</Text>
          <Text style={[styles.userName, { color: colors.text }]}>{user?.fullName?.split(' ')[0] || 'there'}</Text>
        </View>
        <TouchableOpacity
          style={[styles.avatarCircle, { backgroundColor: colors.primaryLight }]}
          onPress={() => navigation.navigate('SettingsTab')}
        >
          <Ionicons name="person" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.balanceCard, { backgroundColor: colors.primary }]}>
        <Text style={styles.balanceLabel}>Total Balance • {currentMonthLabel()}</Text>
        <Text style={styles.balanceAmount}>{formatCurrency(summary?.balance || 0)}</Text>

        <View style={styles.balanceRow}>
          <View style={styles.balanceItem}>
            <View style={styles.balanceItemHeader}>
              <Ionicons name="arrow-down-circle" size={16} color="#B9F6CA" />
              <Text style={styles.balanceItemLabel}>Income</Text>
            </View>
            <Text style={styles.balanceItemValue}>{formatCurrency(summary?.totalIncome || 0)}</Text>
          </View>
          <View style={styles.balanceItem}>
            <View style={styles.balanceItemHeader}>
              <Ionicons name="arrow-up-circle" size={16} color="#FFCDD2" />
              <Text style={styles.balanceItemLabel}>Expense</Text>
            </View>
            <Text style={styles.balanceItemValue}>{formatCurrency(summary?.totalExpense || 0)}</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => navigation.navigate('AddEditExpense')}
        activeOpacity={0.7}
      >
        <Ionicons name="add-circle" size={22} color={colors.primary} />
        <Text style={[styles.addButtonText, { color: colors.text }]}>Add Transaction</Text>
      </TouchableOpacity>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Transactions</Text>
        <TouchableOpacity onPress={() => navigation.navigate('ExpensesTab')}>
          <Text style={{ color: colors.primary, fontWeight: '600', fontSize: 13 }}>See all</Text>
        </TouchableOpacity>
      </View>

      {summary?.recentTransactions?.length ? (
        summary.recentTransactions.map((item) => (
          <ExpenseCard
            key={item.id}
            expense={item}
            onPress={() => navigation.navigate('AddEditExpense', { expense: item })}
          />
        ))
      ) : (
        <EmptyState
          icon="receipt-outline"
          title="No transactions yet"
          subtitle="Tap 'Add Transaction' to log your first expense or income"
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 13 },
  userName: { fontSize: 22, fontWeight: '800', marginTop: 2 },
  avatarCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  balanceCard: { borderRadius: 20, padding: 22, marginBottom: 18 },
  balanceLabel: { color: '#EDEBFF', fontSize: 13, fontWeight: '600' },
  balanceAmount: { color: '#FFFFFF', fontSize: 34, fontWeight: '800', marginTop: 6, marginBottom: 18 },
  balanceRow: { flexDirection: 'row', justifyContent: 'space-between' },
  balanceItem: { flex: 1 },
  balanceItemHeader: { flexDirection: 'row', alignItems: 'center' },
  balanceItemLabel: { color: '#EDEBFF', fontSize: 12, marginLeft: 6 },
  balanceItemValue: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', marginTop: 4 },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 24,
  },
  addButtonText: { fontWeight: '700', fontSize: 14, marginLeft: 8 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
});
