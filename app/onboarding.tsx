import { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, Dimensions, ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import Animated, {
  FadeInDown, FadeInUp, useSharedValue, useAnimatedStyle, withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SIZES, FONTS } from '../constants/theme';
import { saveProfile, setOnboarded } from '../store/storage';

const { width, height } = Dimensions.get('window');

const STEPS = [
  {
    emoji: '🏦',
    title: 'Welcome to Vault',
    subtitle: 'Your personal finance companion.\nBuilt for clarity. Designed for control.',
  },
  {
    emoji: '📊',
    title: 'Track Every Naira',
    subtitle: 'Log income and expenses, set budgets,\nand watch your money work for you.',
  },
  {
    emoji: '🎯',
    title: 'Achieve Your Goals',
    subtitle: 'Save towards what matters most.\nVault keeps you on track, always.',
  },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0); // 0,1,2 = intro slides, 3 = setup form
  const [name, setName] = useState('');
  const [income, setIncome] = useState('');
  const [loading, setLoading] = useState(false);
  const btnScale = useSharedValue(1);

  const btnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
  }));

  const pressIn = () => { btnScale.value = withSpring(0.96); };
  const pressOut = () => { btnScale.value = withSpring(1); };

  const handleNext = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      setStep(3); // go to setup form
    }
  };

  const handleFinish = async () => {
    if (!name.trim()) return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setLoading(true);
    await saveProfile({
      name: name.trim(),
      monthlyIncome: income ? parseFloat(income) : 0,
    });
    await setOnboarded();
    setLoading(false);
    router.replace('/(tabs)');
  };

  // ── Intro Slides ──
  if (step < 3) {
    const current = STEPS[step];
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#0A0A0F', '#0d0d1a', '#0A0A0F']}
          style={StyleSheet.absoluteFill}
        />

        {/* Glow */}
        <View style={styles.glowWrap}>
          <View style={styles.glow} />
        </View>

        {/* Slide Content */}
        <View style={styles.slideContent}>
          <Animated.Text
            key={`emoji-${step}`}
            entering={FadeInDown.springify()}
            style={styles.slideEmoji}
          >
            {current.emoji}
          </Animated.Text>
          <Animated.Text
            key={`title-${step}`}
            entering={FadeInDown.delay(80).springify()}
            style={styles.slideTitle}
          >
            {current.title}
          </Animated.Text>
          <Animated.Text
            key={`sub-${step}`}
            entering={FadeInDown.delay(160).springify()}
            style={styles.slideSubtitle}
          >
            {current.subtitle}
          </Animated.Text>
        </View>

        {/* Dots */}
        <View style={styles.dotsRow}>
          {STEPS.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === step && styles.dotActive]}
            />
          ))}
        </View>

        {/* Next Button */}
        <Animated.View style={[styles.nextWrap, btnStyle]}>
          <TouchableOpacity
            onPressIn={pressIn}
            onPressOut={pressOut}
            onPress={handleNext}
            activeOpacity={1}
          >
            <LinearGradient
              colors={[COLORS.accent, '#5a52e0']}
              style={styles.nextBtn}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            >
              <Text style={styles.nextBtnText}>
                {step < STEPS.length - 1 ? 'Continue' : "Let's Set Up"}
              </Text>
              <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* Skip */}
        {step < STEPS.length - 1 && (
          <TouchableOpacity onPress={() => setStep(3)} style={styles.skip}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // ── Setup Form ──
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient
        colors={['#0A0A0F', '#0d0d1a', '#0A0A0F']}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        contentContainerStyle={styles.formContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.Text entering={FadeInDown.springify()} style={styles.formEmoji}>
          👤
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(80).springify()} style={styles.formTitle}>
          Quick Setup
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(120).springify()} style={styles.formSub}>
          Just two things and you&apos;re ready to go.
        </Animated.Text>

        {/* Name */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.fieldWrap}>
          <Text style={styles.fieldLabel}>What&apos;s your name?</Text>
          <View style={styles.fieldRow}>
            <View style={styles.fieldIconWrap}>
              <Ionicons name="person-outline" size={18} color={COLORS.accent} />
            </View>
            <TextInput
              style={styles.fieldInput}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Amina, Chidi, Tunde..."
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="words"
            />
          </View>
        </Animated.View>

        {/* Income */}
        <Animated.View entering={FadeInDown.delay(280).springify()} style={styles.fieldWrap}>
          <Text style={styles.fieldLabel}>Monthly income? (optional)</Text>
          <View style={styles.fieldRow}>
            <View style={styles.fieldIconWrap}>
              <Text style={styles.nairaIcon}>₦</Text>
            </View>
            <TextInput
              style={styles.fieldInput}
              value={income}
              onChangeText={setIncome}
              placeholder="0.00"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="numeric"
            />
          </View>
          <Text style={styles.fieldHint}>
            Used to calculate your available balance. You can change this later.
          </Text>
        </Animated.View>

        {/* Preview Card */}
        {name.length > 0 && (
          <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.previewCard}>
            <LinearGradient
              colors={['#1E1B4B', '#312E81']}
              style={styles.previewGradient}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
              <View style={styles.previewDecor} />
              <Text style={styles.previewHi}>Welcome,</Text>
              <Text style={styles.previewName}>{name} 👋</Text>
              {income ? (
                <Text style={styles.previewIncome}>
                  Monthly Income: ₦{parseFloat(income).toLocaleString()}
                </Text>
              ) : null}
            </LinearGradient>
          </Animated.View>
        )}

        {/* Finish Button */}
        <Animated.View entering={FadeInDown.delay(360).springify()} style={styles.finishWrap}>
          <TouchableOpacity
            onPress={handleFinish}
            disabled={!name.trim() || loading}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={name.trim() ? [COLORS.accent, '#5a52e0'] : [COLORS.textMuted, COLORS.textMuted]}
              style={styles.finishBtn}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            >
              <Ionicons name="checkmark-circle" size={20} color={COLORS.white} />
              <Text style={styles.finishBtnText}>
                {loading ? 'Setting up...' : 'Enter Vault'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  glowWrap: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center' },
  glow: {
    width: 300, height: 300, borderRadius: 150,
    backgroundColor: COLORS.accentGlow,
    marginTop: -100,
  },
  slideContent: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SIZES.xl },
  slideEmoji: { fontSize: 80, marginBottom: SIZES.lg },
  slideTitle: { color: COLORS.textPrimary, fontSize: 30, ...FONTS.extraBold, textAlign: 'center', marginBottom: SIZES.sm },
  slideSubtitle: { color: COLORS.textSecondary, fontSize: 16, textAlign: 'center', lineHeight: 26 },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: SIZES.xl },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
  dotActive: { width: 24, backgroundColor: COLORS.accent },
  nextWrap: { paddingHorizontal: SIZES.md, marginBottom: SIZES.md },
  nextBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 16, borderRadius: SIZES.borderRadius,
  },
  nextBtnText: { color: COLORS.white, fontSize: 16, ...FONTS.bold },
  skip: { alignItems: 'center', paddingBottom: 40 },
  skipText: { color: COLORS.textMuted, fontSize: 14 },
  // Form styles
  formContent: { flexGrow: 1, paddingHorizontal: SIZES.md, paddingTop: 80, paddingBottom: 60 },
  formEmoji: { fontSize: 56, textAlign: 'center', marginBottom: SIZES.md },
  formTitle: { color: COLORS.textPrimary, fontSize: 28, ...FONTS.extraBold, textAlign: 'center', marginBottom: 8 },
  formSub: { color: COLORS.textSecondary, fontSize: 15, textAlign: 'center', marginBottom: SIZES.xl },
  fieldWrap: { marginBottom: SIZES.md },
  fieldLabel: { color: COLORS.textSecondary, fontSize: 13, ...FONTS.semiBold, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.8 },
  fieldRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.card, borderRadius: SIZES.borderRadius,
    borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
  },
  fieldIconWrap: { width: 50, height: 52, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderRightColor: COLORS.border },
  nairaIcon: { color: COLORS.accent, fontSize: 18, ...FONTS.bold },
  fieldInput: { flex: 1, color: COLORS.textPrimary, fontSize: 15, paddingHorizontal: SIZES.md, height: 52 },
  fieldHint: { color: COLORS.textMuted, fontSize: 12, marginTop: 6 },
  previewCard: { borderRadius: SIZES.borderRadiusLg, overflow: 'hidden', marginBottom: SIZES.md },
  previewGradient: { padding: SIZES.lg, overflow: 'hidden' },
  previewDecor: {
    position: 'absolute', width: 150, height: 150, borderRadius: 75,
    backgroundColor: 'rgba(108,99,255,0.2)', top: -50, right: -30,
  },
  previewHi: { color: 'rgba(255,255,255,0.6)', fontSize: 14 },
  previewName: { color: COLORS.white, fontSize: 24, ...FONTS.bold, marginTop: 4 },
  previewIncome: { color: COLORS.success, fontSize: 13, marginTop: 8 },
  finishWrap: { marginTop: SIZES.md },
  finishBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 16, borderRadius: SIZES.borderRadius,
  },
  finishBtnText: { color: COLORS.white, fontSize: 16, ...FONTS.bold },
});