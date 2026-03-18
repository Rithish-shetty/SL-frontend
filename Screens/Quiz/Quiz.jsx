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
  StyleSheet,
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
  { name: 'Science',           icon: '⚗️', accent: '#4FC3F7', sub: 'Physics, Chemistry, Biology'   },
  { name: 'Mathematics',       icon: '📐', accent: '#81C784', sub: 'Algebra, Geometry, Calculus'    },
  { name: 'History',           icon: '🏛️', accent: '#FFB74D', sub: 'World events, Civilizations'    },
  { name: 'Geography',         icon: '🌍', accent: '#4DB6AC', sub: 'Countries, Maps, Nature'         },
  { name: 'General Knowledge', icon: '💡', accent: '#F06292', sub: 'Culture, Current affairs'        },
  { name: 'Technology',        icon: '💻', accent: '#9575CD', sub: 'AI, Coding, Gadgets'             },
  { name: 'English Grammar',   icon: '📝', accent: '#FF8A65', sub: 'Writing, Vocabulary, Syntax'     },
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
// TOPIC CARD
// ─────────────────────────────────────────────
const TopicCard = ({ topic, onPress }) => (
  <TouchableOpacity
    activeOpacity={0.7}
    onPress={() => onPress(topic.name)}
    style={topicStyles.card}
  >
    <View style={[topicStyles.iconWrap, { backgroundColor: `${topic.accent}18` }]}>
      <Text style={topicStyles.icon}>{topic.icon}</Text>
    </View>
    <View style={topicStyles.textWrap}>
      <Text style={topicStyles.name}>{topic.name}</Text>
      <Text style={topicStyles.sub}>{topic.sub}</Text>
    </View>
    <Text style={topicStyles.arrow}>›</Text>
  </TouchableOpacity>
);

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
const ChallengeMode = ({ navigation }) => {
  const dispatch = useDispatch();
  const { isPro, quizCount } = useSelector(state => state.subscriptionSlice);

  const [loading, setLoading]                               = useState(false);
  const [questions, setQuestions]                           = useState([]);
  const [currentQuestion, setCurrentQuestion]               = useState(0);
  const [selectedAnswer, setSelectedAnswer]                 = useState(null);
  const [score, setScore]                                   = useState(0);
  const [showResult, setShowResult]                         = useState(false);
  const [topic, setTopic]                                   = useState('');
  const [showAdBanner, setShowAdBanner]                     = useState(false);
  const [pendingTopic, setPendingTopic]                     = useState(null);
  const [adLoaded, setAdLoaded]                             = useState(false);
  const [adShowing, setAdShowing]                           = useState(false);
  const [tokenLimitModalVisible, setTokenLimitModalVisible] = useState(false);
  const [tokenLimitData, setTokenLimitData]                 = useState(null);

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
      if (response.status === 429 && data.error === 'limit_reached') {
        setTokenLimitData(data);
        setTokenLimitModalVisible(true);
        return;
      }
      if (data.questions && data.questions.length > 0) {
        setQuestions(data.questions);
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

  // ─── Loading Screen ───────────────────────────────────────────────────────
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

        {!isPro && (
          <View style={topicStyles.pillWrap}>
            <View style={[
              topicStyles.pill,
              { borderColor: quizCount >= QUIZ_LIMIT - 1 ? '#F5A62340' : '#ffffff15' },
            ]}>
              <View style={[
                topicStyles.pillDot,
                { backgroundColor: quizCount >= QUIZ_LIMIT - 1 ? '#F5A623' : '#4CAF87' },
              ]} />
              <Text style={[
                topicStyles.pillText,
                { color: quizCount >= QUIZ_LIMIT - 1 ? '#F5A623' : '#4a5568' },
              ]}>
                {Math.max(0, QUIZ_LIMIT - quizCount)} quiz{Math.max(0, QUIZ_LIMIT - quizCount) !== 1 ? 'zes' : ''} remaining
              </Text>
            </View>
          </View>
        )}

        <View style={topicStyles.headingWrap}>
          <Text style={topicStyles.headingLabel}>CHOOSE A TOPIC</Text>
          <Text style={topicStyles.headingTitle}>What do you want{'\n'}to be challenged on?</Text>
        </View>

        <ScrollView
          contentContainerStyle={topicStyles.list}
          showsVerticalScrollIndicator={false}
        >
          {topics.map((t, index) => (
            <TopicCard key={index} topic={t} onPress={handleTopicPress} />
          ))}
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

// ─────────────────────────────────────────────
// TOPIC STYLES
// ─────────────────────────────────────────────
const topicStyles = StyleSheet.create({
  pillWrap: {
    paddingHorizontal: horizontelScaling(16),
    paddingBottom: verticelScaling(4),
    alignItems: 'flex-end',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontelScaling(6),
    borderWidth: 1,
    borderRadius: verticelScaling(20),
    paddingHorizontal: horizontelScaling(10),
    paddingVertical: verticelScaling(4),
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pillText: {
    fontSize: fontScaling(11),
    fontFamily: getFontFamily('SourGummy'),
  },
  headingWrap: {
    paddingHorizontal: horizontelScaling(18),
    paddingTop: verticelScaling(10),
    paddingBottom: verticelScaling(14),
  },
  headingLabel: {
    color: '#4a5568',
    fontSize: fontScaling(10),
    letterSpacing: 2.5,
    fontFamily: getFontFamily('SourGummy', '600'),
    marginBottom: verticelScaling(5),
  },
  headingTitle: {
    color: '#e2e8f0',
    fontSize: fontScaling(20),
    fontFamily: getFontFamily('SourGummy', '700'),
    lineHeight: fontScaling(28),
  },
  list: {
    paddingHorizontal: horizontelScaling(14),
    paddingBottom: verticelScaling(20),
    gap: verticelScaling(10),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111111',
    borderRadius: verticelScaling(14),
    borderWidth: 1,
    borderColor: '#1e1e1e',
    paddingVertical: verticelScaling(14),
    paddingHorizontal: horizontelScaling(14),
  },
  iconWrap: {
    width: horizontelScaling(42),
    height: horizontelScaling(42),
    borderRadius: horizontelScaling(12),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: horizontelScaling(14),
  },
  icon: {
    fontSize: fontScaling(20),
  },
  textWrap: {
    flex: 1,
  },
  name: {
    color: '#e2e8f0',
    fontSize: fontScaling(15),
    fontFamily: getFontFamily('SourGummy', '600'),
    marginBottom: verticelScaling(2),
  },
  sub: {
    color: '#4a5568',
    fontSize: fontScaling(12),
    fontFamily: getFontFamily('SourGummy'),
  },
  arrow: {
    color: '#2e2e2e',
    fontSize: fontScaling(22),
    marginLeft: horizontelScaling(8),
  },
});