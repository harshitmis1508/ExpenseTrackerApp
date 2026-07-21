import React, { useCallback, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { expenseApi } from '../../api/expenseApi';
import ExpenseCard from '../../components/ExpenseCard';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';

const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'EXPENSE', label: 'Expenses' },
  { key: 'INCOME', label: 'Income' },
];

export default function ExpenseListScreen({ navigation }) {
  const { colors } = useTheme();

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');

  const loadExpenses = async () => {
    try {
      const data = await expenseApi.getAll();
      setExpenses(data);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadExpenses();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadExpenses();
  };

  const handleDelete = (expense) => {
    Alert.alert('Delete transaction', `Delete "${expense.title}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await expenseApi.remove(expense.id);
            setExpenses((prev) => prev.filter((e) => e.id !== expense.id));
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        },
      },
    ]);
  };

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const matchesFilter = activeFilter === 'ALL' || e.type === activeFilter;
      const matchesSearch =
        !searchText.trim() ||
        e.title.toLowerCase().includes(searchText.toLowerCase()) ||
        e.category?.name?.toLowerCase().includes(searchText.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [expenses, activeFilter, searchText]);

  if (loading) return <LoadingSpinner />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.text }]}>Transactions</Text>
        <TouchableOpacity
          style={[styles.addIconButton, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate('AddEditExpense')}
        >
          <Ionicons name="add" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={[styles.searchBar, { backgroundColor: colors.inputBackground }]}>
        <Ionicons name="search-outline" size={18} color={colors.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search transactions..."
          placeholderTextColor={colors.textSecondary}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      <View style={styles.filterRow}>
        {FILTERS.map((f) => {
          const isActive = f.key === activeFilter;
          return (
            <TouchableOpacity
              key={f.key}
              style={[
                styles.filterChip,
                { backgroundColor: isActive ? colors.primary : colors.inputBackground },
              ]}
              onPress={() => setActiveFilter(f.key)}
            >
              <Text style={{ color: isActive ? '#FFFFFF' : colors.text, fontWeight: '600', fontSize: 13 }}>
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={filteredExpenses}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        renderItem={({ item }) => (
          <ExpenseCard
            expense={item}
            onPress={() => navigation.navigate('AddEditExpense', { expense: item })}
            onLongPress={() => handleDelete(item)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="No transactions found"
            subtitle="Try a different search or filter, or add a new transaction"
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60, paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 24, fontWeight: '800' },
  addIconButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    marginBottom: 14,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 14 },
  filterRow: { flexDirection: 'row', marginBottom: 14 },
  filterChip: { paddingHorizontal: 16, height: 34, borderRadius: 17, justifyContent: 'center', marginRight: 8 },
  listContent: { paddingBottom: 30 },
});
