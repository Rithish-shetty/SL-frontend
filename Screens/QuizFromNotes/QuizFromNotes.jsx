/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  ToastAndroid,
  Animated,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import {
  BannerAd,
  BannerAdSize,
  TestIds,
  RewardedAd,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads';
import {
  incrementQuizCount,
  resetQuizIfNeeded,
} from '../../Redux/Reducers/subscriptionSlice';
import Header from '../../Component/Header/Header';
import AdBanner from '../../Component/AdBanner/AdBanner';
import { GlobalStyle } from '../../assets/GlobalStyle/GlobalStyle';
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';
import Home from '../Home/Home';
import { API_URL } from '../../assets/API_URL/API_URL';

const QUIZ_LIMIT = 2;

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
const QuizFromNotes = ({ navigation }) => {
  const dispatch = useDispatch();
  const { isPro, quizCount } = useSelector(state => state.subscriptionSlice);

  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [showAdBanner, setShowAdBanner] = useState(false);
  const [adLoaded, setAdLoaded] = useState(false);
  const [adShowing, setAdShowing] = useState(false);

  // Token limit state
  const [tokenLimitModalVisible, setTokenLimitModalVisible] = useState(false);
  const [tokenLimitData, setTokenLimitData] = useState(null);

  const pendingNotesRef = useRef(null);

  const inputAnim = useRef(new Animated.Value(0)).current;
  const btnAnim   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(inputAnim, { toValue: 1, duration: 400, delay: 80,  useNativeDriver: true }),
      Animated.timing(btnAnim,   { toValue: 1, duration: 400, delay: 180, useNativeDriver: true }),
    ]).start();
  }, [btnAnim, inputAnim]);

  const animStyle = (anim, yOffset = 20) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [yOffset, 0] }) }],
  });

  // ─── Rewarded ad setup ────────────────────────────────────────────────────
  useEffect(() => {
    const unsubLoaded = rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
      setAdLoaded(true);
      if (adShowing) { rewarded.show(); setAdShowing(false); }
    });

    const unsubEarned = rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      if (pendingNotesRef.current) {
        dispatch(resetQuizIfNeeded());
        dispatch(incrementQuizCount());
        generateQuiz(pendingNotesRef.current);
        pendingNotesRef.current = null;
      }
      setAdLoaded(false);
      rewarded.load();
    });

    rewarded.load();
    return () => { unsubLoaded(); unsubEarned(); };
  }, [adShowing, dispatch]);

  // ─────────────────────────────────────────────
  // GENERATE QUIZ — with token limit handling
  // ─────────────────────────────────────────────
  const generateQuiz = async (inputNotes) => {
    setLoading(true);
    setCurrentQuestion(0);
    setScore(0);
    setShowResult(false);
    setSelectedAnswer(null);

    try {
      const response = await fetch(`${API_URL}/generate-quiz`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-plan': isPro ? 'pro_monthly' : 'free',
        },
        body: JSON.stringify({ topic: inputNotes, fromNotes: true }),
      });

      const data = await response.json();

      // BLOCKED at 100% — show modal
      if (response.status === 429 && data.error === 'limit_reached') {
        setTokenLimitData(data);
        setTokenLimitModalVisible(true);
        return;
      }

      if (data.questions && data.questions.length > 0) {
        setQuestions(data.questions);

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
      } else {
        Alert.alert('Error', 'Could not generate quiz from your notes. Try adding more content.');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to connect to server');
      console.error(err);
    } finally {
      setLoading(false);
      setAdShowing(false);
    }
  };

  // ─── Generate button press ────────────────────────────────────────────────
  const handleGeneratePress = () => {
    if (!notes.trim()) {
      Alert.alert('Empty Notes', 'Please paste your study notes first.');
      return;
    }
    if (notes.trim().length < 50) {
      Alert.alert('Too Short', 'Please paste more content so the AI can generate meaningful questions.');
      return;
    }
    if (!isPro && quizCount >= QUIZ_LIMIT) {
      setShowAdBanner(true);
      return;
    }
    if (!isPro) {
      dispatch(resetQuizIfNeeded());
      dispatch(incrementQuizCount());
    }
    generateQuiz(notes);
  };

  // ─── Watch ad ─────────────────────────────────────────────────────────────
  const handleWatchAd = () => {
    setShowAdBanner(false);
    pendingNotesRef.current = notes;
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

  // ─── Answer handler ───────────────────────────────────────────────────────
  const handleAnswer = (answer) => {
    setSelectedAnswer(answer);
    setTimeout(() => {
      if (answer === questions[currentQuestion].correct) {
        setScore(prev => prev + 1);
      }
      if (currentQuestion + 1 < questions.length) {
        setCurrentQuestion(prev => prev + 1);
        setSelectedAnswer(null);
      } else {
        setShowResult(true);
      }
    }, 1000);
  };

  const resetAll = () => {
    setQuestions([]);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setScore(0);
    setShowResult(false);
    setNotes('');
  };

  // ─── Loading screen ───────────────────────────────────────────────────────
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
          color: '#fff', marginTop: 16,
          fontSize: fontScaling(15),
          fontFamily: getFontFamily('SourGummy', '500'),
        }}>
          {adShowing ? 'Loading Ad...' : 'Generating Quiz from your notes...'}
        </Text>
      </LinearGradient>
    );
  }

  // ─── Result screen ────────────────────────────────────────────────────────
  if (showResult) {
    const percentage = Math.round((score / questions.length) * 100);
    const emoji = percentage >= 80 ? '🏆' : percentage >= 50 ? '👍' : '📖';

    return (
      <SafeAreaView style={[GlobalStyle.bgColor]}>
        <View style={{ flex: 1 }}>
          <Header title="Quiz Results" subtitle="SmartLearn AI" onPress={() => navigation.navigate(Home)} />
          <ScrollView contentContainerStyle={{ padding: horizontelScaling(20), alignItems: 'center' }}>
            <AnimatedCard>
              <View style={{
                backgroundColor: '#1C1C1E', borderRadius: 24, padding: 32,
                alignItems: 'center', borderWidth: 1, borderColor: '#2C2C2E',
                marginTop: verticelScaling(20), width: '100%',
              }}>
                <Text style={{ fontSize: 52, marginBottom: 16 }}>{emoji}</Text>
                <Text style={{ color: '#fff', fontSize: fontScaling(22), fontFamily: getFontFamily('SourGummy', '700'), marginBottom: 8 }}>
                  Quiz Complete!
                </Text>
                <Text style={{ color: '#666', fontSize: fontScaling(13), fontFamily: getFontFamily('SourGummy', '400'), marginBottom: 24, textAlign: 'center' }}>
                  Based on your own notes
                </Text>

                {/* Score circle */}
                <View style={{
                  width: 100, height: 100, borderRadius: 50,
                  borderWidth: 3,
                  borderColor: percentage >= 80 ? '#10A37F' : percentage >= 50 ? '#F5A623' : '#FF5050',
                  justifyContent: 'center', alignItems: 'center', marginBottom: 16,
                }}>
                  <Text style={{ color: '#fff', fontSize: fontScaling(28), fontFamily: getFontFamily('SourGummy', '700') }}>
                    {score}
                  </Text>
                  <Text style={{ color: '#666', fontSize: fontScaling(12), fontFamily: getFontFamily('SourGummy', '400') }}>
                    / {questions.length}
                  </Text>
                </View>

                <Text style={{
                  color: percentage >= 80 ? '#10A37F' : percentage >= 50 ? '#F5A623' : '#FF5050',
                  fontSize: fontScaling(20),
                  fontFamily: getFontFamily('SourGummy', '700'), marginBottom: 28,
                }}>
                  {percentage}% Correct
                </Text>

                <TouchableOpacity
                  onPress={() => {
                    if (!isPro && quizCount >= QUIZ_LIMIT) { setShowAdBanner(true); return; }
                    setQuestions([]);
                    setCurrentQuestion(0);
                    setSelectedAnswer(null);
                    setScore(0);
                    setShowResult(false);
                  }}
                  style={{
                    backgroundColor: '#10A37F', borderRadius: 14,
                    paddingVertical: 14, paddingHorizontal: 32,
                    width: '100%', alignItems: 'center', marginBottom: 10,
                  }}
                >
                  <Text style={{ color: '#fff', fontSize: fontScaling(15), fontFamily: getFontFamily('SourGummy', '700') }}>
                    Retry Same Notes
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={resetAll}
                  style={{
                    backgroundColor: '#2C2C2E', borderRadius: 14,
                    paddingVertical: 14, paddingHorizontal: 32,
                    width: '100%', alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#aaa', fontSize: fontScaling(15), fontFamily: getFontFamily('SourGummy', '600') }}>
                    Use Different Notes
                  </Text>
                </TouchableOpacity>
              </View>
            </AnimatedCard>
          </ScrollView>
        </View>

        <AdBanner
          title="Out of daily limit?"
          text="quiz generation limit"
          btnText="Generate Quiz"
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
  }

  // ─── Active quiz screen ───────────────────────────────────────────────────
  if (questions.length > 0) {
    const question = questions[currentQuestion];
    return (
      <SafeAreaView style={[GlobalStyle.bgColor]}>
        <View style={{ flex: 1 }}>
          <Header title="Quiz" subtitle="SmartLearn AI" onPress={() => navigation.navigate(Home)} />
          <ScrollView contentContainerStyle={{ padding: horizontelScaling(16) }}>

            {/* Progress */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Text style={{ color: '#666', fontSize: fontScaling(13), fontFamily: getFontFamily('SourGummy', '400') }}>
                Question {currentQuestion + 1} / {questions.length}
              </Text>
              <Text style={{ color: '#10A37F', fontSize: fontScaling(13), fontFamily: getFontFamily('SourGummy', '600') }}>
                Score: {score}
              </Text>
            </View>

            {/* Progress bar */}
            <View style={{ height: 4, backgroundColor: '#2C2C2E', borderRadius: 10, marginBottom: 20, overflow: 'hidden' }}>
              <View style={{
                height: '100%',
                width: `${((currentQuestion + 1) / questions.length) * 100}%`,
                backgroundColor: '#10A37F', borderRadius: 10,
              }} />
            </View>

            {/* Question card */}
            <AnimatedCard>
              <View style={{ backgroundColor: '#1C1C1E', borderRadius: 18, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#2C2C2E' }}>
                <Text style={{ color: '#fff', fontSize: fontScaling(16), fontFamily: getFontFamily('SourGummy', '600'), lineHeight: 24 }}>
                  {question.question}
                </Text>
              </View>
            </AnimatedCard>

            {/* Options */}
            {question.options.map((option, index) => {
              const isSelected  = selectedAnswer === option;
              const isCorrect   = option === question.correct;
              const showCorrect = selectedAnswer !== null && isCorrect;
              const showWrong   = selectedAnswer !== null && isSelected && !isCorrect;
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleAnswer(option)}
                  disabled={selectedAnswer !== null}
                  activeOpacity={0.8}
                  style={{
                    flexDirection: 'row', alignItems: 'center',
                    backgroundColor: showCorrect ? 'rgba(16,163,127,0.15)' : showWrong ? 'rgba(255,80,80,0.12)' : '#1C1C1E',
                    borderRadius: 14, padding: 14, marginBottom: 10,
                    borderWidth: 1,
                    borderColor: showCorrect ? 'rgba(16,163,127,0.5)' : showWrong ? 'rgba(255,80,80,0.4)' : '#2C2C2E',
                  }}
                >
                  <View style={{
                    width: 30, height: 30, borderRadius: 15,
                    backgroundColor: showCorrect ? '#10A37F' : showWrong ? '#FF5050' : '#2C2C2E',
                    justifyContent: 'center', alignItems: 'center', marginRight: 12,
                  }}>
                    <Text style={{ color: showCorrect || showWrong ? '#fff' : '#666', fontSize: fontScaling(13), fontFamily: getFontFamily('SourGummy', '700') }}>
                      {String.fromCharCode(65 + index)}
                    </Text>
                  </View>
                  <Text style={{ color: showCorrect ? '#10A37F' : showWrong ? '#FF5050' : '#E0E0E0', fontSize: fontScaling(14), flex: 1, fontFamily: getFontFamily('SourGummy', '400') }}>
                    {option}
                  </Text>
                  {showCorrect && <Text style={{ fontSize: 16 }}>✓</Text>}
                  {showWrong   && <Text style={{ fontSize: 16 }}>✗</Text>}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Input screen (default) ───────────────────────────────────────────────
  return (
    <SafeAreaView style={[GlobalStyle.bgColor]}>
      <View style={{ flex: 1 }}>

        <Header
          title="Quiz from Notes"
          subtitle="SmartLearn AI"
          onPress={() => navigation.navigate(Home)}
        />

        {!isPro && (
          <View style={{ alignItems: 'flex-end', paddingHorizontal: 16, paddingBottom: 4 }}>
            <Text style={{
              color: quizCount >= QUIZ_LIMIT - 1 ? '#F5A623' : '#ccd6e0',
              fontSize: fontScaling(11),
              fontFamily: getFontFamily('SourGummy', '400'),
            }}>
              {Math.max(0, QUIZ_LIMIT - quizCount)} quizzes remaining
            </Text>
          </View>
        )}

        <ScrollView
          style={{ flex: 1, paddingHorizontal: horizontelScaling(16) }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
        >
          {/* How it works */}
          <Animated.View style={[animStyle(inputAnim, 20), {
            backgroundColor: 'rgba(16,163,127,0.07)',
            borderRadius: 14, padding: 14, marginBottom: 16,
            borderWidth: 1, borderColor: 'rgba(16,163,127,0.2)',
            flexDirection: 'row', gap: 10,
          }]}>
            <Text style={{ fontSize: 20 }}>💡</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#10A37F', fontSize: fontScaling(13), fontFamily: getFontFamily('SourGummy', '600'), marginBottom: 3 }}>
                How it works
              </Text>
              <Text style={{ color: '#ccd6e0', fontSize: fontScaling(12), fontFamily: getFontFamily('SourGummy', '400'), lineHeight: 18 }}>
                Paste your notes or textbook content and the AI will generate quiz questions specifically from your material.
              </Text>
            </View>
          </Animated.View>

          {/* Notes input */}
          <Animated.View style={animStyle(inputAnim, 20)}>
            <Text style={{ color: '#ccd6e0', fontSize: fontScaling(11), fontFamily: getFontFamily('SourGummy', '600'), letterSpacing: 0.5, marginBottom: 8 }}>
              YOUR NOTES
            </Text>
            <TextInput
              style={{
                backgroundColor: '#1C1C1E',
                borderRadius: 16, padding: 16,
                color: '#E0E0E0',
                fontSize: fontScaling(14),
                fontFamily: getFontFamily('SourGummy', '400'),
                minHeight: verticelScaling(200),
                borderWidth: 1, borderColor: '#2C2C2E',
                textAlignVertical: 'top',
                lineHeight: 22,
              }}
              multiline
              placeholder="Paste your study notes, textbook content, or any material here..."
              placeholderTextColor="#444"
              value={notes}
              onChangeText={setNotes}
            />
            {notes.length > 0 && (
              <Text style={{
                color: notes.length < 50 ? '#FF5050' : '#555',
                fontSize: fontScaling(11),
                fontFamily: getFontFamily('SourGummy', '400'),
                textAlign: 'right', marginTop: 6,
              }}>
                {notes.length} chars {notes.length < 50 ? '(need more content)' : '✓'}
              </Text>
            )}
          </Animated.View>

          {/* Generate button */}
          <Animated.View style={[animStyle(btnAnim, 20), { marginTop: 16 }]}>
            <TouchableOpacity
              onPress={handleGeneratePress}
              activeOpacity={0.85}
              style={{ backgroundColor: '#10A37F', borderRadius: 16, padding: 16, alignItems: 'center' }}
            >
              <Text style={{ color: '#fff', fontSize: fontScaling(16), fontFamily: getFontFamily('SourGummy', '700') }}>
                Generate Quiz
              </Text>
            </TouchableOpacity>
          </Animated.View>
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
        title="Out of daily limit?"
        text="quiz generation limit"
        btnText="Generate Quiz"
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

export default QuizFromNotes;