import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES, CATEGORY_ICONS, FONTS } from '../../constants/theme';
import { getBudgets, deleteBudget, formatCurrency, getCurrentMonth } from '../../store/storage';
import { Budget } from '../../types';

export default function BudgetsScreen() {
  const [budgets, setBudgets] = useState<Budget[]>([]);

  useFocusEffect(useCallback(() => { loadBudgets(); }, []));

  const loadBudgets = async () => {
    const data = await getBudgets();
    setBudgets(data);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Budget', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await deleteBudget(id);
          loadBudgets();
        },
      },
    ]);
  };

  const currentMonth = getCurrentMonth();
  const thisMonthBudgets = budgets.filter(b => b.month === currentMonth);
  const totalBudget = thisMonthBudgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = thisMonthBudgets.reduce((s, b) => s + b.spent, 0);
  const overallPct = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  return (
    <View style={styles.container}>
      <Animated.View entering={FadeInDown.springify()} style={styles.header}>
        <Text style={styles.title}>Budgets</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/add-budget')}>
          <Ionicons name="add" size={22} color={COLORS.white} />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Overview Card */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.overviewCard}>
          <LinearGradient
            colors={['#0f2027', '#203a43', '#0f2027']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.overviewGradient}
          >
            <View style={styles.overviewTop}>
              <View>
                <Text style={styles.overviewLabel}>Monthly Budget</Text>
                <Text style={styles.overviewTotal}>{formatCurrency(totalBudget)}</Text>
              </View>
              <View style={styles.overviewRight}>
                <Text style={styles.overviewLabel}>Spent</Text>
                <Text style={[styles.overviewSpent, { color: overallPct > 80 ? COLORS.danger : COLORS.warning }]}>
                  {formatCurrency(totalSpent)}
                </Text>
              </View>
            </View>
            <View style={styles.overviewTrack}>
              <View style={[styles.overviewBar, {
                width: `${overallPct}%`,
                backgroundColor: overallPct > 80 ? COLORS.danger : COLORS.accent,
              }]} />
            </View>
            <Text style={styles.overviewRemaining}>
              {formatCurrency(Math.max(totalBudget - totalSpent, 0))} remaining
            </Text>
          </LinearGradient>
        </Animated.View>

        {/* Month Label */}
        <Animated.View entering={FadeInDown.delay(150).springify()} style={styles.monthRow}>
          <Ionicons name="calendar-outline" size={16} color={COLORS.textSecondary} />
          <Text style={styles.monthText}>{getMonthName(currentMonth)}</Text>
          <Text style={styles.budgetCount}>{thisMonthBudgets.length} budgets</Text>
        </Animated.View>

        {/* Budget Cards */}
        {thisMonthBudgets.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📊</Text>
            <Text style={styles.emptyText}>No budgets this month</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push('/add-budget')}>
              <Text style={styles.emptyBtnText}>Create a Budget</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.list}>
            {thisMonthBudgets.map((budget, i) => {
              const pct = budget.limit > 0 ? Math.min((budget.spent / budget.limit) * 100, 100) : 0;
              const isOver = pct >= 100;
              const isWarn = pct >= 75;
              const barColor = isOver ? COLORS.danger : isWarn ? COLORS.warning : COLORS.accent;
              const remaining = Math.max(budget.limit - budget.spent, 0);
              return (
                <Animated.View
                  key={budget.id}
                  entering={FadeInDown.delay(200 + i * 60).springify()}
                  style={styles.budgetCard}
                >
                  <View style={styles.budgetCardTop}>
                    <View style={[styles.budgetIconWrap, { backgroundColor: barColor + '20' }]}>
                      <Text style={styles.budgetEmoji}>{CATEGORY_ICONS[budget.category]}</Text>
                    </View>
                    <View style={styles.budgetInfo}>
                      <Text style={styles.budgetCategory}>{budget.category}</Text>
                      <Text style={styles.budgetSub}>
                        {formatCurrency(budget.spent)} of {formatCurrency(budget.limit)}
                      </Text>
                    </View>
                    <View style={styles.budgetCardRight}>
                      <Text style={[styles.budgetPct, { color: barColor }]}>{pct.toFixed(0)}%</Text>
                      <TouchableOpacity onPress={() => handleDelete(budget.id)}>
                        <Ionicons name="trash-outline" size={16} color={COLORS.textMuted} />
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressBar, { width: `${pct}%`, backgroundColor: barColor }]} />
                  </View>
                  <View style={styles.budgetCardBottom}>
                    {isOver ? (
                      <Text style={[styles.overBudgetText]}>
                        ⚠️ Over budget by {formatCurrency(budget.spent - budget.limit)}
                      </Text>
                    ) : (
                      <Text style={styles.remainText}>{formatCurrency(remaining)} left to spend</Text>
                    )}
                  </View>
                </Animated.View>
              );
            })}
          </View>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function getMonthName(monthStr: string) {
  const [year, month] = monthStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString('en-NG', { month: 'long', year: 'numeric' });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SIZES.md, paddingTop: 60, paddingBottom: SIZES.md,
  },
  title: { color: COLORS.textPrimary, fontSize: 26, ...FONTS.extraBold },
  addBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center' },
  overviewCard: { marginHorizontal: SIZES.md, marginBottom: SIZES.md, borderRadius: SIZES.borderRadiusLg, overflow: 'hidden' },
  overviewGradient: { padding: SIZES.lg },
  overviewTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SIZES.md },
  overviewLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 12, ...FONTS.regular },
  overviewTotal: { color: COLORS.white, fontSize: 26, ...FONTS.bold, marginTop: 4 },
  overviewRight: { alignItems: 'flex-end' },
  overviewSpent: { fontSize: 20, ...FONTS.bold, marginTop: 4 },
  overviewTrack: { height: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden', marginBottom: 10 },
  overviewBar: { height: '100%', borderRadius: 4 },
  overviewRemaining: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  monthRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: SIZES.md, marginBottom: SIZES.md,
  },
  monthText: { color: COLORS.textSecondary, fontSize: 14, ...FONTS.medium, flex: 1 },
  budgetCount: { color: COLORS.textMuted, fontSize: 12 },
  list: { paddingHorizontal: SIZES.md },
  budgetCard: {
    backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius,
    padding: SIZES.md, marginBottom: SIZES.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  budgetCardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  budgetIconWrap: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  budgetEmoji: { fontSize: 22 },
  budgetInfo: { flex: 1 },
  budgetCategory: { color: COLORS.textPrimary, fontSize: 15, ...FONTS.semiBold },
  budgetSub: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  budgetCardRight: { alignItems: 'flex-end', gap: 6 },
  budgetPct: { fontSize: 14, ...FONTS.bold },
  progressTrack: { height: 7, backgroundColor: COLORS.border, borderRadius: 4, overflow: 'hidden', marginBottom: 10 },
  progressBar: { height: '100%', borderRadius: 4 },
  budgetCardBottom: {},
  overBudgetText: { color: COLORS.danger, fontSize: 12, ...FONTS.medium },
  remainText: { color: COLORS.textSecondary, fontSize: 12 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: COLORS.textSecondary, fontSize: 16, marginBottom: SIZES.md },
  emptyBtn: { backgroundColor: COLORS.accent, paddingHorizontal: SIZES.lg, paddingVertical: 12, borderRadius: SIZES.borderRadius },
  emptyBtnText: { color: COLORS.white, ...FONTS.semiBold },
});