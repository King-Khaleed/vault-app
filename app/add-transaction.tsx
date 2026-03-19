import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { COLORS, SIZES, FONTS, CATEGORIES, INCOME_CATEGORIES, CATEGORY_ICONS } from '../constants/theme';
import { saveTransaction, updateBudgetSpent, generateId, getCurrentMonth } from '../store/storage';
import { TransactionType, Category } from '../types';

export default function AddTransactionScreen() {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const categories = type === 'expense' ? CATEGORIES : INCOME_CATEGORIES;

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount.');
      return;
    }
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setLoading(true);
    const parsedAmount = parseFloat(amount);

    await saveTransaction({
      id: generateId(),
      type,
      amount: parsedAmount,
      category: category as Category,
      note,
      date: new Date().toISOString(),
    });

    // Auto-update budget spent if this is an expense
    if (type === 'expense') {
      await updateBudgetSpent(category, parsedAmount, getCurrentMonth());
    }

    setLoading(false);
    router.back();
  };

  const tap = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.handleWrap}>
        <View style={styles.handle} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.springify()} style={styles.header}>
          <Text style={styles.title}>Add Transaction</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </Animated.View>

        {/* Type Toggle */}
        <Animated.View entering={FadeInDown.delay(80).springify()} style={styles.typeToggle}>
          {(['expense', 'income'] as TransactionType[]).map(t => (
            <TouchableOpacity
              key={t}
              style={[styles.typeBtn, type === t && (t === 'expense' ? styles.expenseActive : styles.incomeActive)]}
              onPress={() => {
                tap();
                setType(t);
                setCategory(t === 'expense' ? 'Food' : 'Salary');
              }}
            >
              <Ionicons
                name={t === 'expense' ? 'arrow-up' : 'arrow-down'}
                size={16}
                color={type === t ? COLORS.white : COLORS.textSecondary}
              />
              <Text style={[styles.typeBtnText, type === t && styles.typeBtnTextActive]}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* Amount */}
        <Animated.View entering={FadeInDown.delay(160).springify()} style={styles.amountWrap}>
          <LinearGradient
            colors={type === 'expense' ? [COLORS.dangerSoft, 'transparent'] : [COLORS.successSoft, 'transparent']}
            style={styles.amountGradient}
          >
            <Text style={styles.currencySymbol}>₦</Text>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="0.00"
              placeholderTextColor={COLORS.textMuted}
              autoFocus
            />
          </LinearGradient>
        </Animated.View>

        {/* Budget hint for expense */}
        {type === 'expense' && amount && parseFloat(amount) > 0 && (
          <Animated.View entering={FadeInDown.springify()} style={styles.budgetHint}>
            <Ionicons name="information-circle-outline" size={14} color={COLORS.accent} />
            <Text style={styles.budgetHintText}>
              This will auto-update your {category} budget if one exists.
            </Text>
          </Animated.View>
        )}

        {/* Category */}
        <Animated.View entering={FadeInDown.delay(240).springify()} style={styles.section}>
          <Text style={styles.sectionLabel}>Category</Text>
          <View style={styles.categoryGrid}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryChip, category === cat && styles.categoryChipActive]}
                onPress={() => { tap(); setCategory(cat as Category); }}
              >
                <Text style={styles.categoryEmoji}>{CATEGORY_ICONS[cat]}</Text>
                <Text style={[styles.categoryText, category === cat && styles.categoryTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Note */}
        <Animated.View entering={FadeInDown.delay(320).springify()} style={styles.section}>
          <Text style={styles.sectionLabel}>Note (optional)</Text>
          <View style={styles.noteWrap}>
            <TextInput
              style={styles.noteInput}
              value={note}
              onChangeText={setNote}
              placeholder="What was this for?"
              placeholderTextColor={COLORS.textMuted}
              multiline
              numberOfLines={3}
            />
          </View>
        </Animated.View>

        {/* Save */}
        <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.saveWrap}>
          <TouchableOpacity onPress={handleSave} disabled={loading} activeOpacity={0.85}>
            <LinearGradient
              colors={type === 'expense' ? [COLORS.danger, '#cc4444'] : [COLORS.success, '#00a888']}
              style={styles.saveBtn}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            >
              <Ionicons name="checkmark-circle" size={20} color={COLORS.white} />
              <Text style={styles.saveBtnText}>
                {loading ? 'Saving...' : `Save ${type.charAt(0).toUpperCase() + type.slice(1)}`}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.card },
  handleWrap: { alignItems: 'center', paddingTop: 12, paddingBottom: 4 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SIZES.md, paddingVertical: SIZES.md },
  title: { color: COLORS.textPrimary, fontSize: 20, ...FONTS.bold },
  closeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  typeToggle: { flexDirection: 'row', marginHorizontal: SIZES.md, backgroundColor: COLORS.background, borderRadius: SIZES.borderRadius, padding: 4, marginBottom: SIZES.md },
  typeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: SIZES.borderRadiusSm },
  expenseActive: { backgroundColor: COLORS.danger },
  incomeActive: { backgroundColor: COLORS.success },
  typeBtnText: { color: COLORS.textSecondary, fontSize: 14, ...FONTS.semiBold },
  typeBtnTextActive: { color: COLORS.white },
  amountWrap: { marginHorizontal: SIZES.md, marginBottom: SIZES.sm, borderRadius: SIZES.borderRadiusLg, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border },
  amountGradient: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIZES.lg, paddingVertical: SIZES.md },
  currencySymbol: { color: COLORS.textSecondary, fontSize: 28, ...FONTS.bold, marginRight: 8 },
  amountInput: { flex: 1, color: COLORS.textPrimary, fontSize: 40, ...FONTS.extraBold },
  budgetHint: { flexDirection: 'row', alignItems: 'center', gap: 6, marginHorizontal: SIZES.md, marginBottom: SIZES.sm, backgroundColor: COLORS.accentSoft, padding: 10, borderRadius: SIZES.borderRadiusSm },
  budgetHintText: { color: COLORS.accent, fontSize: 12, flex: 1 },
  section: { paddingHorizontal: SIZES.md, marginBottom: SIZES.md },
  sectionLabel: { color: COLORS.textSecondary, fontSize: 13, ...FONTS.semiBold, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.8 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SIZES.sm },
  categoryChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.background, borderRadius: SIZES.borderRadiusSm + 4, paddingVertical: 8, paddingHorizontal: 12, borderWidth: 1, borderColor: COLORS.border },
  categoryChipActive: { borderColor: COLORS.accent, backgroundColor: COLORS.accentSoft },
  categoryEmoji: { fontSize: 16 },
  categoryText: { color: COLORS.textSecondary, fontSize: 13, ...FONTS.medium },
  categoryTextActive: { color: COLORS.accent, ...FONTS.semiBold },
  noteWrap: { backgroundColor: COLORS.background, borderRadius: SIZES.borderRadius, borderWidth: 1, borderColor: COLORS.border, padding: SIZES.md },
  noteInput: { color: COLORS.textPrimary, fontSize: 14, minHeight: 70, textAlignVertical: 'top' },
  saveWrap: { paddingHorizontal: SIZES.md },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: SIZES.borderRadius },
  saveBtnText: { color: COLORS.white, fontSize: 16, ...FONTS.bold },
});