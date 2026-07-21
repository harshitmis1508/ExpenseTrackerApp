import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '../../context/ThemeContext';
import { categoryApi } from '../../api/categoryApi';
import { expenseApi } from '../../api/expenseApi';
import { formatDate, todayIso } from '../../utils/dateUtils';
import { PAYMENT_METHODS, TRANSACTION_TYPES } from '../../constants/config';
import CustomInput from '../../components/CustomInput';
import CustomButton from '../../components/CustomButton';
import CategoryPicker from '../../components/CategoryPicker';

export default function AddEditExpenseScreen({ navigation, route }) {
  const { colors } = useTheme();
  const editingExpense = route.params?.expense;
  const isEditMode = !!editingExpense;

  const [categories, setCategories] = useState([]);
  const [title, setTitle] = useState(editingExpense?.title || '');
  const [amount, setAmount] = useState(editingExpense ? String(editingExpense.amount) : '');
  const [date, setDate] = useState(editingExpense?.date || todayIso());
  const [note, setNote] = useState(editingExpense?.note || '');
  const [type, setType] = useState(editingExpense?.type || 'EXPENSE');
  const [paymentMethod, setPaymentMethod] = useState(editingExpense?.paymentMethod || 'CASH');
  const [categoryId, setCategoryId] = useState(editingExpense?.category?.id || null);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    navigation.setOptions({ title: isEditMode ? 'Edit Transaction' : 'Add Transaction' });
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await categoryApi.getAll();
      setCategories(data);
      if (!categoryId && data.length > 0) setCategoryId(data[0].id);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoadingCategories(false);
    }
  };

  const validate = () => {
    const next = {};
    if (!title.trim()) next.title = 'Title is required';
    if (!amount || Number(amount) <= 0) next.amount = 'Enter a valid amount';
    if (!categoryId) next.category = 'Please select a category';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        amount: Number(amount),
        date,
        note: note.trim(),
        categoryId,
        type,
        paymentMethod,
      };

      if (isEditMode) {
        await expenseApi.update(editingExpense.id, payload);
      } else {
        await expenseApi.create(payload);
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete transaction', 'This cannot be undone. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await expenseApi.remove(editingExpense.id);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        },
      },
    ]);
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      const yyyy = selectedDate.getFullYear();
      const mm = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const dd = String(selectedDate.getDate()).padStart(2, '0');
      setDate(`${yyyy}-${mm}-${dd}`);
    }
    if (Platform.OS === 'android') setShowDatePicker(false);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.typeToggle}>
          {TRANSACTION_TYPES.map((t) => {
            const isActive = t.value === type;
            const activeColor = t.value === 'INCOME' ? colors.income : colors.expense;
            return (
              <TouchableOpacity
                key={t.value}
                style={[
                  styles.typeButton,
                  { backgroundColor: isActive ? activeColor : colors.inputBackground },
                ]}
                onPress={() => setType(t.value)}
              >
                <Text style={{ color: isActive ? '#FFFFFF' : colors.text, fontWeight: '700' }}>{t.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <CustomInput
          label="Title"
          icon="text-outline"
          placeholder="e.g. Grocery shopping"
          value={title}
          onChangeText={setTitle}
          error={errors.title}
        />

        <CustomInput
          label="Amount"
          icon="cash-outline"
          placeholder="0.00"
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={setAmount}
          error={errors.amount}
        />

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Date</Text>
          <TouchableOpacity
            style={[styles.dateButton, { backgroundColor: colors.inputBackground }]}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
            <Text style={[styles.dateText, { color: colors.text }]}>{formatDate(date)}</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={new Date(date)}
              mode="date"
              display="default"
              onChange={onDateChange}
              maximumDate={new Date()}
            />
          )}
        </View>

        {!loadingCategories && categories.length > 0 && (
          <CategoryPicker categories={categories} selectedId={categoryId} onSelect={setCategoryId} />
        )}
        {errors.category ? <Text style={[styles.errorText, { color: colors.danger }]}>{errors.category}</Text> : null}

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Payment Method</Text>
          <View style={styles.paymentRow}>
            {PAYMENT_METHODS.map((pm) => {
              const isActive = pm.value === paymentMethod;
              return (
                <TouchableOpacity
                  key={pm.value}
                  style={[
                    styles.paymentChip,
                    { backgroundColor: isActive ? colors.primary : colors.inputBackground },
                  ]}
                  onPress={() => setPaymentMethod(pm.value)}
                >
                  <Text style={{ color: isActive ? '#FFFFFF' : colors.text, fontSize: 12, fontWeight: '600' }}>
                    {pm.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <CustomInput
          label="Note (optional)"
          icon="document-text-outline"
          placeholder="Add a note..."
          value={note}
          onChangeText={setNote}
          multiline
        />

        <CustomButton
          title={isEditMode ? 'Save Changes' : 'Add Transaction'}
          onPress={handleSave}
          loading={loading}
          style={{ marginTop: 8 }}
        />

        {isEditMode && (
          <CustomButton title="Delete Transaction" onPress={handleDelete} variant="danger" style={{ marginTop: 12 }} />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 50 },
  typeToggle: { flexDirection: 'row', marginBottom: 20 },
  typeButton: { flex: 1, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  dateButton: { flexDirection: 'row', alignItems: 'center', height: 52, borderRadius: 12, paddingHorizontal: 14 },
  dateText: { marginLeft: 10, fontSize: 15 },
  errorText: { fontSize: 12, marginTop: -10, marginBottom: 12 },
  paymentRow: { flexDirection: 'row', flexWrap: 'wrap' },
  paymentChip: { paddingHorizontal: 14, height: 36, borderRadius: 18, justifyContent: 'center', marginRight: 8, marginBottom: 8 },
});
