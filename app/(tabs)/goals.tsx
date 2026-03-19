import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Alert, Modal, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { COLORS, SIZES, FONTS } from '../../constants/theme';
import { getGoals, deleteGoal, saveGoal, formatCurrency } from '../../store/storage';
import { SavingsGoal } from '../../types';

export default function GoalsScreen() {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [addFundsGoal, setAddFundsGoal] = useState<SavingsGoal | null>(null);
  const [fundAmount, setFundAmount] = useState('');

  useFocusEffect(useCallback(() => { loadGoals(); }, []));

  const loadGoals = async () => {
    const data = await getGoals();
    setGoals(data);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Goal', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await deleteGoal(id);
          loadGoals();
        },
      },
    ]);
  };

  const openAddFunds = (goal: SavingsGoal) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAddFundsGoal(goal);
    setFundAmount('');
  };

  const confirmAddFunds = async () => {
    if (!addFundsGoal) return;
    const amount = parseFloat(fundAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount.');
      return;
    }
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const updated = { ...addFundsGoal, savedAmount: addFundsGoal.savedAmount + amount };
    await saveGoal(updated);
    setAddFundsGoal(null);
    setFundAmount('');
    loadGoals();
  };

  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalSaved = goals.reduce((s, g) => s + g.savedAmount, 0);
  const completedGoals = goals.filter(g => g.savedAmount >= g.targetAmount).length;

  return (
    <View style={styles.container}>
      <Animated.View entering={FadeInDown.springify()} style={styles.header}>
        <Text style={styles.title}>Savings Goals</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push('/add-goal'); }}
        >
          <Ionicons name="add" size={22} color={COLORS.white} />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Summary */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.summaryBanner}>
          <LinearGradient
            colors={['#0d4f3c', '#0a7c5c', '#064e3b']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.summaryGradient}
          >
            <View style={styles.summaryDecor} />
            <View style={styles.summaryRow}>
              <View>
                <Text style={styles.summaryLabel}>Total Saved</Text>
                <Text style={[styles.summaryValue, { color: COLORS.success }]}>{formatCurrency(totalSaved)}</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View>
                <Text style={styles.summaryLabel}>Target</Text>
                <Text style={[styles.summaryValue, { color: COLORS.white }]}>{formatCurrency(totalTarget)}</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View>
                <Text style={styles.summaryLabel}>Completed</Text>
                <Text style={[styles.summaryValue, { color: COLORS.warning }]}>{completedGoals}/{goals.length}</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {goals.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🏆</Text>
            <Text style={styles.emptyText}>No savings goals yet</Text>
            <Text style={styles.emptySub}>Start saving towards something you love</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push('/add-goal')}>
              <Text style={styles.emptyBtnText}>Create a Goal</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.list}>
            {goals.map((goal, i) => {
              const pct = goal.targetAmount > 0
                ? Math.min((goal.savedAmount / goal.targetAmount) * 100, 100) : 0;
              const isComplete = pct >= 100;
              return (
                <Animated.View
                  key={goal.id}
                  entering={FadeInDown.delay(150 + i * 70).springify()}
                  style={styles.goalCard}
                >
                  {isComplete && (
                    <View style={styles.completedBadge}>
                      <Text style={styles.completedBadgeText}>✅ Goal Reached!</Text>
                    </View>
                  )}
                  <View style={styles.goalTop}>
                    <View style={styles.goalEmojiWrap}>
                      <Text style={styles.goalEmoji}>{goal.emoji}</Text>
                    </View>
                    <View style={styles.goalInfo}>
                      <Text style={styles.goalTitle}>{goal.title}</Text>
                      <Text style={styles.goalSub}>
                        {formatCurrency(goal.savedAmount)} of {formatCurrency(goal.targetAmount)}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={() => handleDelete(goal.id)} style={styles.deleteBtn}>
                      <Ionicons name="trash-outline" size={16} color={COLORS.textMuted} />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.progressWrap}>
                    <View style={styles.progressTrack}>
                      <View style={[styles.progressBar, {
                        width: `${pct}%`,
                        backgroundColor: isComplete ? COLORS.success : COLORS.accent,
                      }]} />
                    </View>
                    <Text style={[styles.progressPct, { color: isComplete ? COLORS.success : COLORS.accent }]}>
                      {pct.toFixed(0)}%
                    </Text>
                  </View>

                  {!isComplete && (
                    <Text style={styles.remaining}>
                      {formatCurrency(Math.max(goal.targetAmount - goal.savedAmount, 0))} more to go
                    </Text>
                  )}

                  {!isComplete && (
                    <TouchableOpacity style={styles.addFundsBtn} onPress={() => openAddFunds(goal)}>
                      <Ionicons name="add-circle-outline" size={16} color={COLORS.accent} />
                      <Text style={styles.addFundsText}>Add Funds</Text>
                    </TouchableOpacity>
                  )}
                </Animated.View>
              );
            })}
          </View>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Funds Modal — works on Android & iOS */}
      <Modal
        visible={addFundsGoal !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setAddFundsGoal(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <TouchableOpacity style={styles.modalBackdrop} onPress={() => setAddFundsGoal(null)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Add Funds</Text>
            {addFundsGoal && (
              <Text style={styles.modalGoalName}>→ {addFundsGoal.emoji} {addFundsGoal.title}</Text>
            )}
            <View style={styles.modalInputWrap}>
              <Text style={styles.modalCurrency}>₦</Text>
              <TextInput
                style={styles.modalInput}
                value={fundAmount}
                onChangeText={setFundAmount}
                keyboardType="numeric"
                placeholder="0.00"
                placeholderTextColor={COLORS.textMuted}
                autoFocus
              />
            </View>
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setAddFundsGoal(null)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={confirmAddFunds} style={styles.modalConfirmWrap}>
                <LinearGradient
                  colors={[COLORS.success, '#00a888']}
                  style={styles.modalConfirmBtn}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.modalConfirmText}>Add Funds</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SIZES.md, paddingTop: 60, paddingBottom: SIZES.md },
  title: { color: COLORS.textPrimary, fontSize: 26, ...FONTS.extraBold },
  addBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.success, alignItems: 'center', justifyContent: 'center' },
  summaryBanner: { marginHorizontal: SIZES.md, marginBottom: SIZES.md, borderRadius: SIZES.borderRadiusLg, overflow: 'hidden' },
  summaryGradient: { padding: SIZES.lg, overflow: 'hidden' },
  summaryDecor: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(0,212,170,0.1)', top: -50, right: -30 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11, marginBottom: 4 },
  summaryValue: { fontSize: 18, ...FONTS.bold },
  summaryDivider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.1)' },
  list: { paddingHorizontal: SIZES.md },
  goalCard: { backgroundColor: COLORS.card, borderRadius: SIZES.borderRadiusLg, padding: SIZES.md, marginBottom: SIZES.sm, borderWidth: 1, borderColor: COLORS.border },
  completedBadge: { alignSelf: 'flex-start', backgroundColor: COLORS.successSoft, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 10 },
  completedBadgeText: { color: COLORS.success, fontSize: 12, ...FONTS.semiBold },
  goalTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  goalEmojiWrap: { width: 50, height: 50, borderRadius: 16, backgroundColor: COLORS.accentSoft, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  goalEmoji: { fontSize: 24 },
  goalInfo: { flex: 1 },
  goalTitle: { color: COLORS.textPrimary, fontSize: 16, ...FONTS.semiBold },
  goalSub: { color: COLORS.textSecondary, fontSize: 12, marginTop: 3 },
  deleteBtn: { padding: 4 },
  progressWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  progressTrack: { flex: 1, height: 8, backgroundColor: COLORS.border, borderRadius: 4, overflow: 'hidden' },
  progressBar: { height: '100%', borderRadius: 4 },
  progressPct: { fontSize: 13, ...FONTS.bold, width: 38, textAlign: 'right' },
  remaining: { color: COLORS.textSecondary, fontSize: 12, marginBottom: 12 },
  addFundsBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: COLORS.accent, borderRadius: SIZES.borderRadiusSm, paddingVertical: 8, paddingHorizontal: 14, alignSelf: 'flex-start' },
  addFundsText: { color: COLORS.accent, fontSize: 13, ...FONTS.semiBold },
  empty: { alignItems: 'center', paddingTop: 80, paddingHorizontal: SIZES.lg },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyText: { color: COLORS.textPrimary, fontSize: 18, ...FONTS.semiBold, marginBottom: 8 },
  emptySub: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', marginBottom: SIZES.lg },
  emptyBtn: { backgroundColor: COLORS.success, paddingHorizontal: SIZES.lg, paddingVertical: 12, borderRadius: SIZES.borderRadius },
  emptyBtnText: { color: COLORS.white, ...FONTS.semiBold },
  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { flex: 1, backgroundColor: COLORS.overlay },
  modalSheet: { backgroundColor: COLORS.card, borderTopLeftRadius: SIZES.borderRadiusLg, borderTopRightRadius: SIZES.borderRadiusLg, padding: SIZES.lg, paddingBottom: 48 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border, alignSelf: 'center', marginBottom: SIZES.md },
  modalTitle: { color: COLORS.textPrimary, fontSize: 20, ...FONTS.bold, marginBottom: 6 },
  modalGoalName: { color: COLORS.textSecondary, fontSize: 14, marginBottom: SIZES.md },
  modalInputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: SIZES.borderRadius, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: SIZES.md, marginBottom: SIZES.md },
  modalCurrency: { color: COLORS.textSecondary, fontSize: 24, ...FONTS.bold, marginRight: 8 },
  modalInput: { flex: 1, color: COLORS.textPrimary, fontSize: 34, ...FONTS.extraBold, height: 64 },
  modalBtns: { flexDirection: 'row', gap: SIZES.sm },
  modalCancelBtn: { flex: 1, paddingVertical: 14, borderRadius: SIZES.borderRadius, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  modalCancelText: { color: COLORS.textSecondary, ...FONTS.semiBold },
  modalConfirmWrap: { flex: 2 },
  modalConfirmBtn: { paddingVertical: 14, borderRadius: SIZES.borderRadius, alignItems: 'center' },
  modalConfirmText: { color: COLORS.white, fontSize: 15, ...FONTS.bold },
});