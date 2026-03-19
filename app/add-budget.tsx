import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES, FONTS, CATEGORIES, CATEGORY_ICONS } from '../constants/theme';
import { saveBudget, generateId, getCurrentMonth, getBudgets } from '../store/storage';
import { Category } from '../types';

export default function AddBudgetScreen() {
  const [category, setCategory] = useState<Category>('Food');
  const [limit, setLimit] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!limit || parseFloat(limit) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid budget limit.');
      return;
    }
    const currentMonth = getCurrentMonth();
    const existing = await getBudgets();
    const duplicate = existing.find(b => b.category === category && b.month === currentMonth);
    if (duplicate) {
      Alert.alert('Duplicate', `You already have a budget for ${category} this month.`);
      return;
    }
    setLoading(true);
    await saveBudget({
      id: generateId(),
      category: category as Category,
      limit: parseFloat(limit),
      spent: 0,
      month: currentMonth,
    });
    setLoading(false);
    router.back();
  };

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
          <Text style={styles.title}>Create Budget</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </Animated.View>

        {/* Month indicator */}
        <Animated.View entering={FadeInDown.delay(80).springify()} style={styles.monthBadge}>
          <Ionicons name="calendar" size={14} color={COLORS.accent} />
          <Text style={styles.monthText}>Budget for {getMonthLabel()}</Text>
        </Animated.View>

        {/* Limit Input */}
        <Animated.View entering={FadeInDown.delay(160).springify()} style={styles.amountWrap}>
          <LinearGradient
            colors={[COLORS.accentSoft, 'transparent']}
            style={styles.amountGradient}
          >
            <Text style={styles.currencySymbol}>₦</Text>
            <TextInput
              style={styles.amountInput}
              value={limit}
              onChangeText={setLimit}
              keyboardType="numeric"
              placeholder="0.00"
              placeholderTextColor={COLORS.textMuted}
              autoFocus
            />
          </LinearGradient>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(240).springify()} style={styles.section}>
          <Text style={styles.sectionLabel}>Category</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryChip, category === cat && styles.categoryChipActive]}
                onPress={() => setCategory(cat as Category)}
              >
                <Text style={styles.categoryEmoji}>{CATEGORY_ICONS[cat]}</Text>
                <Text style={[styles.categoryText, category === cat && styles.categoryTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Preview */}
        {limit !== '' && parseFloat(limit) > 0 && (
          <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.preview}>
            <Text style={styles.previewTitle}>Budget Preview</Text>
            <View style={styles.previewRow}>
              <Text style={styles.previewEmoji}>{CATEGORY_ICONS[category]}</Text>
              <View style={styles.previewInfo}>
                <Text style={styles.previewCategory}>{category}</Text>
                <Text style={styles.previewLimit}>₦{parseFloat(limit).toLocaleString()} / month</Text>
              </View>
            </View>
            <View style={styles.previewTrack}>
              <View style={[styles.previewBar, { width: '0%' }]} />
            </View>
            <Text style={styles.previewZero}>₦0 spent so far</Text>
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.delay(380).springify()} style={styles.saveWrap}>
          <TouchableOpacity onPress={handleSave} disabled={loading} activeOpacity={0.85}>
            <LinearGradient
              colors={[COLORS.accent, '#5a52e0']}
              style={styles.saveBtn}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            >
              <Ionicons name="wallet" size={20} color={COLORS.white} />
              <Text style={styles.saveBtnText}>{loading ? 'Saving...' : 'Create Budget'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function getMonthLabel() {
  const now = new Date();
  return now.toLocaleDateString('en-NG', { month: 'long', year: 'numeric' });
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.card },
  handleWrap: { alignItems: 'center', paddingTop: 12, paddingBottom: 4 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SIZES.md, paddingVertical: SIZES.md,
  },
  title: { color: COLORS.textPrimary, fontSize: 20, ...FONTS.bold },
  closeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  monthBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginHorizontal: SIZES.md, marginBottom: SIZES.md,
    backgroundColor: COLORS.accentSoft, alignSelf: 'flex-start',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
  },
  monthText: { color: COLORS.accent, fontSize: 13, ...FONTS.medium },
  amountWrap: { marginHorizontal: SIZES.md, marginBottom: SIZES.md, borderRadius: SIZES.borderRadiusLg, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border },
  amountGradient: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIZES.lg, paddingVertical: SIZES.md },
  currencySymbol: { color: COLORS.textSecondary, fontSize: 28, ...FONTS.bold, marginRight: 8 },
  amountInput: { flex: 1, color: COLORS.textPrimary, fontSize: 40, ...FONTS.extraBold },
  section: { paddingHorizontal: SIZES.md, marginBottom: SIZES.md },
  sectionLabel: { color: COLORS.textSecondary, fontSize: 13, ...FONTS.semiBold, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.8 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SIZES.sm },
  categoryChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.background, borderRadius: SIZES.borderRadiusSm + 4,
    paddingVertical: 8, paddingHorizontal: 12, borderWidth: 1, borderColor: COLORS.border,
  },
  categoryChipActive: { borderColor: COLORS.accent, backgroundColor: COLORS.accentSoft },
  categoryEmoji: { fontSize: 16 },
  categoryText: { color: COLORS.textSecondary, fontSize: 13, ...FONTS.medium },
  categoryTextActive: { color: COLORS.accent, ...FONTS.semiBold },
  preview: { marginHorizontal: SIZES.md, backgroundColor: COLORS.background, borderRadius: SIZES.borderRadius, padding: SIZES.md, marginBottom: SIZES.md, borderWidth: 1, borderColor: COLORS.border },
  previewTitle: { color: COLORS.textSecondary, fontSize: 12, ...FONTS.semiBold, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 },
  previewRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  previewEmoji: { fontSize: 28, marginRight: 12 },
  previewInfo: {},
  previewCategory: { color: COLORS.textPrimary, fontSize: 16, ...FONTS.semiBold },
  previewLimit: { color: COLORS.accent, fontSize: 14, marginTop: 2 },
  previewTrack: { height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden', marginBottom: 6 },
  previewBar: { height: '100%', backgroundColor: COLORS.accent, borderRadius: 3 },
  previewZero: { color: COLORS.textMuted, fontSize: 12 },
  saveWrap: { paddingHorizontal: SIZES.md },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: SIZES.borderRadius },
  saveBtnText: { color: COLORS.white, fontSize: 16, ...FONTS.bold },
});