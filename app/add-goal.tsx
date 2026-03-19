import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES, FONTS, GOAL_EMOJIS } from '../constants/theme';
import { saveGoal, generateId } from '../store/storage';

export default function AddGoalScreen() {
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [emoji, setEmoji] = useState('🎯');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Missing Title', 'Please enter a goal title.');
      return;
    }
    if (!targetAmount || parseFloat(targetAmount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid target amount.');
      return;
    }
    setLoading(true);
    await saveGoal({
      id: generateId(),
      title: title.trim(),
      targetAmount: parseFloat(targetAmount),
      savedAmount: 0,
      emoji,
      createdAt: new Date().toISOString(),
    });
    setLoading(false);
    router.back();
  };

  const pct = targetAmount ? Math.min((0 / parseFloat(targetAmount)) * 100, 100) : 0;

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
          <Text style={styles.title}>New Savings Goal</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </Animated.View>

        {/* Emoji Picker */}
        <Animated.View entering={FadeInDown.delay(80).springify()} style={styles.section}>
          <Text style={styles.sectionLabel}>Choose an Icon</Text>
          <View style={styles.emojiGrid}>
            {GOAL_EMOJIS.map((e) => (
              <TouchableOpacity
                key={e}
                style={[styles.emojiChip, emoji === e && styles.emojiChipActive]}
                onPress={() => setEmoji(e)}
              >
                <Text style={styles.emojiText}>{e}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Goal Title */}
        <Animated.View entering={FadeInDown.delay(160).springify()} style={styles.section}>
          <Text style={styles.sectionLabel}>Goal Title</Text>
          <View style={styles.inputWrap}>
            <Text style={styles.inputEmoji}>{emoji}</Text>
            <TextInput
              style={styles.textInput}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. New iPhone, Trip to Dubai..."
              placeholderTextColor={COLORS.textMuted}
            />
          </View>
        </Animated.View>

        {/* Target Amount */}
        <Animated.View entering={FadeInDown.delay(240).springify()} style={styles.amountWrap}>
          <LinearGradient
            colors={[COLORS.successSoft, 'transparent']}
            style={styles.amountGradient}
          >
            <Text style={styles.currencySymbol}>₦</Text>
            <TextInput
              style={styles.amountInput}
              value={targetAmount}
              onChangeText={setTargetAmount}
              keyboardType="numeric"
              placeholder="0.00"
              placeholderTextColor={COLORS.textMuted}
            />
          </LinearGradient>
          <Text style={styles.amountLabel}>Target Amount</Text>
        </Animated.View>

        {/* Preview Card */}
        {title.length > 0 && targetAmount.length > 0 && (
          <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.preview}>
            <LinearGradient
              colors={['#0d4f3c', '#064e3b']}
              style={styles.previewGradient}
            >
              <View style={styles.previewTop}>
                <Text style={styles.previewEmoji}>{emoji}</Text>
                <View>
                  <Text style={styles.previewTitle}>{title || 'My Goal'}</Text>
                  <Text style={styles.previewTarget}>Target: ₦{parseFloat(targetAmount || '0').toLocaleString()}</Text>
                </View>
              </View>
              <View style={styles.previewTrack}>
                <View style={[styles.previewBar, { width: `${pct}%` }]} />
              </View>
              <Text style={styles.previewStatus}>₦0 saved · 0% complete</Text>
            </LinearGradient>
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.delay(380).springify()} style={styles.saveWrap}>
          <TouchableOpacity onPress={handleSave} disabled={loading} activeOpacity={0.85}>
            <LinearGradient
              colors={[COLORS.success, '#00a888']}
              style={styles.saveBtn}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            >
              <Ionicons name="flag" size={20} color={COLORS.white} />
              <Text style={styles.saveBtnText}>{loading ? 'Saving...' : 'Create Goal'}</Text>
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
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SIZES.md, paddingVertical: SIZES.md,
  },
  title: { color: COLORS.textPrimary, fontSize: 20, ...FONTS.bold },
  closeBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  section: { paddingHorizontal: SIZES.md, marginBottom: SIZES.md },
  sectionLabel: { color: COLORS.textSecondary, fontSize: 13, ...FONTS.semiBold, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.8 },
  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  emojiChip: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  emojiChipActive: { borderColor: COLORS.success, backgroundColor: COLORS.successSoft },
  emojiText: { fontSize: 24 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.background, borderRadius: SIZES.borderRadius,
    borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: SIZES.md,
  },
  inputEmoji: { fontSize: 22, marginRight: 10 },
  textInput: { flex: 1, color: COLORS.textPrimary, height: 50, fontSize: 15 },
  amountWrap: { marginHorizontal: SIZES.md, marginBottom: SIZES.md, borderRadius: SIZES.borderRadiusLg, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border },
  amountGradient: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SIZES.lg, paddingTop: SIZES.md, paddingBottom: 4 },
  currencySymbol: { color: COLORS.textSecondary, fontSize: 28, ...FONTS.bold, marginRight: 8 },
  amountInput: { flex: 1, color: COLORS.textPrimary, fontSize: 40, ...FONTS.extraBold },
  amountLabel: { color: COLORS.textMuted, fontSize: 11, paddingHorizontal: SIZES.lg, paddingBottom: SIZES.sm },
  preview: { marginHorizontal: SIZES.md, borderRadius: SIZES.borderRadiusLg, overflow: 'hidden', marginBottom: SIZES.md },
  previewGradient: { padding: SIZES.md },
  previewTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  previewEmoji: { fontSize: 32 },
  previewTitle: { color: COLORS.white, fontSize: 16, ...FONTS.semiBold },
  previewTarget: { color: COLORS.success, fontSize: 13, marginTop: 2 },
  previewTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden', marginBottom: 8 },
  previewBar: { height: '100%', backgroundColor: COLORS.success, borderRadius: 3 },
  previewStatus: { color: 'rgba(255,255,255,0.5)', fontSize: 12 },
  saveWrap: { paddingHorizontal: SIZES.md },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: SIZES.borderRadius },
  saveBtnText: { color: COLORS.white, fontSize: 16, ...FONTS.bold },
});