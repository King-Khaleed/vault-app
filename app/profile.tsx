import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { COLORS, SIZES, FONTS } from '../constants/theme';
import {
  getProfile, saveProfile, getTransactions, getBudgets, getGoals,
  formatCurrency, getCurrentMonth,
} from '../store/storage';
import { UserProfile } from '../types';

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile>({ name: '', monthlyIncome: 0 });
  const [name, setName] = useState('');
  const [income, setIncome] = useState('');
  const [stats, setStats] = useState({ transactions: 0, budgets: 0, goals: 0, totalSaved: 0 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [p, transactions, budgets, goals] = await Promise.all([
      getProfile(),
      getTransactions(),
      getBudgets(),
      getGoals(),
    ]);
    if (p) {
      setProfile(p);
      setName(p.name);
      setIncome(p.monthlyIncome > 0 ? p.monthlyIncome.toString() : '');
    }
    const totalSaved = goals.reduce((s, g) => s + g.savedAmount, 0);
    setStats({
      transactions: transactions.length,
      budgets: budgets.filter(b => b.month === getCurrentMonth()).length,
      goals: goals.length,
      totalSaved,
    });
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Name Required', 'Please enter your name.');
      return;
    }
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setLoading(true);
    await saveProfile({
      name: name.trim(),
      monthlyIncome: income ? parseFloat(income) : 0,
    });
    setLoading(false);
    Alert.alert('Saved', 'Your profile has been updated.', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  const statItems = [
    { label: 'Transactions', value: stats.transactions.toString(), icon: '💸' },
    { label: 'Budgets', value: stats.budgets.toString(), icon: '📊' },
    { label: 'Goals', value: stats.goals.toString(), icon: '🎯' },
    { label: 'Total Saved', value: formatCurrency(stats.totalSaved), icon: '💰' },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.handleWrap}>
        <View style={styles.handle} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View entering={FadeInDown.springify()} style={styles.header}>
          <Text style={styles.title}>Profile & Settings</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </Animated.View>

        {/* Avatar */}
        <Animated.View entering={FadeInDown.delay(80).springify()} style={styles.avatarSection}>
          <LinearGradient
            colors={[COLORS.accent, '#5a52e0']}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>
              {profile.name ? profile.name.charAt(0).toUpperCase() : '?'}
            </Text>
          </LinearGradient>
          <Text style={styles.avatarName}>{profile.name || 'Your Name'}</Text>
          <Text style={styles.avatarIncome}>
            {profile.monthlyIncome > 0
              ? `${formatCurrency(profile.monthlyIncome)} / month`
              : 'No income set'}
          </Text>
        </Animated.View>

        {/* Stats Grid */}
        <Animated.View entering={FadeInDown.delay(160).springify()} style={styles.statsGrid}>
          {statItems.map((item, i) => (
            <View key={i} style={styles.statItem}>
              <Text style={styles.statEmoji}>{item.icon}</Text>
              <Text style={styles.statValue}>{item.value}</Text>
              <Text style={styles.statLabel}>{item.label}</Text>
            </View>
          ))}
        </Animated.View>

        {/* Edit Form */}
        <Animated.View entering={FadeInDown.delay(240).springify()} style={styles.formSection}>
          <Text style={styles.sectionTitle}>Edit Profile</Text>

          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Your Name</Text>
            <View style={styles.fieldRow}>
              <View style={styles.fieldIcon}>
                <Ionicons name="person-outline" size={18} color={COLORS.accent} />
              </View>
              <TextInput
                style={styles.fieldInput}
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={COLORS.textMuted}
                autoCapitalize="words"
              />
            </View>
          </View>

          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Monthly Income</Text>
            <View style={styles.fieldRow}>
              <View style={styles.fieldIcon}>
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
            <Text style={styles.fieldHint}>Used to calculate your dashboard balance</Text>
          </View>
        </Animated.View>

        {/* Save */}
        <Animated.View entering={FadeInDown.delay(320).springify()} style={styles.saveWrap}>
          <TouchableOpacity onPress={handleSave} disabled={loading} activeOpacity={0.85}>
            <LinearGradient
              colors={[COLORS.accent, '#5a52e0']}
              style={styles.saveBtn}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            >
              <Ionicons name="checkmark-circle" size={20} color={COLORS.white} />
              <Text style={styles.saveBtnText}>{loading ? 'Saving...' : 'Save Changes'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* App Info */}
        <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.appInfo}>
          <Text style={styles.appInfoText}>Vault · v1.0.0</Text>
          <Text style={styles.appInfoSub}>Your money, mastered.</Text>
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
  avatarSection: { alignItems: 'center', paddingVertical: SIZES.lg },
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { color: COLORS.white, fontSize: 32, ...FONTS.bold },
  avatarName: { color: COLORS.textPrimary, fontSize: 20, ...FONTS.bold },
  avatarIncome: { color: COLORS.textSecondary, fontSize: 13, marginTop: 4 },
  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: SIZES.md, gap: SIZES.sm, marginBottom: SIZES.md,
  },
  statItem: {
    flex: 1, minWidth: '45%', backgroundColor: COLORS.background,
    borderRadius: SIZES.borderRadius, padding: SIZES.md,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  statEmoji: { fontSize: 22, marginBottom: 6 },
  statValue: { color: COLORS.textPrimary, fontSize: 16, ...FONTS.bold },
  statLabel: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  formSection: { paddingHorizontal: SIZES.md, marginBottom: SIZES.md },
  sectionTitle: { color: COLORS.textPrimary, fontSize: 16, ...FONTS.semiBold, marginBottom: SIZES.md },
  fieldWrap: { marginBottom: SIZES.md },
  fieldLabel: { color: COLORS.textSecondary, fontSize: 12, ...FONTS.semiBold, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.8 },
  fieldRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.background, borderRadius: SIZES.borderRadius,
    borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden',
  },
  fieldIcon: { width: 50, height: 52, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderRightColor: COLORS.border },
  nairaIcon: { color: COLORS.accent, fontSize: 18, ...FONTS.bold },
  fieldInput: { flex: 1, color: COLORS.textPrimary, fontSize: 15, paddingHorizontal: SIZES.md, height: 52 },
  fieldHint: { color: COLORS.textMuted, fontSize: 12, marginTop: 6 },
  saveWrap: { paddingHorizontal: SIZES.md, marginBottom: SIZES.md },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: SIZES.borderRadius },
  saveBtnText: { color: COLORS.white, fontSize: 16, ...FONTS.bold },
  appInfo: { alignItems: 'center', paddingVertical: SIZES.md },
  appInfoText: { color: COLORS.textMuted, fontSize: 13, ...FONTS.medium },
  appInfoSub: { color: COLORS.textMuted, fontSize: 11, marginTop: 4 },
});