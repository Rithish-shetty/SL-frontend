/* eslint-disable react-native/no-inline-styles */
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  Dimensions,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import Purchases from 'react-native-purchases';
import { setPremiumStatus } from '../../Redux/Reducers/subscriptionSlice';

const { width } = Dimensions.get('window');

const COLORS = {
  navy:       '#080D1A',
  navyMid:    '#0D1526',
  navyCard:   '#111C30',
  navyBorder: '#1A2A45',
  gold:       '#C9A84C',
  goldLight:  '#E8C76A',
  goldDim:    '#7A622C',
  goldGlow:   'rgba(201,168,76,0.18)',
  white:      '#FFFFFF',
  offWhite:   '#D4C9B0',
  muted:      '#6B7A99',
  green:      '#4CAF87',
};

// ── Plan definitions ─────────────────────────────────────────────────
const PLANS = [
  {
    key:          'pro_monthly',
    rcIdentifier: '$rc_monthly',
    label:        'Monthly',
    unit:         '/ month',
    badge:        'POPULAR',
    divisor:      1,
  },
  {
    key:          'pro_6month',
    rcIdentifier: '$rc_six_month',
    label:        '6 Months',
    unit:         '/ month',
    badge:        'BEST VALUE',
    divisor:      6,
  },
];

const BENEFITS = [
  { icon: '◈', label: 'Ad-Free Experience',      sub: 'Zero interruptions, pure focus'       },
  { icon: '✦', label: 'All Characters Unlocked', sub: 'Chat with every IqLab character'      },
  { icon: '⬡', label: '100K Daily AI Tokens',    sub: '3× more than the free plan'           },
  { icon: '◈', label: 'Priority AI Responses',   sub: 'Faster replies, less waiting'         },
];

// ── Component ─────────────────────────────────────────────────────────
const Payment = () => {
  const dispatch  = useDispatch();
  const isReady   = useSelector((state) => state.subscriptionSlice.isSdkReady);

  const [selectedKey, setSelectedKey]   = useState('pro_monthly');
  const [loading, setLoading]           = useState(false);
  const [rcPackages, setRcPackages]     = useState({});
  const [fetchingPkgs, setFetchingPkgs] = useState(true);

  const fadeAnim    = useRef(new Animated.Value(0)).current;
  const slideAnim   = useRef(new Animated.Value(36)).current;
  const pulseAnim   = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 650, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 650, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.timing(shimmerAnim, { toValue: 1, duration: 2400, useNativeDriver: true })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.025, duration: 950, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,     duration: 950, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // ── Fetch offerings, keyed by RC identifier ──────────────────────
  useEffect(() => {
    if (!isReady) return;
    (async () => {
      try {
        const offerings = await Purchases.getOfferings();
        const current   = offerings.current;
        if (current) {
          const map = {};
          current.availablePackages.forEach((p) => {
            map[p.identifier] = p; // key by identifier for custom packages
          });
          setRcPackages(map);
        }
      } catch (e) {
        console.warn('Failed to fetch offerings:', e);
      } finally {
        setFetchingPkgs(false);
      }
    })();
  }, [isReady]);

  // ── Purchase ─────────────────────────────────────────────────────
  const handlePurchase = async () => {
    const plan = PLANS.find((p) => p.key === selectedKey);
    const pkg  = rcPackages[plan?.rcIdentifier];
    if (!pkg) return;
    setLoading(true);
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      const hasPro = !!(customerInfo?.entitlements?.active?.['SmartLearn AI Pro']);
      dispatch(setPremiumStatus({
        isPro:      hasPro,
        expiryDate: customerInfo?.entitlements?.active?.['SmartLearn AI Pro']?.expirationDate ?? null,
      }));
    } catch (e) {
      if (!e.userCancelled) console.warn('Purchase error:', e);
    } finally {
      setLoading(false);
    }
  };

  // ── Restore ───────────────────────────────────────────────────────
  const handleRestore = async () => {
    setLoading(true);
    try {
      const customerInfo = await Purchases.restorePurchases();
      const hasPro = !!(customerInfo?.entitlements?.active?.['SmartLearn AI Pro']);
      if (hasPro) {
        dispatch(setPremiumStatus({
          isPro:      true,
          expiryDate: customerInfo?.entitlements?.active?.['SmartLearn AI Pro']?.expirationDate ?? null,
        }));
      }
    } catch (e) {
      console.warn('Restore error:', e);
    } finally {
      setLoading(false);
    }
  };

  // ── Loading state ─────────────────────────────────────────────────
  if (!isReady || fetchingPkgs) {
    return (
      <View style={styles.loaderContainer}>
        <View style={styles.loaderRing}>
          <View style={styles.loaderRingInner}>
            <Text style={styles.loaderIcon}>◆</Text>
          </View>
        </View>
        <ActivityIndicator color={COLORS.gold} size="large" style={{ marginTop: 24 }} />
        <Text style={styles.loaderText}>Preparing your experience…</Text>
      </View>
    );
  }

  const shimmerX = shimmerAnim.interpolate({
    inputRange: [-1, 1], outputRange: [-width * 0.4, width * 1.2],
  });

  const selectedPlan = PLANS.find((p) => p.key === selectedKey);
  const selectedPkg  = rcPackages[selectedPlan?.rcIdentifier];

  // ── Price helpers ────────────────────────────────────────────────
  const getDisplayPrice = (plan) => {
    const pkg = rcPackages[plan.rcIdentifier];
    if (!pkg) return '—';
    if (plan.divisor > 1) {
      const perMonth = pkg.product.price / plan.divisor;
      return pkg.product.currencyCode
        ? new Intl.NumberFormat('en', {
            style: 'currency',
            currency: pkg.product.currencyCode,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }).format(perMonth)
        : `${pkg.product.priceString.charAt(0)}${perMonth.toFixed(2)}`;
    }
    return pkg.product.priceString;
  };

  const getBilledText = (plan) => {
    const pkg = rcPackages[plan.rcIdentifier];
    if (!pkg) return '';
    if (plan.divisor > 1)
      return `Billed ${pkg.product.priceString} total · Save ~16%`;
    return `Billed ${pkg.product.priceString}/month`;
  };

  const ctaPrice = selectedPkg
    ? (selectedKey === 'pro_6month'
        ? `${selectedPkg.product.priceString}/6mo`
        : `${selectedPkg.product.priceString}/mo`)
    : '—';

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* ── Hero ── */}
        <Animated.View style={[styles.hero, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.glowOrb} />
          <View style={styles.logoRing}>
            <View style={styles.logoRingInner}>
              <Text style={styles.logoIconText}>◆</Text>
            </View>
          </View>
          <Text style={styles.appName}>THE IQLAB</Text>
          <Text style={styles.headline}>Go Pro.</Text>
          <Text style={styles.tagline}>
            No ads. Every character.{'\n'}Unlimited conversations.
          </Text>
        </Animated.View>

        {/* ── Benefits ── */}
        <Animated.View style={[styles.benefitCard, { opacity: fadeAnim }]}>
          {BENEFITS.map((b, i) => (
            <View
              key={i}
              style={[styles.benefitRow, i < BENEFITS.length - 1 && styles.benefitBorder]}
            >
              <View style={styles.benefitIconWrap}>
                <Text style={styles.benefitIconChar}>{b.icon}</Text>
              </View>
              <View style={styles.benefitText}>
                <Text style={styles.benefitLabel}>{b.label}</Text>
                <Text style={styles.benefitSub}>{b.sub}</Text>
              </View>
              <Text style={styles.checkmark}>✓</Text>
            </View>
          ))}
        </Animated.View>

        {/* ── Divider ── */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>SELECT PLAN</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* ── Plans ── */}
        <View style={styles.plansCol}>
          {PLANS.map((plan) => {
            const isActive = selectedKey === plan.key;
            return (
              <TouchableOpacity
                key={plan.key}
                activeOpacity={0.82}
                onPress={() => setSelectedKey(plan.key)}
                style={[styles.planRow, isActive && styles.planRowActive]}
              >
                {isActive && (
                  <Animated.View
                    style={[styles.shimmer, { transform: [{ translateX: shimmerX }] }]}
                  />
                )}
                {/* Radio */}
                <View style={[styles.radio, isActive && styles.radioActive]}>
                  {isActive && <View style={styles.radioDot} />}
                </View>
                {/* Text */}
                <View style={styles.planMeta}>
                  <View style={styles.planTopRow}>
                    <Text style={[styles.planLabel, isActive && styles.planLabelActive]}>
                      {plan.label}
                    </Text>
                    {plan.badge && (
                      <View style={[
                        styles.badge,
                        plan.badge === 'BEST VALUE' ? styles.badgeGreen : styles.badgeGold,
                      ]}>
                        <Text style={[
                          styles.badgeText,
                          plan.badge === 'BEST VALUE' ? styles.badgeTextGreen : styles.badgeTextGold,
                        ]}>
                          {plan.badge}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.planBilled}>{getBilledText(plan)}</Text>
                </View>
                {/* Price */}
                <View style={styles.planPriceWrap}>
                  <Text style={[styles.planPrice, isActive && styles.planPriceActive]}>
                    {getDisplayPrice(plan)}
                  </Text>
                  <Text style={styles.planUnit}>{plan.unit}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Free vs Pro pill ── */}
        <View style={styles.comparePill}>
          <View style={styles.compareSide}>
            <Text style={styles.comparePlanName}>Free</Text>
            <Text style={styles.compareDetail}>Ads · 30K tokens · Limited characters</Text>
          </View>
          <View style={styles.compareDivider} />
          <View style={styles.compareSide}>
            <Text style={[styles.comparePlanName, { color: COLORS.gold }]}>Pro ◆</Text>
            <Text style={styles.compareDetail}>Ad-free · 100K tokens · All characters</Text>
          </View>
        </View>

        {/* ── CTA ── */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }], marginTop: 20 }}>
          <TouchableOpacity
            style={styles.cta}
            onPress={handlePurchase}
            disabled={loading}
            activeOpacity={0.88}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.navy} />
            ) : (
              <>
                <Text style={styles.ctaText}>
                  Start {selectedPlan?.label} — {ctaPrice}
                </Text>
                <Text style={styles.ctaArrow}>→</Text>
              </>
            )}
          </TouchableOpacity>
        </Animated.View>

        {/* ── Footer ── */}
        <View style={styles.footer}>
          <TouchableOpacity onPress={handleRestore} disabled={loading}>
            <Text style={styles.restoreText}>Restore Purchases</Text>
          </TouchableOpacity>
          <Text style={styles.legalText}>
            Cancel anytime · Secure payment via {Platform.OS === 'ios' ? 'App Store' : 'Play Store'}
            {'\n'}Auto-renews unless cancelled 24h before period ends
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default Payment;

// ── Styles ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: COLORS.navy },
  scroll: { paddingBottom: 52, paddingHorizontal: 22 },

  // Loader
  loaderContainer: {
    flex: 1,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderRing: {
    width: 76, height: 76, borderRadius: 38,
    borderWidth: 1, borderColor: COLORS.goldDim,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.goldGlow,
  },
  loaderRingInner: {
    width: 52, height: 52, borderRadius: 26,
    borderWidth: 1, borderColor: COLORS.gold,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(201,168,76,0.1)',
  },
  loaderIcon: { color: COLORS.gold, fontSize: 22 },
  loaderText: {
    color: COLORS.muted, fontSize: 13, marginTop: 14, letterSpacing: 0.4,
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif' }),
  },

  // Hero
  hero: { alignItems: 'center', paddingTop: 56, paddingBottom: 4 },
  glowOrb: {
    position: 'absolute', top: 20,
    width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(201,168,76,0.06)',
  },
  logoRing: {
    width: 76, height: 76, borderRadius: 38,
    borderWidth: 1, borderColor: COLORS.goldDim,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(201,168,76,0.06)', marginBottom: 18,
  },
  logoRingInner: {
    width: 52, height: 52, borderRadius: 26,
    borderWidth: 1, borderColor: COLORS.gold,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(201,168,76,0.1)',
  },
  logoIconText: { color: COLORS.gold, fontSize: 20 },
  appName: {
    color: COLORS.gold, fontSize: 11, letterSpacing: 5, fontWeight: '600', marginBottom: 10,
    fontFamily: Platform.select({ ios: 'Helvetica Neue', android: 'sans-serif-medium' }),
  },
  headline: {
    color: COLORS.white, fontSize: 52, fontWeight: '700', letterSpacing: -1, marginBottom: 10,
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif' }),
  },
  tagline: {
    color: COLORS.offWhite, fontSize: 15, textAlign: 'center',
    lineHeight: 23, opacity: 0.72, marginBottom: 8,
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif' }),
  },

  // Benefits
  benefitCard: {
    marginTop: 28, backgroundColor: COLORS.navyCard, borderRadius: 16,
    borderWidth: 1, borderColor: COLORS.navyBorder,
    paddingHorizontal: 16, paddingVertical: 4,
  },
  benefitRow:    { flexDirection: 'row', alignItems: 'center', paddingVertical: 13 },
  benefitBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.navyBorder },
  benefitIconWrap: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: COLORS.goldGlow,
    borderWidth: 1, borderColor: 'rgba(201,168,76,0.25)',
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  benefitIconChar: { color: COLORS.gold, fontSize: 13 },
  benefitText:     { flex: 1 },
  benefitLabel: {
    color: COLORS.white, fontSize: 14, fontWeight: '600', letterSpacing: 0.2,
    fontFamily: Platform.select({ ios: 'Helvetica Neue', android: 'sans-serif-medium' }),
  },
  benefitSub: {
    color: COLORS.muted, fontSize: 12, marginTop: 1,
    fontFamily: Platform.select({ ios: 'Helvetica Neue', android: 'sans-serif' }),
  },
  checkmark: { color: COLORS.gold, fontSize: 16, fontWeight: '700', marginLeft: 8 },

  // Divider
  divider:     { flexDirection: 'row', alignItems: 'center', marginTop: 30, marginBottom: 4, gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.navyBorder },
  dividerText: {
    color: COLORS.muted, fontSize: 10, letterSpacing: 3,
    fontFamily: Platform.select({ ios: 'Helvetica Neue', android: 'sans-serif-medium' }),
  },

  // Plans
  plansCol: { gap: 10, marginTop: 10 },
  planRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.navyCard, borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.navyBorder,
    paddingVertical: 16, paddingHorizontal: 16,
    overflow: 'hidden', position: 'relative',
  },
  planRowActive: { borderColor: COLORS.gold, backgroundColor: 'rgba(201,168,76,0.05)' },
  shimmer: {
    position: 'absolute', top: 0, bottom: 0, width: 50,
    backgroundColor: 'rgba(201,168,76,0.07)',
    transform: [{ skewX: '-18deg' }],
  },
  radio: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: COLORS.navyBorder,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  radioActive: { borderColor: COLORS.gold },
  radioDot:    { width: 9, height: 9, borderRadius: 5, backgroundColor: COLORS.gold },
  planMeta:    { flex: 1 },
  planTopRow:  { flexDirection: 'row', alignItems: 'center', gap: 8 },
  planLabel: {
    color: COLORS.muted, fontSize: 15, fontWeight: '600',
    fontFamily: Platform.select({ ios: 'Helvetica Neue', android: 'sans-serif-medium' }),
  },
  planLabelActive: { color: COLORS.white },
  badge: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 1 },
  badgeGold:      { backgroundColor: 'rgba(201,168,76,0.15)', borderColor: 'rgba(201,168,76,0.3)' },
  badgeGreen:     { backgroundColor: 'rgba(76,175,135,0.12)', borderColor: 'rgba(76,175,135,0.3)' },
  badgeText:      { fontSize: 9, fontWeight: '700', letterSpacing: 1,
    fontFamily: Platform.select({ ios: 'Helvetica Neue', android: 'sans-serif-medium' }) },
  badgeTextGold:  { color: COLORS.gold },
  badgeTextGreen: { color: COLORS.green },
  planBilled: {
    color: COLORS.muted, fontSize: 12, marginTop: 3,
    fontFamily: Platform.select({ ios: 'Helvetica Neue', android: 'sans-serif' }),
  },
  planPriceWrap: { alignItems: 'flex-end' },
  planPrice: {
    color: COLORS.muted, fontSize: 22, fontWeight: '700',
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif' }),
  },
  planPriceActive: { color: COLORS.goldLight },
  planUnit: {
    color: COLORS.muted, fontSize: 11, marginTop: 1,
    fontFamily: Platform.select({ ios: 'Helvetica Neue', android: 'sans-serif' }),
  },

  // Compare pill
  comparePill: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.navyCard, borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.navyBorder,
    marginTop: 16, paddingVertical: 12, paddingHorizontal: 16,
  },
  compareSide:    { flex: 1, alignItems: 'center' },
  compareDivider: { width: 1, height: 36, backgroundColor: COLORS.navyBorder, marginHorizontal: 12 },
  comparePlanName: {
    color: COLORS.offWhite, fontSize: 13, fontWeight: '700', marginBottom: 4,
    fontFamily: Platform.select({ ios: 'Helvetica Neue', android: 'sans-serif-medium' }),
  },
  compareDetail: {
    color: COLORS.muted, fontSize: 11, textAlign: 'center',
    fontFamily: Platform.select({ ios: 'Helvetica Neue', android: 'sans-serif' }),
  },

  // CTA
  cta: {
    backgroundColor: COLORS.gold, borderRadius: 14,
    paddingVertical: 17, paddingHorizontal: 24,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    shadowColor: COLORS.gold, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 18, elevation: 10,
  },
  ctaText: {
    color: COLORS.navy, fontSize: 15, fontWeight: '700', letterSpacing: 0.2,
    fontFamily: Platform.select({ ios: 'Helvetica Neue', android: 'sans-serif-medium' }),
  },
  ctaArrow: { color: COLORS.navy, fontSize: 18, fontWeight: '700' },

  // Footer
  footer:      { alignItems: 'center', marginTop: 22, gap: 10 },
  restoreText: {
    color: COLORS.gold, fontSize: 13, textDecorationLine: 'underline', opacity: 0.8,
    fontFamily: Platform.select({ ios: 'Helvetica Neue', android: 'sans-serif' }),
  },
  legalText: {
    color: COLORS.muted, fontSize: 11, textAlign: 'center', lineHeight: 17, letterSpacing: 0.2,
    fontFamily: Platform.select({ ios: 'Helvetica Neue', android: 'sans-serif' }),
  },
});