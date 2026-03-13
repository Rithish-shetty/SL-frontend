/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useRef, useState } from "react";
import {
  Text, TextInput, ToastAndroid, View,
  ScrollView, TouchableOpacity, Animated, Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DatePicker from "react-native-date-picker";
import notifee, { AndroidImportance, TriggerType, RepeatFrequency } from '@notifee/react-native';
import styles from './style';
import Header from "../../Component/Header/Header";
import { TestIds, RewardedAd, RewardedAdEventType } from 'react-native-google-mobile-ads';
import { useSelector, useDispatch } from 'react-redux';
import AdBanner from '../../Component/AdBanner/AdBanner';
import Home from "../Home/Home";
import { GlobalStyle } from '../../assets/GlobalStyle/GlobalStyle';
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';

const rewardedAdUnitId = __DEV__ ? TestIds.REWARDED : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyyyyyy';

const rewarded = RewardedAd.createForAdRequest(rewardedAdUnitId, {
  keywords: ['education', 'learning'],
});

// ─── Gen Z morning motivations ───────────────────────────────────────────────
const MORNING_MOTIVATIONS = [
  "gm bestie 🌅 today's the day you actually do that assignment fr",
  "wake up legend 👑 your future self is rooting for you rn",
  "no cap you're built different — go prove it today 🔥",
  "good morning king/queen 💪 ur grind era starts NOW",
  "POV: you're the main character who actually studies 📚✨",
  "ate breakfast? hydrated? now go study, bestie 💙",
  "it's giving 'top of the class' energy today 🎯",
  "gentle reminder that you are THAT student fr fr 🌟",
  "new day, new W incoming 🏆 let's get it",
  "today's vibe: disciplined, focused, absolutely eating 📖🔥",
  "rise and grind, the WiFi isn't gonna study for you 😭📚",
  "slay first, scroll later — hit those books bestie ✨",
  "morning!! your brain is literally a sponge rn, absorb everything 🧠💡",
  "hot take: studying > sleeping in (source: your future GPA) 📈",
  "it's your villain era but make it academic 🖤📖",
];

// ─── Gen Z evening motivations ───────────────────────────────────────────────
const EVENING_MOTIVATIONS = [
  "evening check-in 🌙 did you study today? no? bestie… 😭",
  "the night is young and so is your GPA — go review your notes 📝",
  "grinding at night hits different 🌃 you're built for this",
  "your future self is sending you a sign: open the textbook 📚",
  "no printer, no problem — study now, cry later (jk you got this) 💀",
  "evening glow-up: read one chapter. just ONE. you can do it 🫵",
  "the vibes said: one more revision session before bed 🌙✨",
  "lowkey the most productive version of you shows up at night 🦉📖",
  "study now so you can flex those grades later, periodt 💅",
  "brain rot can wait — notes first, TikTok second 📱❌📚✅",
  "manifesting an A but also actually studying for it 🙏📖",
  "you didn't come this far to only come this far 🏃 keep going",
  "plot twist: you actually review your notes tonight 👀📝",
  "it's giving 'prepared for the exam' energy 🎓 go lock in",
  "wind down but make it academic — one topic before sleep 🌙🧠",
];

// ─── Constants ───────────────────────────────────────────────────────────────
const CHANNEL_REMINDER   = 'reminder_channel';
const CHANNEL_MOTIVATION = 'motivation_channel';
const NOTIF_MORNING_ID   = 'daily_morning_motivation';
const NOTIF_EVENING_ID   = 'daily_evening_motivation';

const getRandom      = (arr) => arr[Math.floor(Math.random() * arr.length)];
const nextTriggerFor = (hour) => {
  const now = new Date();
  const t   = new Date();
  t.setHours(hour, 0, 0, 0);
  if (t.getTime() <= now.getTime()) t.setDate(t.getDate() + 1);
  return t.getTime();
};
const fmtHour = (h) => {
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12    = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${suffix}`;
};

// ─── Ensure notification channels exist ──────────────────────────────────────
const ensureChannels = async () => {
  await notifee.createChannel({
    id: CHANNEL_REMINDER, name: 'Custom Reminders',
    importance: AndroidImportance.HIGH, sound: 'default', vibration: true,
  });
  await notifee.createChannel({
    id: CHANNEL_MOTIVATION, name: 'Daily Motivation',
    importance: AndroidImportance.HIGH, sound: 'default', vibration: true,
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// Section header component
// ─────────────────────────────────────────────────────────────────────────────
const SectionHeader = ({ emoji, title, subtitle, anim }) => (
  <Animated.View style={{
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
    marginBottom: verticelScaling(12),
  }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: horizontelScaling(10), marginBottom: verticelScaling(4) }}>
      <View style={{
        width: horizontelScaling(32), height: verticelScaling(32),
        borderRadius: verticelScaling(10), backgroundColor: '#1a1a1a',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: '#2a2a2a',
      }}>
        <Text style={{ fontSize: fontScaling(15) }}>{emoji}</Text>
      </View>
      <Text style={{
        color: '#fff', fontSize: fontScaling(16),
        fontFamily: getFontFamily('SourGummy', '700'),
      }}>
        {title}
      </Text>
    </View>
    {subtitle ? (
      <Text style={{
        color: '#555', fontSize: fontScaling(12),
        fontFamily: getFontFamily('SourGummy', '400'),
        marginLeft: horizontelScaling(42),
      }}>
        {subtitle}
      </Text>
    ) : null}
  </Animated.View>
);

// ─────────────────────────────────────────────────────────────────────────────
// Motivation toggle card
// ─────────────────────────────────────────────────────────────────────────────
const MotivationCard = ({ emoji, title, subtitle, color, enabled, onToggle, onChangeTime, timeLabel, anim }) => (
  <Animated.View style={{
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
    marginBottom: verticelScaling(10),
  }}>
    <View style={{
      backgroundColor: '#111',
      borderRadius: verticelScaling(16),
      borderWidth: 1,
      borderColor: enabled ? `${color}35` : '#1e1e1e',
      overflow: 'hidden',
    }}>
      {/* Main row */}
      <View style={{
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: horizontelScaling(16),
        paddingVertical: verticelScaling(14),
        gap: horizontelScaling(12),
      }}>
        {/* Icon */}
        <View style={{
          width: horizontelScaling(46), height: verticelScaling(46),
          borderRadius: verticelScaling(13),
          backgroundColor: enabled ? `${color}18` : '#1a1a1a',
          justifyContent: 'center', alignItems: 'center',
          borderWidth: 1, borderColor: enabled ? `${color}30` : '#222',
        }}>
          <Text style={{ fontSize: fontScaling(22) }}>{emoji}</Text>
        </View>

        {/* Labels */}
        <View style={{ flex: 1 }}>
          <Text style={{
            color: enabled ? '#fff' : '#777',
            fontSize: fontScaling(14),
            fontFamily: getFontFamily('SourGummy', '700'),
            marginBottom: verticelScaling(2),
          }}>
            {title}
          </Text>
          <Text style={{
            color: '#555', fontSize: fontScaling(11),
            fontFamily: getFontFamily('SourGummy', '400'),
          }}>
            {subtitle}
          </Text>
        </View>

        {/* Switch */}
        <Switch
          value={enabled}
          onValueChange={onToggle}
          trackColor={{ false: '#222', true: `${color}55` }}
          thumbColor={enabled ? color : '#3a3a3a'}
        />
      </View>

      {/* Time row — only visible when enabled */}
      {enabled && (
        <View style={{
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
          paddingHorizontal: horizontelScaling(16),
          paddingVertical: verticelScaling(10),
          borderTopWidth: 1, borderTopColor: `${color}18`,
          backgroundColor: `${color}08`,
        }}>
          <Text style={{
            color: '#666', fontSize: fontScaling(12),
            fontFamily: getFontFamily('SourGummy', '400'),
          }}>
            Scheduled time
          </Text>
          <TouchableOpacity
            onPress={onChangeTime}
            style={{
              flexDirection: 'row', alignItems: 'center',
              gap: horizontelScaling(6),
              backgroundColor: `${color}18`,
              borderRadius: verticelScaling(8),
              paddingHorizontal: horizontelScaling(12),
              paddingVertical: verticelScaling(5),
              borderWidth: 1, borderColor: `${color}35`,
            }}
          >
            <Text style={{ fontSize: fontScaling(11) }}>🕐</Text>
            <Text style={{
              color: color, fontSize: fontScaling(12),
              fontFamily: getFontFamily('SourGummy', '700'),
            }}>
              {timeLabel}
            </Text>
            <Text style={{ color: color, fontSize: fontScaling(10) }}>✎</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  </Animated.View>
);

// ─────────────────────────────────────────────────────────────────────────────
// Divider
// ─────────────────────────────────────────────────────────────────────────────
const Divider = ({ label, anim }) => (
  <Animated.View style={{
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
    flexDirection: 'row', alignItems: 'center',
    gap: horizontelScaling(10),
    marginVertical: verticelScaling(20),
  }}>
    <View style={{ flex: 1, height: 1, backgroundColor: '#1e1e1e' }} />
    <Text style={{
      color: '#2e2e2e', fontSize: fontScaling(10),
      fontFamily: getFontFamily('SourGummy', '600'),
      letterSpacing: 1.2,
    }}>
      {label}
    </Text>
    <View style={{ flex: 1, height: 1, backgroundColor: '#1e1e1e' }} />
  </Animated.View>
);

// ─────────────────────────────────────────────────────────────────────────────
// Reminder (main screen)
// ─────────────────────────────────────────────────────────────────────────────
const Reminder = ({ navigation }) => {
  const dispatch   = useDispatch();
  const user       = useSelector(state => state.userSlice);
  const { isPro }  = useSelector(state => state.subscriptionSlice);

  const [text,          setText]          = useState('');
  const [open,          setOpen]          = useState(false);
  const [date,          setDate]          = useState(new Date());
  const [myDate,        setMyDate]        = useState('');
  const [morningOn,     setMorningOn]     = useState(true);
  const [eveningOn,     setEveningOn]     = useState(true);
  const [morningHour,   setMorningHour]   = useState(8);
  const [eveningHour,   setEveningHour]   = useState(20);
  const [timePickerFor, setTimePickerFor] = useState(null);
  const [previewMsg]                      = useState(getRandom(MORNING_MOTIVATIONS));

  // ── Rewarded ad state (only used for !isPro) ─────────────────────────────
  const [adLoaded,     setAdLoaded]     = useState(false);
  const [adShowing,    setAdShowing]    = useState(false);
  const [showAdBanner, setShowAdBanner] = useState(false);
  const pendingReminderRef              = useRef(null);

  // ── Entrance anims ───────────────────────────────────────────────────────
  const inputAnim = useRef(new Animated.Value(0)).current;
  const btn1Anim  = useRef(new Animated.Value(0)).current;
  const btn2Anim  = useRef(new Animated.Value(0)).current;
  const divAnim   = useRef(new Animated.Value(0)).current;
  const card1Anim = useRef(new Animated.Value(0)).current;
  const card2Anim = useRef(new Animated.Value(0)).current;
  const prevAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const make = (anim, delay) =>
      Animated.timing(anim, { toValue: 1, duration: 380, delay, useNativeDriver: true });
    Animated.parallel([
      make(inputAnim,  80),
      make(btn1Anim,   160),
      make(btn2Anim,   220),
      make(divAnim,    300),
      make(card1Anim,  360),
      make(card2Anim,  420),
      make(prevAnim,   480),
    ]).start();
  }, []);

  const fadeUp = (anim, y = 20) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }],
  });

  // ── Rewarded ad setup — only load/listen if !isPro ───────────────────────
  useEffect(() => {
    if (isPro) return; // Pro users never see ads

    const unsubscribeLoaded = rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
      setAdLoaded(true);
      if (adShowing) { rewarded.show(); setAdShowing(false); }
    });

    const unsubscribeEarned = rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      if (pendingReminderRef.current) {
        const { reminderText, reminderDate } = pendingReminderRef.current;
        onDisplayNotification(reminderText, reminderDate);
        
        // ✅ Clear fields and show confirmation
        setText('');
        setMyDate('');
        setDate(new Date());
        ToastAndroid.show('Reminder set bestie! 🔔', ToastAndroid.SHORT);
        
        pendingReminderRef.current = null;
      }
      setAdLoaded(false);
      rewarded.load();
    });

    rewarded.load();
    return () => { unsubscribeLoaded(); unsubscribeEarned(); };
  }, [adShowing, isPro]);

  // ── Schedule both motivations on first mount (ON by default) ─────────────
  useEffect(() => {
    const scheduleDefaults = async () => {
      await notifee.requestPermission();
      await ensureChannels();
      await notifee.createTriggerNotification({
        id: NOTIF_MORNING_ID,
        title: '🌅 Good Morning, Bestie!',
        body: getRandom(MORNING_MOTIVATIONS),
        android: { channelId: CHANNEL_MOTIVATION, importance: AndroidImportance.HIGH, pressAction: { id: 'default' }, smallIcon: 'ic_launcher' },
      }, { type: TriggerType.TIMESTAMP, timestamp: nextTriggerFor(8), repeatFrequency: RepeatFrequency.DAILY, alarmManager: true });

      await notifee.createTriggerNotification({
        id: NOTIF_EVENING_ID,
        title: '🌙 Evening Check-in!',
        body: getRandom(EVENING_MOTIVATIONS),
        android: { channelId: CHANNEL_MOTIVATION, importance: AndroidImportance.HIGH, pressAction: { id: 'default' }, smallIcon: 'ic_launcher' },
      }, { type: TriggerType.TIMESTAMP, timestamp: nextTriggerFor(20), repeatFrequency: RepeatFrequency.DAILY, alarmManager: true });
    };
    scheduleDefaults();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Toggle morning ───────────────────────────────────────────────────────
  const toggleMorning = async (val) => {
    setMorningOn(val);
    await notifee.requestPermission();
    await ensureChannels();
    if (!val) {
      await notifee.cancelNotification(NOTIF_MORNING_ID);
      ToastAndroid.show('Morning motivation turned OFF 🌅', ToastAndroid.SHORT);
      return;
    }
    await notifee.createTriggerNotification({
      id: NOTIF_MORNING_ID,
      title: '🌅 Good Morning, Bestie!',
      body: getRandom(MORNING_MOTIVATIONS),
      android: { channelId: CHANNEL_MOTIVATION, importance: AndroidImportance.HIGH, pressAction: { id: 'default' }, smallIcon: 'ic_launcher' },
    }, { type: TriggerType.TIMESTAMP, timestamp: nextTriggerFor(morningHour), repeatFrequency: RepeatFrequency.DAILY, alarmManager: true });
    ToastAndroid.show(`Morning motivation ON at ${fmtHour(morningHour)} 🌅`, ToastAndroid.SHORT);
  };

  // ── Toggle evening ───────────────────────────────────────────────────────
  const toggleEvening = async (val) => {
    setEveningOn(val);
    await notifee.requestPermission();
    await ensureChannels();
    if (!val) {
      await notifee.cancelNotification(NOTIF_EVENING_ID);
      ToastAndroid.show('Evening motivation turned OFF 🌙', ToastAndroid.SHORT);
      return;
    }
    await notifee.createTriggerNotification({
      id: NOTIF_EVENING_ID,
      title: '🌙 Evening Check-in!',
      body: getRandom(EVENING_MOTIVATIONS),
      android: { channelId: CHANNEL_MOTIVATION, importance: AndroidImportance.HIGH, pressAction: { id: 'default' }, smallIcon: 'ic_launcher' },
    }, { type: TriggerType.TIMESTAMP, timestamp: nextTriggerFor(eveningHour), repeatFrequency: RepeatFrequency.DAILY, alarmManager: true });
    ToastAndroid.show(`Evening motivation ON at ${fmtHour(eveningHour)} 🌙`, ToastAndroid.SHORT);
  };

  // ── One-off custom reminder ──────────────────────────────────────────────
  const onDisplayNotification = async (reminderText = text, reminderDate = date) => {
    await notifee.requestPermission();
    await ensureChannels();
    await notifee.createTriggerNotification({
      title: '⏰ SmartLearn Reminder',
      body: reminderText,
      android: { channelId: CHANNEL_REMINDER, importance: AndroidImportance.HIGH, pressAction: { id: 'default' }, smallIcon: 'ic_launcher' },
    }, { type: TriggerType.TIMESTAMP, timestamp: reminderDate.getTime(), alarmManager: true });
  };

  // ── Handle confirm press ─────────────────────────────────────────────────
  const handleConfirmPress = () => {
    const currentTime = new Date();
    if (date.getTime() <= currentTime.getTime() || text.length <= 0) {
      ToastAndroid.show("Pick a future time & enter a message fr 😭", ToastAndroid.SHORT);
      return;
    }

    ToastAndroid.show('Reminder set bestie! 🔔', ToastAndroid.SHORT);
    setMyDate(date.toLocaleString());
    setText('');
    onDisplayNotification();
  };

  // ── Handle watch ad (free users only) ───────────────────────────────────
  const handleWatchAd = () => {
    setShowAdBanner(false);
    if (adLoaded) {
      rewarded.show();
    } else {
      setAdShowing(true);
      rewarded.load();
      setTimeout(() => {
        setAdShowing(prev => {
          if (prev) {
            ToastAndroid.show('Unable to load ad at the moment', ToastAndroid.SHORT);
            return false;
          }
          return prev;
        });
      }, 10000);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, GlobalStyle.bgColor]}>

      <Header
        title="Set Reminder"
        subtitle="SmartLearn AI"
        onPress={() => navigation.navigate(Home)}
      />

      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: verticelScaling(40) }]}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Watermark mid-section ── */}
        <View style={styles.midContainer}>
          <Text style={styles.midPart}>Remind</Text>
          <Text style={styles.midPartForeground}>Custom Reminder</Text>
        </View>

        {/* ── Message input ─────────────────────────────────────────── */}
        <Animated.View style={[styles.inputContainer, fadeUp(inputAnim, 20), {
          borderColor: text.length > 0 ? '#10A37F55' : '#2a2a2a',
        }]}>
          <TextInput
            style={styles.input}
            onChangeText={setText}
            value={text}
            placeholder="Type your reminder message…"
            placeholderTextColor="#555"
            multiline
          />
        </Animated.View>

        {/* ── Choose Time button ────────────────────────────────────── */}
        <Animated.View style={fadeUp(btn1Anim, 20)}>
          <TouchableOpacity
            style={styles.buttonWrapper}
            onPress={() => { setTimePickerFor(null); setOpen(true); }}
          >
            <Text style={styles.btn}>
              {myDate ? `📅  ${myDate}` : '📅  Choose Time'}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Confirm button ────────────────────────────────────────── */}
        <Animated.View style={fadeUp(btn2Anim, 20)}>
          <TouchableOpacity
            style={[styles.buttonWrapper, {
              backgroundColor: (text.length > 0 && myDate) ? '#10A37F' : '#1a1a1a',
              borderWidth: 1,
              borderColor: (text.length > 0 && myDate) ? '#10A37F' : '#2a2a2a',
            }]}
            onPress={handleConfirmPress}
          >
            <Text style={[styles.btn, {
              color: (text.length > 0 && myDate) ? '#fff' : '#555',
            }]}>
              ✅  Confirm Reminder
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Divider ──────────────────────────────────────────────── */}
        <Divider label="DAILY MOTIVATION" anim={divAnim} />

        {/* ── Daily motivation section header ──────────────────────── */}
        <SectionHeader
          emoji="✨"
          title="Daily Study Motivation"
          subtitle="Gen Z-flavored hype delivered to your phone every day 🔥"
          anim={card1Anim}
        />

        {/* ── Morning card ─────────────────────────────────────────── */}
        <MotivationCard
          emoji="🌅"
          title="Morning Motivation"
          subtitle="Daily hype to kick off your study grind"
          color="#F5A623"
          enabled={morningOn}
          onToggle={toggleMorning}
          onChangeTime={() => { setTimePickerFor('morning'); setOpen(true); }}
          timeLabel={fmtHour(morningHour)}
          anim={card1Anim}
        />

        {/* ── Evening card ─────────────────────────────────────────── */}
        <MotivationCard
          emoji="🌙"
          title="Evening Motivation"
          subtitle="Wind-down reminder to review & lock in"
          color="#A78BFA"
          enabled={eveningOn}
          onToggle={toggleEvening}
          onChangeTime={() => { setTimePickerFor('evening'); setOpen(true); }}
          timeLabel={fmtHour(eveningHour)}
          anim={card2Anim}
        />

        {/* ── Preview card ─────────────────────────────────────────── */}
        <Animated.View style={[fadeUp(prevAnim, 20), {
          backgroundColor: '#0d1a16',
          borderRadius: verticelScaling(14),
          padding: verticelScaling(16),
          marginTop: verticelScaling(4),
          borderWidth: 1,
          borderColor: '#10A37F25',
          borderLeftColor: '#10A37F',
        }]}>
          <View style={{
            flexDirection: 'row', alignItems: 'center',
            gap: horizontelScaling(6), marginBottom: verticelScaling(8),
          }}>
            <View style={{
              backgroundColor: '#10A37F22', borderRadius: verticelScaling(6),
              paddingHorizontal: horizontelScaling(8), paddingVertical: verticelScaling(3),
              borderWidth: 1, borderColor: '#10A37F33',
            }}>
              <Text style={{
                color: '#10A37F', fontSize: fontScaling(9),
                fontFamily: getFontFamily('SourGummy', '700'),
                letterSpacing: 0.8,
              }}>
                PREVIEW 👀
              </Text>
            </View>
            <Text style={{
              color: '#444', fontSize: fontScaling(10),
              fontFamily: getFontFamily('SourGummy', '400'),
            }}>
              what you'll receive
            </Text>
          </View>

          <Text style={{
            color: '#ccc', fontSize: fontScaling(13),
            fontFamily: getFontFamily('SourGummy', '400'),
            lineHeight: verticelScaling(20),
          }}>
            {previewMsg}
          </Text>
        </Animated.View>

      </ScrollView>

      {/* ── Unified DatePicker ────────────────────────────────────────── */}
      <DatePicker
        modal
        open={open}
        date={date}
        mode={timePickerFor ? 'time' : 'datetime'}
        onConfirm={(picked) => {
          setOpen(false);
          if (timePickerFor === 'morning') {
            const h = picked.getHours();
            setMorningHour(h);
            if (morningOn) {
              notifee.cancelNotification(NOTIF_MORNING_ID)
                .then(() => toggleMorning(true));
            }
          } else if (timePickerFor === 'evening') {
            const h = picked.getHours();
            setEveningHour(h);
            if (eveningOn) {
              notifee.cancelNotification(NOTIF_EVENING_ID)
                .then(() => toggleEvening(true));
            }
          } else {
            setDate(picked);
            setMyDate(picked.toLocaleString());
          }
          setTimePickerFor(null);
        }}
        onCancel={() => { setOpen(false); setTimePickerFor(null); }}
      />



      {/* ── Ad gate modal — only shown to free users on confirm press ─── */}
      {!isPro && (
        <AdBanner
          title={'Watch an ad to set reminder'}
          text={'reminder feature'}
          btnText={'Set Reminder'}
          visible={showAdBanner}
          onClose={() => { setShowAdBanner(false); pendingReminderRef.current = null; }}
          onWatchAd={handleWatchAd}
          onGoAdFree={() => { setShowAdBanner(false); navigation.navigate('Payment'); }}
        />
      )}

    </SafeAreaView>
  );
};

export default Reminder;