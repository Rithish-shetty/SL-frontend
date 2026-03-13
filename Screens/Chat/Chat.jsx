/* eslint-disable react-native/no-inline-styles */
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  ToastAndroid,
  Animated,
  TouchableOpacity,
  Modal,
  TextInput,
} from 'react-native';
import { styles } from './style';
import Input from '../../Component/Input/Input';
import Header from '../../Component/Header/Header';
import LinearGradient from 'react-native-linear-gradient';
import { useDispatch, useSelector } from 'react-redux';
import Sound from 'react-native-sound';
import { incrementChatCount, resetChatCount } from '../../Redux/Reducers/subscriptionSlice';
import { RewardedAd, RewardedAdEventType, TestIds } from 'react-native-google-mobile-ads';
import AdBanner from '../../Component/AdBanner/AdBanner';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyle } from '../../assets/GlobalStyle/GlobalStyle';
import Markdown from 'react-native-markdown-display';
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';
import { API_URL } from '../../assets/API_URL/API_URL';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faThumbsDown, faWarning } from '@fortawesome/free-solid-svg-icons';

Sound.setCategory('Playback');

const whoosh = new Sound('notification.mp3', Sound.MAIN_BUNDLE, (error) => {
  if (error) console.log('Failed to load the sound', error);
});

const rewardedAdUnitId = __DEV__ ? TestIds.REWARDED : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyyyyyy';
const rewarded = RewardedAd.createForAdRequest(rewardedAdUnitId, {
  keywords: ['education', 'learning'],
});

// ─────────────────────────────────────────────
// ANIMATED BUBBLE
// ─────────────────────────────────────────────
const AnimatedBubble = ({ children }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  }, [anim]);
  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
    }}>
      {children}
    </Animated.View>
  );
};

// ─────────────────────────────────────────────
// REPORT MODAL
// ─────────────────────────────────────────────
const ReportModal = ({ visible, onClose, onSubmit }) => {
  const [reason, setReason] = useState('');
  const reasons = ['Incorrect information', 'Harmful content', 'Inappropriate response', 'Other'];
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: horizontelScaling(24) }}>
        <View style={{ backgroundColor: '#1a1a2e', borderRadius: verticelScaling(16), padding: verticelScaling(20), width: '100%', borderWidth: 1, borderColor: '#2c2c4a' }}>
          <Text style={{ color: '#fff', fontSize: fontScaling(16), fontFamily: getFontFamily('SourGummy', '700'), marginBottom: verticelScaling(4) }}>
            Report AI Response
          </Text>
          <Text style={{ color: '#8A8AA0', fontSize: fontScaling(12), marginBottom: verticelScaling(16) }}>
            Help us improve by reporting issues.
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: verticelScaling(8), marginBottom: verticelScaling(14) }}>
            {reasons.map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => setReason(r)}
                style={{
                  paddingHorizontal: horizontelScaling(10),
                  paddingVertical: verticelScaling(6),
                  borderRadius: verticelScaling(20),
                  borderWidth: 1,
                  borderColor: reason === r ? '#00D4FF' : '#3a3a5c',
                  backgroundColor: reason === r ? 'rgba(0,212,255,0.12)' : 'transparent',
                }}
              >
                <Text style={{ color: reason === r ? '#00D4FF' : '#8A8AA0', fontSize: fontScaling(11), fontFamily: getFontFamily('SourGummy') }}>
                  {r}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            placeholder="Additional details (optional)"
            placeholderTextColor="#5a5a7a"
            value={reason && !reasons.includes(reason) ? reason : ''}
            onChangeText={(t) => setReason(t)}
            multiline
            numberOfLines={3}
            style={{
              backgroundColor: '#0f0f1e',
              borderRadius: verticelScaling(10),
              padding: verticelScaling(12),
              color: '#fff',
              fontSize: fontScaling(13),
              borderWidth: 1,
              borderColor: '#2c2c4a',
              textAlignVertical: 'top',
              marginBottom: verticelScaling(16),
            }}
          />
          <View style={{ flexDirection: 'row', gap: verticelScaling(10) }}>
            <TouchableOpacity
              onPress={onClose}
              style={{ flex: 1, paddingVertical: verticelScaling(12), borderRadius: verticelScaling(10), borderWidth: 1, borderColor: '#3a3a5c', alignItems: 'center' }}
            >
              <Text style={{ color: '#8A8AA0', fontSize: fontScaling(16), fontFamily: getFontFamily('SourGummy', '500') }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                if (!reason.trim()) { ToastAndroid.show('Please select or enter a reason', 1000); return; }
                onSubmit(reason);
                setReason('');
              }}
              style={{ flex: 1, paddingVertical: verticelScaling(12), borderRadius: verticelScaling(10), backgroundColor: '#e74c3c', alignItems: 'center' }}
            >
              <Text style={{ color: '#fff', fontSize: fontScaling(16), fontFamily: getFontFamily('SourGummy', '500') }}>Submit Report</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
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
// MAIN CHAT SCREEN
// ─────────────────────────────────────────────
export default function ChatScreen({ route, navigation }) {
  const { isPro, chatCount } = useSelector(state => state.subscriptionSlice);
  const dispatch = useDispatch();

  const chatHistoryRef = useRef();
  const { persona, teacherType } = route.params;

  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAdBanner, setShowAdBanner] = useState(false);
  const [adLoaded, setAdLoaded] = useState(false);
  const [adShowing, setAdShowing] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);

  // 🔧 FIX: ref to avoid stale closure in ad event listener
  const adShowingRef = useRef(false);

  // Token limit state
  const [tokenLimitModalVisible, setTokenLimitModalVisible] = useState(false);
  const [tokenLimitData, setTokenLimitData] = useState(null);

  useEffect(() => { chatHistoryRef.current = chatHistory; }, [chatHistory]);

  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [reportTargetMessage, setReportTargetMessage] = useState(null);

  const scrollViewRef = useRef();
  const pendingMessageRef = useRef(null);

  const impAnim   = useRef(new Animated.Value(0)).current;
  const inputAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const make = (anim, delay) =>
      Animated.timing(anim, { toValue: 1, duration: 400, delay, useNativeDriver: true });
    Animated.parallel([make(impAnim, 80), make(inputAnim, 180)]).start();
  }, [impAnim, inputAnim]);

  const animStyle = (anim, yOffset = 16) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [yOffset, 0] }) }],
  });

  const superscriptMap = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  };

  const cleanLatex = useCallback((texts) => {
    return texts
      .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
      .replace(/\$(.*?)\$/g, '$1')
      .replace(/\\frac\{(.*?)\}\{(.*?)\}/g, '($1)/($2)')
      .replace(/\\sqrt\{(.*?)\}/g, 'sqrt($1)')
      .replace(/\\\(/g, '').replace(/\\\)/g, '')
      .replace(/\^{(.*?)}/g, '^$1')
      .replace(/\\[a-zA-Z]+/g, '')
      .replace(/\^([0-9]+)/g, (_, exp) =>
        exp.split('').map(d => superscriptMap[d]).join('')
      );
  }, []);

  // ─────────────────────────────────────────────
  // SEND MESSAGE
  // ─────────────────────────────────────────────
  const sendMessage = useCallback(async (messageText) => {
    whoosh.play((success) => { if (!success) console.log('Playback failed'); });

    const recentHistory = chatHistoryRef.current.slice(-6);
    setChatHistory((prev) => [...prev, { role: 'user', content: messageText }]);
    setText('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-plan': isPro ? 'pro_monthly' : 'free',
        },
        body: JSON.stringify({ message: messageText, persona, history: recentHistory }),
      });

      const data = await res.json();

      // BLOCKED at 100% — show modal
      if (res.status === 429 && data.error === 'limit_reached') {
        setTokenLimitData(data);
        setTokenLimitModalVisible(true);
        setChatHistory((prev) => prev.slice(0, -1));
        return;
      }

      if (!res.ok || data.error) {
        setChatHistory((prev) => [...prev, { role: 'bot', content: `⚠️ ${data.error || 'Unknown error occurred'}` }]);
      } else if (data.reply) {
        setChatHistory((prev) => [...prev, { role: 'bot', content: cleanLatex(data.reply) }]);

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
      }

    } catch (err) {
      setChatHistory((prev) => [...prev, { role: 'bot', content: '⚠️ Connection Error. Unable to reach the server.' }]);
      console.error('Fetch Error:', err);
    } finally {
      setLoading(false);
    }
  }, [persona, cleanLatex, isPro]);

  // ─────────────────────────────────────────────
  // AD SETUP — fixed stale closure with adShowingRef
  // ─────────────────────────────────────────────
  useEffect(() => {
    const unsubscribeLoaded = rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
      setAdLoaded(true);
      // 🔧 FIX: use ref instead of stale state
      if (adShowingRef.current) {
        rewarded.show();
        adShowingRef.current = false;
        setAdShowing(false);
      }
    });

    const unsubscribeEarned = rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      dispatch(resetChatCount());
      if (pendingMessageRef.current) {
        sendMessage(pendingMessageRef.current);
        pendingMessageRef.current = null;
      }
      setAdLoaded(false);
      rewarded.load();
    });

    rewarded.load();
    return () => { unsubscribeLoaded(); unsubscribeEarned(); };
  }, [dispatch, sendMessage]); // 🔧 removed adShowing from deps — no longer needed

  const handleWatchAd = () => {
    setShowAdBanner(false);
    pendingMessageRef.current = text;
    if (adLoaded) {
      rewarded.show();
    } else {
      // 🔧 FIX: set both ref and state
      adShowingRef.current = true;
      setAdShowing(true);
      rewarded.load();
      setTimeout(() => {
        if (adShowingRef.current) {
          adShowingRef.current = false;
          setAdShowing(false);
          rewarded.load();
          ToastAndroid.show('Unable to load ad at the moment', 1000);
        }
      }, 10000);
    }
  };

  const handleSend = async () => {
    if (!text.trim()) return;
    if (!isPro && chatCount >= 10) { setShowAdBanner(true); return; }
    if (!isPro) dispatch(incrementChatCount());
    await sendMessage(text);
  };

  const handleReportSubmit = async (reason) => {
    setReportModalVisible(false);
    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'origin': 'http://localhost' },
        body: JSON.stringify({
          service_id:  'service_xhm8e0p',
          template_id: 'template_76gn5ul',
          user_id:     'GxXabHQ58lllrn40E',
          accessToken: '7H_hiAV_gQLx6oeyyjh05',
          template_params: {
            persona,
            teacher_type:     teacherType,
            reported_message: reportTargetMessage,
            reason,
            timestamp:        new Date().toISOString(),
          },
        }),
      });
      if (response.ok) {
        ToastAndroid.show('Report submitted. Thank you!', 1500);
      } else {
        ToastAndroid.show('Failed to submit report. Try again.', 1500);
      }
    } catch (err) {
      console.error('EmailJS error:', err);
      ToastAndroid.show('Failed to submit report. Try again.', 1500);
    }
  };

  // Ad Spinner
  if (adShowing) {
    return (
      <LinearGradient
        colors={['#0f2027', '#203a43', '#2c5364']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
      >
        <ActivityIndicator size="large" color="#00D4FF" />
        <Text style={{ color: '#fff', marginTop: 12, fontSize: 14 }}>Loading Ad...</Text>
      </LinearGradient>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: GlobalStyle.bgColor?.backgroundColor || '#0f0f1e' }}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.container}>

          <Header
            title={`${teacherType}`}
            subtitle="SmartLearn AI"
            onPress={() => navigation.goBack()}
          />

          <Animated.View style={[styles.imp, animStyle(impAnim, 10)]}>
            <Text style={styles.impText}>
              Leaving this screen erases the current chat.
            </Text>
          </Animated.View>

          {/* Chat count indicator for free users */}
          {!isPro && (
            <View style={{ alignItems: 'flex-end', paddingHorizontal: 16, paddingBottom: 4 }}>
              <Text style={{ color: chatCount >= 8 ? '#F5A623' : '#8A8AA0', fontSize: 11 }}>
                {Math.max(0, 10 - chatCount)} chats remaining
              </Text>
            </View>
          )}

          <ScrollView
            style={styles.chatArea}
            ref={scrollViewRef}
            onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          >
            {chatHistory.map((item, index) => (
              <AnimatedBubble key={index}>
                <View style={{ alignItems: item.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.botBubble]}>
                    {item.role === 'bot' ? (
                      <Markdown
                        textComponentProps={{ selectable: true }}
                        style={{
                          body:         { color: '#fff', fontSize: fontScaling(16), fontFamily: getFontFamily('SourGummy') },
                          strong:       { color: '#00D4FF' },
                          code_inline:  { backgroundColor: '#1a1a2e', color: '#00D4FF', borderRadius: verticelScaling(4) },
                          code_block:   { backgroundColor: '#1a1a2e', color: '#00D4FF', borderRadius: verticelScaling(8), padding: verticelScaling(10) },
                          bullet_list:  { color: '#fff' },
                          ordered_list: { color: '#fff' },
                          heading1:     { color: '#fff', fontSize: fontScaling(18), fontFamily: getFontFamily('SourGummy', '700') },
                          heading2:     { color: '#fff', fontSize: fontScaling(16), fontFamily: getFontFamily('SourGummy', '700') },
                        }}
                      >
                        {item.content}
                      </Markdown>
                    ) : (
                      <Text selectable={true} selectionColor="#2c5364" style={styles.msgText}>
                        {item.content}
                      </Text>
                    )}
                  </View>

                  {/* Report button — only on bot messages */}
                  {item.role === 'bot' && (
                    <TouchableOpacity
                      onPress={() => { setReportTargetMessage(item.content); setReportModalVisible(true); }}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginTop: verticelScaling(4),
                        marginLeft: horizontelScaling(6),
                        marginBottom: verticelScaling(4),
                        paddingHorizontal: horizontelScaling(8),
                        paddingVertical: verticelScaling(8),
                        borderRadius: verticelScaling(30),
                        backgroundColor: 'rgba(231,76,60,0.08)',
                        borderWidth: 1,
                        borderColor: 'rgba(231,76,60,0.2)',
                        alignSelf: 'flex-start',
                      }}
                    >
                      <FontAwesomeIcon icon={faWarning} color={'red'} />
                    </TouchableOpacity>
                  )}
                </View>

              </AnimatedBubble>
            ))}
            
            {loading && <ActivityIndicator style={{ margin: verticelScaling(10) }} />}
            {(chatHistory.length !== 0 && !loading)  && 
            <View style={{
              alignItems: 'center',
              marginTop: verticelScaling(20),
            }}>
            <Text style={{
              color: '#aca4a4',
              fontFamily: getFontFamily("SourGummy", "200"),
              fontSize: fontScaling(14),
            }}>
              AI can make mistakes.
            </Text>
            </View>
            }
          </ScrollView>

          <Animated.View style={[styles.inputContainer, animStyle(inputAnim, 20), loading && { opacity: 0.6 }]}>
            <Input
              placeholder={loading ? 'Waiting for response...' : 'Type your question...'}
              onChangeText={setText}
              value={text}
              onPress={handleSend}
              editable={!loading}
            />
          </Animated.View>

        </View>
      </SafeAreaView>

      <AdBanner
        title={'Out of daily limits'}
        text={'chat limit'}
        btnText={'Get +5 Free Chats'}
        visible={showAdBanner}
        onClose={() => setShowAdBanner(false)}
        onWatchAd={handleWatchAd}
        onGoAdFree={() => { setShowAdBanner(false); navigation.navigate('Payment'); }}
      />

      <ReportModal
        visible={reportModalVisible}
        onClose={() => setReportModalVisible(false)}
        onSubmit={handleReportSubmit}
        reportedMessage={reportTargetMessage}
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
  );
}