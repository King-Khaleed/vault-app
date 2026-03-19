import { useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SectionList,
  TextInput, Animated as RNAnimated, PanResponder, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import Animated, { FadeInDown, FadeOutLeft, Layout } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { COLORS, SIZES, CATEGORY_ICONS, FONTS } from '../../constants/theme';
import {
  getTransactions, deleteTransaction, formatCurrency,
  groupTransactionsByDate,
} from '../../store/storage';
import { Transaction } from '../../types';

type Filter = 'all' | 'income' | 'expense';

// Swipeable row component
function SwipeableRow({
  children, onDelete,
}: {
  children: React.ReactNode;
  onDelete: () => void;
}) {
  const translateX = useRef(new RNAnimated.Value(0)).current;
  const SWIPE_THRESHOLD = -80;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 5 && Math.abs(g.dy) < 20,
      onPanResponderMove: (_, g) => {
        if (g.dx < 0) {
          translateX.setValue(Math.max(g.dx, -120));
        }
      },
      onPanResponderRelease: (_, g) => {
        if (g.dx < SWIPE_THRESHOLD) {
          RNAnimated.spring(translateX, { toValue: -90, useNativeDriver: true }).start();
        } else {
          RNAnimated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
        }
      },
    })
  ).current;

  const close = () => {
    RNAnimated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
  };

  return (
    <View style={swipeStyles.container}>
      {/* Delete reveal */}
      <View style={swipeStyles.deleteReveal}>
        <TouchableOpacity
          style={swipeStyles.deleteBtn}
          onPress={() => { close(); onDelete(); }}
        >
          <Ionicons name="trash" size={22} color={COLORS.white} />
          <Text style={swipeStyles.deleteBtnText}>Delete</Text>
        </TouchableOpacity>
      </View>
      <RNAnimated.View
        style={{ transform: [{ translateX }] }}
        {...panResponder.panHandlers}
      >
        {children}
      </RNAnimated.View>
    </View>
  );
}

const swipeStyles = StyleSheet.create({
  container: { position: 'relative', marginBottom: SIZES.sm },
  deleteReveal: {
    position: 'absolute', right: 0, top: 0, bottom: 0,
    width: 90, backgroundColor: COLORS.danger,
    borderRadius: SIZES.borderRadius, alignItems: 'center', justifyContent: 'center',
  },
  deleteBtn: { alignItems: 'center', justifyContent: 'center', gap: 4 },
  deleteBtnText: { color: COLORS.white, fontSize: 11, ...FONTS.semiBold },
});

export default function TransactionsScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');

  useFocusEffect(useCallback(() => { loadTransactions(); }, []));

  const loadTransactions = async () => {
    const data = await getTransactions();
    setTransactions(data);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Transaction', 'Are you sure you want to delete this?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await deleteTransaction(id);
          loadTransactions();
        },
      },
    ]);
  };

  const filtered = transactions.filter(t => {
    const matchFilter = filter === 'all' || t.type === filter;
    const matchSearch =
      search === '' ||
      t.category.toLowerCase().includes(search.toLowerCase()) ||
      t.note.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const sections = groupTransactionsByDate(filtered);
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const tap = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

  return (
    <View style={styles.container}>
      {/* Header */}
      <Animated.View entering={FadeInDown.springify()} style={styles.header}>
        <Text style={styles.title}>Transactions</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => { tap(); router.push('/add-transaction'); }}
        >
          <Ionicons name="add" size={22} color={COLORS.white} />
        </TouchableOpacity>
      </Animated.View>

      {/* Summary */}
      <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Ionicons name="arrow-down-circle" size={20} color={COLORS.success} />
          <View>
            <Text style={styles.summaryLabel}>Income</Text>
            <Text style={[styles.summaryValue, { color: COLORS.success }]}>{formatCurrency(totalIncome)}</Text>
          </View>
        </View>
        <View style={styles.summaryCard}>
          <Ionicons name="arrow-up-circle" size={20} color={COLORS.danger} />
          <View>
            <Text style={styles.summaryLabel}>Expenses</Text>
            <Text style={[styles.summaryValue, { color: COLORS.danger }]}>{formatCurrency(totalExpense)}</Text>
          </View>
        </View>
      </Animated.View>

      {/* Search */}
      <Animated.View entering={FadeInDown.delay(150).springify()} style={styles.searchWrap}>
        <Ionicons name="search" size={16} color={COLORS.textMuted} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search transactions..."
          placeholderTextColor={COLORS.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={16} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* Filter */}
      <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.filterRow}>
        {(['all', 'income', 'expense'] as Filter[]).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => { tap(); setFilter(f); }}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'all' ? 'All' : f === 'income' ? '↓ Income' : '↑ Expense'}
            </Text>
          </TouchableOpacity>
        ))}
      </Animated.View>

      {/* Swipe hint */}
      {transactions.length > 0 && (
        <Text style={styles.swipeHint}>← Swipe left on a transaction to delete</Text>
      )}

      {/* Grouped List */}
      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionCount}>{section.data.length} item{section.data.length !== 1 ? 's' : ''}</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <SwipeableRow onDelete={() => handleDelete(item.id)}>
            <View style={styles.txItem}>
              <View style={[styles.txIcon, {
                backgroundColor: item.type === 'income' ? COLORS.successSoft : COLORS.dangerSoft
              }]}>
                <Text style={styles.txEmoji}>{CATEGORY_ICONS[item.category]}</Text>
              </View>
              <View style={styles.txMid}>
                <Text style={styles.txCategory}>{item.category}</Text>
                <Text style={styles.txNote} numberOfLines={1}>{item.note || 'No note'}</Text>
                <Text style={styles.txDate}>{formatShortDate(item.date)}</Text>
              </View>
              <Text style={[styles.txAmount, {
                color: item.type === 'income' ? COLORS.success : COLORS.danger
              }]}>
                {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
              </Text>
            </View>
          </SwipeableRow>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyText}>No transactions found</Text>
            <Text style={styles.emptySub}>Try a different filter or add a new transaction</Text>
          </View>
        }
      />
    </View>
  );
}

function formatShortDate(d: string) {
  return new Date(d).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SIZES.md, paddingTop: 60, paddingBottom: SIZES.md },
  title: { color: COLORS.textPrimary, fontSize: 26, ...FONTS.extraBold },
  addBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center' },
  summaryRow: { flexDirection: 'row', paddingHorizontal: SIZES.md, gap: SIZES.sm, marginBottom: SIZES.md },
  summaryCard: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.md, borderWidth: 1, borderColor: COLORS.border },
  summaryLabel: { color: COLORS.textSecondary, fontSize: 11 },
  summaryValue: { fontSize: 15, ...FONTS.bold, marginTop: 2 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, marginHorizontal: SIZES.md, marginBottom: SIZES.sm, paddingHorizontal: SIZES.md, borderWidth: 1, borderColor: COLORS.border },
  searchInput: { flex: 1, color: COLORS.textPrimary, height: 44, fontSize: 14 },
  filterRow: { flexDirection: 'row', paddingHorizontal: SIZES.md, gap: SIZES.sm, marginBottom: SIZES.sm },
  filterBtn: { flex: 1, paddingVertical: 8, borderRadius: SIZES.borderRadiusSm, backgroundColor: COLORS.card, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  filterBtnActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  filterText: { color: COLORS.textSecondary, fontSize: 12, ...FONTS.medium },
  filterTextActive: { color: COLORS.white, ...FONTS.semiBold },
  swipeHint: { color: COLORS.textMuted, fontSize: 11, textAlign: 'center', marginBottom: SIZES.sm },
  list: { paddingHorizontal: SIZES.md, paddingBottom: 100 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SIZES.sm },
  sectionTitle: { color: COLORS.textSecondary, fontSize: 13, ...FONTS.semiBold, textTransform: 'uppercase', letterSpacing: 0.8 },
  sectionCount: { color: COLORS.textMuted, fontSize: 12 },
  txItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.md, borderWidth: 1, borderColor: COLORS.border },
  txIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  txEmoji: { fontSize: 22 },
  txMid: { flex: 1 },
  txCategory: { color: COLORS.textPrimary, fontSize: 14, ...FONTS.semiBold },
  txNote: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  txDate: { color: COLORS.textMuted, fontSize: 11, marginTop: 3 },
  txAmount: { fontSize: 14, ...FONTS.bold },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: COLORS.textPrimary, fontSize: 16, ...FONTS.semiBold },
  emptySub: { color: COLORS.textSecondary, fontSize: 13, marginTop: 6, textAlign: 'center' },
});