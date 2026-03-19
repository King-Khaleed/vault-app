import { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { COLORS, SIZES, CATEGORY_ICONS, FONTS } from '../../constants/theme';
import {
  getTransactions, getBudgets, getGoals, getProfile,
  formatCurrency, getCurrentMonth,
} from '../../store/storage';
import { Transaction, Budget, SavingsGoal, UserProfile } from '../../types';

export default function HomeScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [balanceVisible, setBalanceVisible] = useState(true);

  const loadData = async () => {
    const [t, b, g, p] = await Promise.all([
      getTransactions(), getBudgets(), getGoals(), getProfile(),
    ]);
    setTransactions(t);
    setBudgets(b);
    setGoals(g);
    setProfile(p);
  };

  useFocusEffect(useCallback(() => { loadData(); }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const currentMonth = getCurrentMonth();
  const monthlyIncome = transactions
    .filter(t => t.type === 'income' && t.date.startsWith(currentMonth))
    .reduce((sum, t) => sum + t.amount, 0);
  const monthlyExpense = transactions
    .filter(t => t.type === 'expense' && t.date.startsWith(currentMonth))
    .reduce((sum, t) => sum + t.amount, 0);
  const balance = (profile?.monthlyIncome ?? 0) + monthlyIncome - monthlyExpense;
  const totalSaved = goals.reduce((sum, g) => sum + g.savedAmount, 0);
  const activeBudgets = budgets.filter(b => b.month === currentMonth);
  const recentTransactions = transactions.slice(0, 5);

  const tap = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />}
    >
      {/* Header */}
      <Animated.View entering={FadeInDown.delay(0).springify()} style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good {getGreeting()},</Text>
          <Text style={styles.userName}>{profile?.name ?? 'Welcome'} 👋</Text>
        </View>
        <TouchableOpacity
          style={styles.profileBtn}
          onPress={() => { tap(); router.push('/profile'); }}
        >
          <LinearGradient colors={[COLORS.accent, '#5a52e0']} style={styles.profileGradient}>
            <Text style={styles.profileInitial}>
              {profile?.name ? profile.name.charAt(0).toUpperCase() : '?'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* Balance Card */}
      <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.balanceCardWrap}>
        <LinearGradient
          colors={['#1E1B4B', '#312E81', '#1a1a2e']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={styles.balanceCard}
        >
          <View style={styles.decorCircle1} />
          <View style={styles.decorCircle2} />
          <View style={styles.balanceTopRow}>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <TouchableOpacity onPress={() => { tap(); setBalanceVisible(v => !v); }}>
              <Ionicons
                name={balanceVisible ? 'eye-outline' : 'eye-off-outline'}
                size={20} color="rgba(255,255,255,0.6)"
              />
            </TouchableOpacity>
          </View>
          <Text style={styles.balanceAmount}>
            {balanceVisible ? formatCurrency(balance) : '₦ ••••••'}
          </Text>
          <View style={styles.incomeExpenseRow}>
            <View style={styles.incomeBox}>
              <View style={styles.incomeIconWrap}>
                <Ionicons name="arrow-down" size={14} color={COLORS.success} />
              </View>
              <View>
                <Text style={styles.incomeMeta}>Income</Text>
                <Text style={styles.incomeValue}>{formatCurrency(monthlyIncome)}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.incomeBox}>
              <View style={styles.expenseIconWrap}>
                <Ionicons name="arrow-up" size={14} color={COLORS.danger} />
              </View>
              <View>
                <Text style={styles.incomeMeta}>Expenses</Text>
                <Text style={styles.expenseValue}>{formatCurrency(monthlyExpense)}</Text>
              </View>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Quick Actions */}
      <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.quickActions}>
        {[
          { icon: 'add-circle', label: 'Add\nTransaction', color: COLORS.accent, route: '/add-transaction' },
          { icon: 'wallet', label: 'Add\nBudget', color: COLORS.success, route: '/add-budget' },
          { icon: 'flag', label: 'Add\nGoal', color: COLORS.warning, route: '/add-goal' },
        ].map((action, i) => (
          <TouchableOpacity
            key={i}
            style={styles.quickAction}
            onPress={() => { tap(); router.push(action.route as any); }}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[action.color + '30', action.color + '10']}
              style={styles.quickActionIcon}
            >
              <Ionicons name={action.icon as any} size={26} color={action.color} />
            </LinearGradient>
            <Text style={styles.quickActionLabel}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </Animated.View>

      {/* Stats Row */}
      <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.statsRow}>
        {[
          { emoji: '🎯', value: goals.length.toString(), label: 'Active Goals', color: COLORS.successSoft },
          { emoji: '💰', value: formatCurrency(totalSaved), label: 'Total Saved', color: COLORS.accentSoft },
          { emoji: '📊', value: activeBudgets.length.toString(), label: 'Budgets', color: COLORS.warningSoft },
        ].map((s, i) => (
          <View key={i} style={styles.statCard}>
            <LinearGradient colors={[s.color, 'transparent']} style={styles.statGradient}>
              <Text style={styles.statEmoji}>{s.emoji}</Text>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </LinearGradient>
          </View>
        ))}
      </Animated.View>

      {/* Budget Overview */}
      {activeBudgets.length > 0 && (
        <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Budget Overview</Text>
            <TouchableOpacity onPress={() => { tap(); router.push('/(tabs)/budgets'); }}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {activeBudgets.slice(0, 3).map((budget, i) => {
            const pct = Math.min((budget.spent / budget.limit) * 100, 100);
            const isOver = pct >= 100;
            const barColor = isOver ? COLORS.danger : pct >= 75 ? COLORS.warning : COLORS.accent;
            return (
              <Animated.View key={budget.id} entering={FadeInDown.delay(420 + i * 60).springify()} style={styles.budgetItem}>
                <View style={styles.budgetTop}>
                  <View style={styles.budgetLeft}>
                    <Text style={styles.budgetEmoji}>{CATEGORY_ICONS[budget.category]}</Text>
                    <Text style={styles.budgetCategory}>{budget.category}</Text>
                  </View>
                  <Text style={[styles.budgetPct, { color: barColor }]}>{pct.toFixed(0)}%</Text>
                </View>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressBar, { width: `${pct}%`, backgroundColor: barColor }]} />
                </View>
                <View style={styles.budgetBottom}>
                  <Text style={styles.budgetSpent}>{formatCurrency(budget.spent)} spent</Text>
                  <Text style={styles.budgetLimit}>of {formatCurrency(budget.limit)}</Text>
                </View>
              </Animated.View>
            );
          })}
        </Animated.View>
      )}

      {/* Recent Transactions */}
      <Animated.View entering={FadeInDown.delay(500).springify()} style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          <TouchableOpacity onPress={() => { tap(); router.push('/(tabs)/transactions'); }}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        {recentTransactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>💸</Text>
            <Text style={styles.emptyText}>No transactions yet</Text>
            <Text style={styles.emptySubText}>Tap &quot;Add Transaction&quot; to get started</Text>
          </View>
        ) : (
          recentTransactions.map((tx, i) => (
            <Animated.View key={tx.id} entering={FadeInDown.delay(520 + i * 50).springify()} style={styles.txItem}>
              <View style={[styles.txIcon, { backgroundColor: tx.type === 'income' ? COLORS.successSoft : COLORS.dangerSoft }]}>
                <Text style={styles.txEmoji}>{CATEGORY_ICONS[tx.category]}</Text>
              </View>
              <View style={styles.txMid}>
                <Text style={styles.txCategory}>{tx.category}</Text>
                <Text style={styles.txNote} numberOfLines={1}>{tx.note || 'No note'}</Text>
              </View>
              <View style={styles.txRight}>
                <Text style={[styles.txAmount, { color: tx.type === 'income' ? COLORS.success : COLORS.danger }]}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                </Text>
                <Text style={styles.txDate}>{formatShortDate(tx.date)}</Text>
              </View>
            </Animated.View>
          ))
        )}
      </Animated.View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
}

function formatShortDate(d: string) {
  return new Date(d).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SIZES.md, paddingTop: 60, paddingBottom: SIZES.md },
  greeting: { color: COLORS.textSecondary, fontSize: 14, ...FONTS.regular },
  userName: { color: COLORS.textPrimary, fontSize: 22, ...FONTS.bold, marginTop: 2 },
  profileBtn: { width: 42, height: 42, borderRadius: 21, overflow: 'hidden' },
  profileGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  profileInitial: { color: COLORS.white, fontSize: 18, ...FONTS.bold },
  balanceCardWrap: { marginHorizontal: SIZES.md, marginBottom: SIZES.md },
  balanceCard: { borderRadius: SIZES.borderRadiusLg, padding: SIZES.lg, overflow: 'hidden', minHeight: 180 },
  decorCircle1: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(108,99,255,0.15)', top: -60, right: -40 },
  decorCircle2: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(0,212,170,0.08)', bottom: -30, left: 20 },
  balanceTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  balanceLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 13, ...FONTS.medium },
  balanceAmount: { color: COLORS.white, fontSize: 36, ...FONTS.extraBold, letterSpacing: -1, marginBottom: SIZES.lg },
  incomeExpenseRow: { flexDirection: 'row', alignItems: 'center' },
  incomeBox: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  incomeIconWrap: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.successSoft, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  expenseIconWrap: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.dangerSoft, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  incomeMeta: { color: 'rgba(255,255,255,0.5)', fontSize: 11 },
  incomeValue: { color: COLORS.success, fontSize: 14, ...FONTS.semiBold },
  expenseValue: { color: COLORS.danger, fontSize: 14, ...FONTS.semiBold },
  divider: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: SIZES.md },
  quickActions: { flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: SIZES.md, marginBottom: SIZES.md },
  quickAction: { alignItems: 'center', flex: 1 },
  quickActionIcon: { width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  quickActionLabel: { color: COLORS.textSecondary, fontSize: 11, textAlign: 'center', ...FONTS.medium, lineHeight: 15 },
  statsRow: { flexDirection: 'row', paddingHorizontal: SIZES.md, gap: SIZES.sm, marginBottom: SIZES.md },
  statCard: { flex: 1, borderRadius: SIZES.borderRadius, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border },
  statGradient: { padding: SIZES.sm + 4, alignItems: 'center' },
  statEmoji: { fontSize: 20, marginBottom: 4 },
  statValue: { color: COLORS.textPrimary, fontSize: 13, ...FONTS.bold, textAlign: 'center' },
  statLabel: { color: COLORS.textSecondary, fontSize: 10, textAlign: 'center', marginTop: 2 },
  section: { paddingHorizontal: SIZES.md, marginBottom: SIZES.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SIZES.sm + 4 },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 17, ...FONTS.semiBold },
  seeAll: { color: COLORS.accent, fontSize: 13, ...FONTS.medium },
  budgetItem: { backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.md, marginBottom: SIZES.sm, borderWidth: 1, borderColor: COLORS.border },
  budgetTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  budgetLeft: { flexDirection: 'row', alignItems: 'center' },
  budgetEmoji: { fontSize: 18, marginRight: 8 },
  budgetCategory: { color: COLORS.textPrimary, fontSize: 14, ...FONTS.semiBold },
  budgetPct: { fontSize: 13, ...FONTS.bold },
  progressTrack: { height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden', marginBottom: 8 },
  progressBar: { height: '100%', borderRadius: 3 },
  budgetBottom: { flexDirection: 'row', justifyContent: 'space-between' },
  budgetSpent: { color: COLORS.textSecondary, fontSize: 12 },
  budgetLimit: { color: COLORS.textMuted, fontSize: 12 },
  txItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, padding: SIZES.md, marginBottom: SIZES.sm, borderWidth: 1, borderColor: COLORS.border },
  txIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: SIZES.sm + 4 },
  txEmoji: { fontSize: 20 },
  txMid: { flex: 1 },
  txCategory: { color: COLORS.textPrimary, fontSize: 14, ...FONTS.semiBold },
  txNote: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  txRight: { alignItems: 'flex-end' },
  txAmount: { fontSize: 14, ...FONTS.bold },
  txDate: { color: COLORS.textMuted, fontSize: 11, marginTop: 2 },
  emptyState: { alignItems: 'center', paddingVertical: SIZES.xl, backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius, borderWidth: 1, borderColor: COLORS.border },
  emptyEmoji: { fontSize: 40, marginBottom: SIZES.sm },
  emptyText: { color: COLORS.textPrimary, fontSize: 16, ...FONTS.semiBold },
  emptySubText: { color: COLORS.textSecondary, fontSize: 13, marginTop: 4 },
});