/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, TextInput, ActivityIndicator, ToastAndroid, Animated, Modal } from 'react-native';
import { styles } from './Style';
import Header from '../../Component/Header/Header';
import { BannerAd, BannerAdSize, TestIds, RewardedAd, RewardedAdEventType } from 'react-native-google-mobile-ads';
import LinearGradient from 'react-native-linear-gradient';
import { useSelector, useDispatch } from 'react-redux';
import { incrementFlashCardCount, resetFlashCardCountIfNeeded } from '../../Redux/Reducers/subscriptionSlice';
import AdBanner from '../../Component/AdBanner/AdBanner';
import Home from '../Home/Home';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyle } from '../../assets/GlobalStyle/GlobalStyle';
import { fontScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';
import { API_URL } from '../../assets/API_URL/API_URL';

const FLASHCARD_LIMIT = 2;

const bannerAdUnitId = __DEV__ ? TestIds.ADAPTIVE_BANNER : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyyyyyy';
const rewardedAdUnitId = __DEV__ ? TestIds.REWARDED : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyyyyyy';

const rewarded = RewardedAd.createForAdRequest(rewardedAdUnitId, {
  keywords: ['education', 'learning'],
});

// ─────────────────────────────────────────────
// ANIMATED CARD
// ─────────────────────────────────────────────
const AnimatedCard = ({ children }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 350, useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
    }}>
      {children}
    </Animated.View>
  );
};

// ─────────────────────────────────────────────
// TOKEN LIMIT MODAL
// ─────────────────────────────────────────────
const TokenLimitModal = ({ visible, data, onClose, onUpgrade, isPro }) => {
  if (!data) return null;
  const resets = data.resets_at
    ? new Date(data.resets_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'midnight';
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' }}>
        <View style={{
          backgroundColor: '#1a1a2e',
          borderTopLeftRadius: verticelScaling(24),
          borderTopRightRadius: verticelScaling(24),
          padding: verticelScaling(28),
          borderWidth: 1,
          borderColor: '#2c2c4a',
        }}>
          <Text style={{ fontSize: fontScaling(40), textAlign: 'center', marginBottom: verticelScaling(8) }}>🚫</Text>

          <Text style={{ color: '#fff', fontSize: fontScaling(18), fontFamily: getFontFamily('SourGummy', '700'), textAlign: 'center', marginBottom: verticelScaling(8) }}>
            {data.title || 'Daily Limit Reached'}
          </Text>

          <Text style={{ color: '#8A8AA0', fontSize: fontScaling(13), textAlign: 'center', marginBottom: verticelScaling(6), lineHeight: fontScaling(20) }}>
            {data.message}
          </Text>

          <Text style={{ color: '#00D4FF', fontSize: fontScaling(12), textAlign: 'center', marginBottom: verticelScaling(20) }}>
            🔄 Resets at {resets}
          </Text>

          <View style={{ backgroundColor: '#0f0f1e', borderRadius: verticelScaling(8), height: verticelScaling(8), marginBottom: verticelScaling(20), overflow: 'hidden' }}>
            <View style={{ width: '100%', height: '100%', backgroundColor: '#e74c3c', borderRadius: verticelScaling(8) }} />
          </View>

          {!isPro ? (
            <TouchableOpacity
              onPress={onUpgrade}
              style={{ backgroundColor: '#00D4FF', borderRadius: verticelScaling(14), paddingVertical: verticelScaling(14), alignItems: 'center', marginBottom: verticelScaling(12) }}
            >
              <Text style={{ color: '#0f0f1e', fontSize: fontScaling(15), fontFamily: getFontFamily('SourGummy', '700') }}>
                🚀 Upgrade to Pro — ₹149/month
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={{ backgroundColor: '#1a2a1a', borderRadius: verticelScaling(14), paddingVertical: verticelScaling(14), alignItems: 'center', marginBottom: verticelScaling(12) }}>
              <Text style={{ color: '#4CAF87', fontSize: fontScaling(14), fontFamily: getFontFamily('SourGummy', '600') }}>
                ✓ You're on Pro — limit resets at {resets}
              </Text>
            </View>
          )}

          <TouchableOpacity onPress={onClose} style={{ alignItems: 'center', paddingVertical: verticelScaling(10) }}>
            <Text style={{ color: '#5a5a7a', fontSize: fontScaling(13), fontFamily: getFontFamily('SourGummy') }}>Got it</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
const Summary = ({ navigation }) => {
  const [flashcards, setFlashcards] = useState([]);
  const [currentCard, setCurrentCard] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState('');
  const [showAdBanner, setShowAdBanner] = useState(false);
  const [adLoaded, setAdLoaded] = useState(false);
  const [adShowing, setAdShowing] = useState(false);

  // Token limit state
  const [tokenLimitModalVisible, setTokenLimitModalVisible] = useState(false);
  const [tokenLimitData, setTokenLimitData] = useState(null);

  const pendingTextRef = useRef(null);

  const { isPro, flashCardCount } = useSelector(state => state.subscriptionSlice);
  const dispatch = useDispatch();

  // ── Entrance animations ───────────────────────────────────────────
  const inputAnim = useRef(new Animated.Value(0)).current;
  const btnAnim   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(inputAnim, { toValue: 1, duration: 400, delay: 80,  useNativeDriver: true }),
      Animated.timing(btnAnim,   { toValue: 1, duration: 400, delay: 180, useNativeDriver: true }),
    ]).start();
  }, []);

  const animStyle = (anim, yOffset = 20) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [yOffset, 0] }) }],
  });

  // ── Rewarded ad setup ─────────────────────────────────────────────
  useEffect(() => {
    const unsubscribeLoaded = rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
      setAdLoaded(true);
      if (adShowing) { rewarded.show(); setAdShowing(false); }
    });

    const unsubscribeEarned = rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      if (pendingTextRef.current) {
        dispatch(resetFlashCardCountIfNeeded(new Date().toDateString()));
        dispatch(incrementFlashCardCount());
        processText(pendingTextRef.current);
        pendingTextRef.current = null;
      }
      setAdLoaded(false);
      rewarded.load();
    });

    rewarded.load();
    return () => { unsubscribeLoaded(); unsubscribeEarned(); };
  }, [adShowing]);

  // ─────────────────────────────────────────────
  // PROCESS TEXT — with token limit handling
  // ─────────────────────────────────────────────
  const processText = async (inputText) => {
    const textToProcess = inputText || text;
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/process-text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-plan': isPro ? 'pro_monthly' : 'free',
        },
        body: JSON.stringify({ text: textToProcess }),
      });

      const data = await response.json();

      // BLOCKED at 100% — show modal
      if (response.status === 429 && data.error === 'limit_reached') {
        setTokenLimitData(data);
        setTokenLimitModalVisible(true);
        return;
      }

      if (!data.flashcards || !Array.isArray(data.flashcards)) {
        Alert.alert('Error', 'Invalid response from server');
        return;
      }

      setFlashcards(data.flashcards);
      setCurrentCard(0);
      setShowAnswer(false);
      Alert.alert('Success!', `Created ${data.flashcards.length} flashcards`);

      // WARNING at 80% — show toast
      if (data.token_warning) {
        ToastAndroid.showWithGravityAndOffset(
          `⚠️ ${data.token_warning.message}`,
          ToastAndroid.LONG,
          ToastAndroid.BOTTOM,
          0,
          100,
        );
      }

    } catch (err) {
      Alert.alert('Error', 'Failed to process text');
      console.error(err);
      setFlashcards([]);
      setCurrentCard(0);
      setShowAnswer(false);
    } finally {
      setLoading(false);
      setAdShowing(false);
    }
  };

  const handleGeneratePress = () => {
    if (!text.trim()) {
      Alert.alert('Error', 'Please enter some text first');
      return;
    }
    if (!isPro && flashCardCount >= FLASHCARD_LIMIT) {
      setShowAdBanner(true);
      return;
    }
    if (!isPro) {
      dispatch(incrementFlashCardCount());
    }
    processText();
  };

  const handleWatchAd = () => {
    setShowAdBanner(false);
    pendingTextRef.current = text;
    if (adLoaded) {
      rewarded.show();
    } else {
      setAdShowing(true);
      rewarded.load();
      setTimeout(() => {
        setAdShowing(prev => {
          if (prev) {
            rewarded.load();
            ToastAndroid.show('Unable to load ad at the moment', 1000);
            return false;
          }
          return prev;
        });
      }, 10000);
    }
  };

  // ─── Loading Screen ───────────────────────────────────────────────
  if (loading || adShowing) {
    return (
      <LinearGradient
        colors={['#0f2027', '#203a43', '#2c5364']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
      >
        <ActivityIndicator size="large" color="#00D4FF" />
        <Text style={{
          color: '#ffffff'
        }}>
          {adShowing ? 'Loading Ad...' : 'Generating Flashcards...'}
        </Text>
      </LinearGradient>
    );
  }

  // ─── Main Screen ──────────────────────────────────────────────────
  return (
    <SafeAreaView style={[GlobalStyle.bgColor]}>
      <View style={styles.container}>

        <Header
          title="FlashCard Generator"
          subtitle="SmartLearn AI"
          onPress={() => navigation.navigate(Home)}
        />

        {!isPro && (
          <View style={{ alignItems: 'flex-end', paddingHorizontal: 16, paddingBottom: 4 }}>
            <Text style={{ color: flashCardCount >= FLASHCARD_LIMIT - 1 ? '#F5A623' : '#ccd6e0', fontSize: 11 }}>
              {Math.max(0, FLASHCARD_LIMIT - flashCardCount)} flashcards remaining
            </Text>
          </View>
        )}

        <ScrollView style={styles.scrollView}>

          {/* Text input */}
          <Animated.View style={animStyle(inputAnim, 20)}>
            <TextInput
              style={styles.textInput}
              multiline
              placeholder="Paste your study material here..."
              value={text}
              onChangeText={setText}
              textAlignVertical="top"
            />
          </Animated.View>

          {/* Generate button */}
          <Animated.View style={animStyle(btnAnim, 20)}>
            <TouchableOpacity
              style={styles.uploadBtn}
              onPress={handleGeneratePress}
              disabled={loading}
            >
              <Text style={styles.uploadText}>
                {loading ? 'Processing...' : 'Generate Flashcards'}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Flashcard section */}
          {flashcards.length > 0 && (
            <AnimatedCard>
              <View style={styles.cardContainer}>
                <Text style={styles.counter}>
                  Card {currentCard + 1} of {flashcards.length}
                </Text>

                <View style={styles.card}>
                  <Text style={styles.question}>{flashcards[currentCard].q}</Text>
                  {showAnswer && (
                    <Text style={styles.answer}>{flashcards[currentCard].a}</Text>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.revealBtn}
                  onPress={() => setShowAnswer(!showAnswer)}
                >
                  <Text style={styles.btnText}>
                    {showAnswer ? 'Hide' : 'Show'} Answer
                  </Text>
                </TouchableOpacity>

                <View style={styles.navBtns}>
                  <TouchableOpacity
                    style={[styles.navBtn, currentCard === 0 && styles.disabled]}
                    onPress={() => { setCurrentCard(currentCard - 1); setShowAnswer(false); }}
                    disabled={currentCard === 0}
                  >
                    <Text style={styles.btnText}>← Prev</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.navBtn, currentCard === flashcards.length - 1 && styles.disabled]}
                    onPress={() => { setCurrentCard(currentCard + 1); setShowAnswer(false); }}
                    disabled={currentCard === flashcards.length - 1}
                  >
                    <Text style={styles.btnText}>Next →</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </AnimatedCard>
          )}

        </ScrollView>

        {!isPro && (
          <BannerAd
            unitId={bannerAdUnitId}
            size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
            requestOptions={{ networkExtras: { collapsible: 'bottom' } }}
          />
        )}
      </View>

      <AdBanner
        title={'Out of daily limit?'}
        text={'flashcard generation limit'}
        btnText={'Create FlashCards'}
        visible={showAdBanner}
        onClose={() => setShowAdBanner(false)}
        onWatchAd={handleWatchAd}
        onGoAdFree={() => { setShowAdBanner(false); navigation.navigate('Payment'); }}
      />

      {/* Token Limit Modal */}
      <TokenLimitModal
        visible={tokenLimitModalVisible}
        data={tokenLimitData}
        isPro={isPro}
        onClose={() => setTokenLimitModalVisible(false)}
        onUpgrade={() => { setTokenLimitModalVisible(false); navigation.navigate('Payment'); }}
      />

    </SafeAreaView>
  );
};

export default Summary;