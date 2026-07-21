import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Modal } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { categoryApi } from '../../api/categoryApi';
import CustomInput from '../../components/CustomInput';
import CustomButton from '../../components/CustomButton';
import EmptyState from '../../components/EmptyState';
import LoadingSpinner from '../../components/LoadingSpinner';

const COLOR_OPTIONS = ['#FF6B6B', '#4ECDC4', '#FFD93D', '#A66CFF', '#45AAF2', '#FF8FA3', '#6BCB77', '#2ECC71', '#95A5A6'];
const ICON_OPTIONS = [
  'restaurant-outline', 'car-outline', 'cart-outline', 'film-outline', 'receipt-outline',
  'medkit-outline', 'basket-outline', 'cash-outline', 'home-outline', 'school-outline',
  'airplane-outline', 'gift-outline', 'ellipsis-horizontal-outline',
];

export default function CategoriesScreen() {
  const { colors } = useTheme();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLOR_OPTIONS[0]);
  const [icon, setIcon] = useState(ICON_OPTIONS[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadCategories = async () => {
    try {
      const data = await categoryApi.getAll();
      setCategories(data);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCategories();
    }, [])
  );

  const openAddModal = () => {
    setEditingCategory(null);
    setName('');
    setColor(COLOR_OPTIONS[0]);
    setIcon(ICON_OPTIONS[0]);
    setError('');
    setModalVisible(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setName(category.name);
    setColor(category.color);
    setIcon(category.icon);
    setError('');
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setError('Category name is required');
      return;
    }
    setSaving(true);
    try {
      const payload = { name: name.trim(), color, icon };
      if (editingCategory) {
        await categoryApi.update(editingCategory.id, payload);
      } else {
        await categoryApi.create(payload);
      }
      setModalVisible(false);
      loadCategories();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (category) => {
    Alert.alert(
      'Delete category',
      `Delete "${category.name}"? Transactions in this category will not be deleted.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await categoryApi.remove(category.id);
              setCategories((prev) => prev.filter((c) => c.id !== category.id));
            } catch (e) {
              Alert.alert('Error', e.message);
            }
          },
        },
      ]
    );
  };

  if (loading) return <LoadingSpinner />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.text }]}>Categories</Text>
        <TouchableOpacity style={[styles.addIconButton, { backgroundColor: colors.primary }]} onPress={openAddModal}>
          <Ionicons name="add" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={categories}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ gap: 12, paddingBottom: 30 }}
        ListEmptyComponent={
          <EmptyState icon="pricetags-outline" title="No categories yet" subtitle="Add a category to organize your expenses" />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.categoryCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => openEditModal(item)}
            onLongPress={() => handleDelete(item)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconCircle, { backgroundColor: item.color + '25' }]}>
              <Ionicons name={item.icon} size={22} color={item.color} />
            </View>
            <Text style={[styles.categoryName, { color: colors.text }]} numberOfLines={1}>
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
      />

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {editingCategory ? 'Edit Category' : 'New Category'}
            </Text>

            <CustomInput
              label="Name"
              placeholder="e.g. Travel"
              value={name}
              onChangeText={setName}
              error={error}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>Color</Text>
            <View style={styles.optionsRow}>
              {COLOR_OPTIONS.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: c, borderWidth: color === c ? 3 : 0, borderColor: colors.text },
                  ]}
                  onPress={() => setColor(c)}
                />
              ))}
            </View>

            <Text style={[styles.label, { color: colors.textSecondary, marginTop: 16 }]}>Icon</Text>
            <View style={styles.optionsRow}>
              {ICON_OPTIONS.map((i) => (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.iconSwatch,
                    { backgroundColor: icon === i ? color + '30' : colors.inputBackground },
                  ]}
                  onPress={() => setIcon(i)}
                >
                  <Ionicons name={i} size={18} color={icon === i ? color : colors.textSecondary} />
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
              <CustomButton title="Cancel" variant="outline" onPress={() => setModalVisible(false)} style={{ flex: 1, marginRight: 10 }} />
              <CustomButton title="Save" onPress={handleSave} loading={saving} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60, paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 24, fontWeight: '800' },
  addIconButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  categoryCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 16, alignItems: 'center' },
  iconCircle: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  categoryName: { fontSize: 13, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '85%' },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 10 },
  optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colorSwatch: { width: 34, height: 34, borderRadius: 17 },
  iconSwatch: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  modalActions: { flexDirection: 'row', marginTop: 24 },
});
