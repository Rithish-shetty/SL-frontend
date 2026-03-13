/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  ToastAndroid,
  Modal,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { LinearGradient } from 'react-native-linear-gradient';
import Header from '../../Component/Header/Header';
import { styles } from './style';
import {
  BannerAd,
  BannerAdSize,
  TestIds,
  RewardedAd,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads';
import { incrementQuizCount, resetQuizIfNeeded } from '../../Redux/Reducers/subscriptionSlice';
import AdBanner from '../../Component/AdBanner/AdBanner';
import Home from '../Home/Home';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyle } from '../../assets/GlobalStyle/GlobalStyle';
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';
import { API_URL } from '../../assets/API_URL/API_URL';

const QUIZ_LIMIT = 2;

const bannerAdUnitId = __DEV__ ? TestIds.ADAPTIVE_BANNER : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyyyyyy';
const rewardedAdUnitId = __DEV__ ? TestIds.REWARDED : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyyyyyy';

const rewarded = RewardedAd.createForAdRequest(rewardedAdUnitId, {
  keywords: ['education', 'learning'],
});

const topics = [
  { name: 'Science' },
  { name: 'Mathematics' },
  { name: 'History' },
  { name: 'Geography' },
  { name: 'General Knowledge' },
  { name: 'Technology' },
  { name: 'English Grammar' },
];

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
          {/* Icon */}
          <Text style={{ fontSize: fontScaling(40), textAlign: 'center', marginBottom: verticelScaling(8) }}>🚫</Text>

          {/* Title */}
          <Text style={{ color: '#fff', fontSize: fontScaling(18), fontFamily: getFontFamily('SourGummy', '700'), textAlign: 'center', marginBottom: verticelScaling(8) }}>
            {data.title || 'Daily Limit Reached'}
          </Text>

          {/* Message */}
          <Text style={{ color: '#8A8AA0', fontSize: fontScaling(13), textAlign: 'center', marginBottom: verticelScaling(6), lineHeight: fontScaling(20) }}>
            {data.message}
          </Text>

          {/* Reset time */}
          <Text style={{ color: '#00D4FF', fontSize: fontScaling(12), textAlign: 'center', marginBottom: verticelScaling(20) }}>
            🔄 Resets at {resets}
          </Text>

          {/* Full red usage bar */}
          <View style={{ backgroundColor: '#0f0f1e', borderRadius: verticelScaling(8), height: verticelScaling(8), marginBottom: verticelScaling(20), overflow: 'hidden' }}>
            <View style={{ width: '100%', height: '100%', backgroundColor: '#e74c3c', borderRadius: verticelScaling(8) }} />
          </View>

          {/* Free users → upgrade | Pro users → come back tomorrow */}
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

          {/* Dismiss */}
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
const ChallengeMode = ({ navigation }) => {
  const dispatch = useDispatch();
  const { isPro, quizCount } = useSelector(state => state.subscriptionSlice);

  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [topic, setTopic] = useState('');
  const [showAdBanner, setShowAdBanner] = useState(false);
  const [pendingTopic, setPendingTopic] = useState(null);
  const [adLoaded, setAdLoaded] = useState(false);
  const [adShowing, setAdShowing] = useState(false);

  // Token limit state
  const [tokenLimitModalVisible, setTokenLimitModalVisible] = useState(false);
  const [tokenLimitData, setTokenLimitData] = useState(null);

  const pendingTopicRef = useRef(null);

  useEffect(() => {
    const unsubscribeLoaded = rewarded.addAdEventListener(
      RewardedAdEventType.LOADED,
      () => {
        setAdLoaded(true);
        if (adShowing) {
          rewarded.show();
          setAdShowing(false);
        }
      },
    );

    const unsubscribeEarned = rewarded.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      () => {
        if (pendingTopicRef.current) {
          dispatch(resetQuizIfNeeded(new Date().toDateString()));
          dispatch(incrementQuizCount());
          generateQuiz(pendingTopicRef.current);
          pendingTopicRef.current = null;
        }
        setAdLoaded(false);
        rewarded.load();
      },
    );

    rewarded.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeEarned();
    };
  }, [adShowing, dispatch]);

  // ─────────────────────────────────────────────
  // GENERATE QUIZ — with token limit handling
  // ─────────────────────────────────────────────
  const generateQuiz = async (selectedTopic) => {
    setLoading(true);
    setTopic(selectedTopic);
    setCurrentQuestion(0);
    setScore(0);
    setShowResult(false);

    try {
      const response = await fetch(`${API_URL}/generate-quiz`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-plan': isPro ? 'pro_monthly' : 'free',
        },
        body: JSON.stringify({ topic: selectedTopic }),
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
        Alert.alert('Error', 'Failed to generate quiz');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to connect to server');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleTopicPress = (topicName) => {
    if (!isPro && quizCount >= QUIZ_LIMIT) {
      setPendingTopic(topicName);
      setShowAdBanner(true);
    } else {
      if (!isPro) {
        dispatch(resetQuizIfNeeded(new Date().toDateString()));
        dispatch(incrementQuizCount());
      }
      generateQuiz(topicName);
    }
  };

  const handleWatchAd = () => {
    setShowAdBanner(false);
    pendingTopicRef.current = pendingTopic;
    setPendingTopic(null);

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

  const resetQuiz = () => {
    if (!isPro && quizCount >= QUIZ_LIMIT) {
      setShowAdBanner(true);
      return;
    }
    if (!isPro) {
      dispatch(resetQuizIfNeeded(new Date().toDateString()));
      dispatch(incrementQuizCount());
    }
    setQuestions([]);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setScore(0);
    setShowResult(false);
    setTopic('');
  };

  const handleAnswer = (answer) => {
    setSelectedAnswer(answer);
    setTimeout(() => {
      const isCorrect = answer === questions[currentQuestion].correct;
      if (isCorrect) setScore(prev => prev + 1);
      if (currentQuestion + 1 < questions.length) {
        setCurrentQuestion(prev => prev + 1);
        setSelectedAnswer(null);
      } else {
        setShowResult(true);
      }
    }, 1000);
  };

  // ─── Loading / Ad Loading Screen ──────────────────────────────────────────
  if (loading || adShowing) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#000000', '#121213']}
          start={{ x: 1, y: 1 }}
          end={{ x: 1, y: 1 }}
          style={{ flex: 1 }}
        >
          <ActivityIndicator size="large" color="#00D4FF" />
          <Text style={styles.loadingText}>
            {adShowing ? 'Loading Ad...' : 'Generating Quiz...'}
          </Text>
        </LinearGradient>
      </View>
    );
  }

  // ─── Result Screen ────────────────────────────────────────────────────────
  if (showResult) {
    const percentage = (score / questions.length) * 100;
    return (
      <SafeAreaView style={[GlobalStyle.bgColor]}>
        <View style={styles.container}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.resultCard}>
              <Text style={styles.resultTitle}>🎉 Challenge Complete!</Text>
              <View style={styles.scoreCircle}>
                <Text style={styles.scoreText}>{score}</Text>
                <Text style={styles.scoreTotal}>/ {questions.length}</Text>
              </View>
              <Text style={styles.percentageText}>{percentage.toFixed(0)}% Correct</Text>
              <TouchableOpacity style={styles.primaryButton} onPress={resetQuiz}>
                <Text style={styles.buttonText}>Try Another Challenge</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.goBack()}>
                <Text style={styles.secondaryButtonText}>Back to Home</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
          <AdBanner
            visible={showAdBanner}
            onClose={() => setShowAdBanner(false)}
            onWatchAd={handleWatchAd}
            onGoAdFree={() => { setShowAdBanner(false); navigation.navigate('Payment'); }}
          />
        </View>
      </SafeAreaView>
    );
  }

  // ─── Quiz Screen ──────────────────────────────────────────────────────────
  if (questions.length > 0) {
    const question = questions[currentQuestion];
    return (
      <SafeAreaView style={[GlobalStyle.bgColor]}>
        <View style={styles.container}>
          <Header title="Quiz" subtitle="SmartLearn AI" onPress={() => navigation.goBack()} />
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressText}>
                Question {currentQuestion + 1} / {questions.length}
              </Text>
              <Text style={styles.scoreHeaderText}>Score: {score}</Text>
            </View>
            <View style={styles.questionCard}>
              <Text style={styles.questionText}>{question.question}</Text>
            </View>
            <View style={styles.optionsContainer}>
              {question.options.map((option, index) => {
                const isSelected = selectedAnswer === option;
                const isCorrect = option === question.correct;
                const showCorrect = selectedAnswer !== null && isCorrect;
                const showWrong = selectedAnswer !== null && isSelected && !isCorrect;
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.optionButton,
                      showCorrect && styles.correctOption,
                      showWrong && styles.wrongOption,
                    ]}
                    onPress={() => handleAnswer(option)}
                    disabled={selectedAnswer !== null}
                  >
                    <View style={styles.optionContent}>
                      <View style={styles.optionLetter}>
                        <Text style={styles.optionLetterText}>{String.fromCharCode(65 + index)}</Text>
                      </View>
                      <Text style={styles.optionText}>{option}</Text>
                    </View>
                    {showCorrect && <Text style={styles.checkMark}>✓</Text>}
                    {showWrong && <Text style={styles.crossMark}>✗</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Topic Selection Screen ───────────────────────────────────────────────
  return (
    <SafeAreaView style={[GlobalStyle.bgColor]}>
      <View style={styles.container}>
        <Header
          title="Quiz"
          subtitle="SmartLearn AI"
          onPress={() => navigation.navigate(Home)}
        />

        {/* Quiz attempts remaining for free users */}
        {!isPro && (
          <View style={{ alignItems: 'flex-end', paddingHorizontal: horizontelScaling(16), paddingBottom: verticelScaling(4) }}>
            <Text style={{ color: quizCount >= QUIZ_LIMIT - 1 ? '#F5A623' : '#8A8AA0', fontSize: fontScaling(11), fontFamily: getFontFamily('SourGummy') }}>
              {Math.max(0, QUIZ_LIMIT - quizCount)} quizzes remaining
            </Text>
          </View>
        )}

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.topicsGrid}>
            {topics.map((t, index) => (
              <TouchableOpacity
                key={index}
                style={styles.topicCard}
                onPress={() => handleTopicPress(t.name)}
              >
                <View style={styles.topicGradient}>
                  <Text style={styles.topicName}>{t.name}</Text>
                </View>
                <View style={[styles.topicBorder, { borderColor: t.color }]} />
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {!isPro && (
          <BannerAd
            unitId={bannerAdUnitId}
            size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
            requestOptions={{ networkExtras: { collapsible: 'bottom' } }}
          />
        )}

        <AdBanner
          title={'Out of daily limits'}
          text={'quiz generation limit'}
          btnText={'Generate Quiz'}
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
      </View>
    </SafeAreaView>
  );
};

export default ChallengeMode;