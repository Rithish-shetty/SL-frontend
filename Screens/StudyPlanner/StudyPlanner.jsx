/* eslint-disable react-native/no-inline-styles */
import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ToastAndroid,
  Animated,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import DatePicker from 'react-native-date-picker';
import notifee, { AndroidImportance, TriggerType } from '@notifee/react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import {
  faPlus,
  faTrash,
  faCalendarAlt,
  faChevronDown,
  faChevronUp,
  faCheckCircle,
  faCircle,
  faClock,
} from '@fortawesome/free-solid-svg-icons';
import { TestIds, RewardedAd, RewardedAdEventType } from 'react-native-google-mobile-ads';
import { addPlan, deletePlan, toggleDayTask } from '../../Redux/Reducers/studyPlanner';
import Header from '../../Component/Header/Header';
import AdBanner from '../../Component/AdBanner/AdBanner';
import { GlobalStyle } from '../../assets/GlobalStyle/GlobalStyle';
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';
import Home from '../Home/Home';


const rewardedAdUnitId = __DEV__
  ? TestIds.REWARDED
  : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyyyyyy';

const rewarded = RewardedAd.createForAdRequest(rewardedAdUnitId, {
  keywords: ['education', 'learning'],
});

// ── helpers ───────────────────────────────────────────────────────────────────

const generateSchedule = (topics, examDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exam = new Date(examDate);
  exam.setHours(0, 0, 0, 0);

  const totalDays = Math.max(
    Math.ceil((exam - today) / (1000 * 60 * 60 * 24)),
    1
  );

  const studyDays = Math.max(totalDays - 1, 1);
  const schedule = [];

  for (let i = 0; i < totalDays; i++) {
    const day = new Date(today);
    day.setDate(today.getDate() + i);

    let tasks = [];

    if (i === totalDays - 1) {
      tasks = ['📖 Revise all topics', '✅ Review flashcards', '🧘 Rest & stay calm'];
    } else if (topics.length === 0) {
      tasks = ['📚 Study your material', '📝 Take notes', '🔁 Review what you learned'];
    } else {
      const topicsPerDay = Math.ceil(topics.length / studyDays);
      const start = i * topicsPerDay;
      const slice = topics.slice(start, start + topicsPerDay);
      tasks = slice.length > 0
        ? [
            ...slice.map(t => `📚 Study: ${t}`),
            '📝 Take notes',
            '🔁 Quick review',
          ]
        : ['📚 Continue studying', '📝 Take notes', '🔁 Quick review'];
    }

    schedule.push({
      date: day.toISOString(),
      tasks,
      completed: new Array(tasks.length).fill(false),
    });
  }

  return schedule;
};

const formatDate = (isoString) => {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

const daysUntil = (isoString) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(isoString);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
};

const isToday = (isoString) => {
  const today = new Date();
  const d = new Date(isoString);
  return (
    today.getFullYear() === d.getFullYear() &&
    today.getMonth() === d.getMonth() &&
    today.getDate() === d.getDate()
  );
};

// ── subcomponents ─────────────────────────────────────────────────────────────

const DayCard = ({ day, dayIndex, planId, dispatch, defaultOpen }) => {
  const [open, setOpen] = useState(defaultOpen);
  const today = isToday(day.date);
  const completedCount = day.completed.filter(Boolean).length;
  const allDone = completedCount === day.tasks.length;

  return (
    <View style={{
      backgroundColor: today ? 'rgba(16,163,127,0.08)' : 'rgba(255,255,255,0.04)',
      borderRadius: 14,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: today ? 'rgba(16,163,127,0.3)' : 'rgba(255,255,255,0.07)',
      overflow: 'hidden',
    }}>
      <TouchableOpacity
        onPress={() => setOpen(v => !v)}
        activeOpacity={0.8}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 14,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          {today && (
            <View style={{
              backgroundColor: '#10A37F',
              borderRadius: 6,
              paddingHorizontal: 7,
              paddingVertical: 2,
            }}>
              <Text style={{
                color: '#fff',
                fontSize: fontScaling(10),
                fontFamily: getFontFamily('SourGummy', '700'),
                letterSpacing: 0.5,
              }}>TODAY</Text>
            </View>
          )}
          <Text style={{
            color: today ? '#10A37F' : '#fff',
            fontSize: fontScaling(14),
            fontFamily: getFontFamily('SourGummy', '600'),
          }}>
            {formatDate(day.date)}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={{
            color: allDone ? '#10A37F' : '#666',
            fontSize: fontScaling(12),
            fontFamily: getFontFamily('SourGummy', '400'),
          }}>
            {completedCount}/{day.tasks.length}
          </Text>
          <FontAwesomeIcon
            icon={open ? faChevronUp : faChevronDown}
            color="#666"
            size={12}
          />
        </View>
      </TouchableOpacity>

      {open && (
        <View style={{ paddingHorizontal: 14, paddingBottom: 14 }}>
          {day.tasks.map((task, ti) => (
            <TouchableOpacity
              key={ti}
              onPress={() => dispatch(toggleDayTask({ planId, dayIndex, taskIndex: ti }))}
              activeOpacity={0.7}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                paddingVertical: 8,
                borderBottomWidth: ti < day.tasks.length - 1 ? 1 : 0,
                borderBottomColor: 'rgba(255,255,255,0.05)',
              }}
            >
              <FontAwesomeIcon
                icon={day.completed[ti] ? faCheckCircle : faCircle}
                color={day.completed[ti] ? '#10A37F' : '#444'}
                size={18}
              />
              <Text style={{
                color: day.completed[ti] ? '#555' : '#C0C0C0',
                fontSize: fontScaling(13),
                fontFamily: getFontFamily('SourGummy', '400'),
                textDecorationLine: day.completed[ti] ? 'line-through' : 'none',
                flex: 1,
              }}>
                {task}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

const PlanCard = ({ plan, dispatch }) => {
  const [expanded, setExpanded] = useState(false);
  const days = daysUntil(plan.examDate);
  const totalTasks = plan.schedule.reduce((acc, d) => acc + d.tasks.length, 0);
  const completedTasks = plan.schedule.reduce(
    (acc, d) => acc + d.completed.filter(Boolean).length, 0
  );
  const progress = totalTasks > 0 ? completedTasks / totalTasks : 0;

  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 350, useNativeDriver: true }).start();
  }, [anim]);

  const handleDelete = () => {
    Alert.alert(
      'Delete Plan',
      `Remove "${plan.subject}" study plan?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => dispatch(deletePlan(plan.id)) },
      ]
    );
  };

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0,1], outputRange: [20,0] }) }] }}>
      <View style={{
        backgroundColor: GlobalStyle.bgColor,
        borderRadius: 18,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#2C2C2E',
        overflow: 'hidden',
      }}>
        {/* Plan header */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setExpanded(v => !v)}
          style={{ padding: 16 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{
                color: '#FFFFFF',
                fontSize: fontScaling(17),
                fontFamily: getFontFamily('SourGummy', '700'),
                marginBottom: 4,
              }}>
                {plan.subject}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <FontAwesomeIcon icon={faCalendarAlt} color="#666" size={11} />
                <Text style={{
                  color: '#666',
                  fontSize: fontScaling(12),
                  fontFamily: getFontFamily('SourGummy', '400'),
                }}>
                  Exam: {formatDate(plan.examDate)}
                </Text>
              </View>
            </View>

            <View style={{ alignItems: 'flex-end', gap: 6 }}>
              <View style={{
                backgroundColor: days <= 3 ? 'rgba(255,80,80,0.15)' : days <= 7 ? 'rgba(255,165,0,0.12)' : 'rgba(16,163,127,0.12)',
                borderRadius: 20,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderWidth: 1,
                borderColor: days <= 3 ? 'rgba(255,80,80,0.3)' : days <= 7 ? 'rgba(255,165,0,0.25)' : 'rgba(16,163,127,0.25)',
              }}>
                <Text style={{
                  color: days <= 3 ? '#FF5050' : days <= 7 ? '#FFA500' : '#10A37F',
                  fontSize: fontScaling(11),
                  fontFamily: getFontFamily('SourGummy', '700'),
                }}>
                  {days <= 0 ? 'Exam day!' : `${days}d left`}
                </Text>
              </View>
              <TouchableOpacity onPress={handleDelete} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <FontAwesomeIcon icon={faTrash} color="#444" size={14} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Progress bar */}
          <View style={{ marginTop: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
              <Text style={{ color: '#555', fontSize: fontScaling(11), fontFamily: getFontFamily('SourGummy', '400') }}>
                Progress
              </Text>
              <Text style={{ color: '#10A37F', fontSize: fontScaling(11), fontFamily: getFontFamily('SourGummy', '600') }}>
                {completedTasks}/{totalTasks} tasks
              </Text>
            </View>
            <View style={{ height: 5, backgroundColor: '#2C2C2E', borderRadius: 10, overflow: 'hidden' }}>
              <View style={{
                height: '100%',
                width: `${Math.round(progress * 100)}%`,
                backgroundColor: '#10A37F',
                borderRadius: 10,
              }} />
            </View>
          </View>
        </TouchableOpacity>

        {/* Schedule days */}
        {expanded && (
          <View style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
            <View style={{ height: 1, backgroundColor: '#2C2C2E', marginBottom: 12 }} />
            {plan.schedule.map((day, di) => (
              <DayCard
                key={di}
                day={day}
                dayIndex={di}
                planId={plan.id}
                dispatch={dispatch}
                defaultOpen={isToday(day.date)}
              />
            ))}
          </View>
        )}
      </View>
    </Animated.View>
  );
};

// ── main screen ───────────────────────────────────────────────────────────────

const StudyPlanner = ({ navigation }) => {
  const dispatch = useDispatch();
  const plans    = useSelector(state => state.studyPlannerSlice?.plans ?? []);
  const { isPro } = useSelector(state => state.subscriptionSlice);

  const [showForm,        setShowForm]        = useState(false);
  const [subject,         setSubject]         = useState('');
  const [topicInput,      setTopicInput]      = useState('');
  const [topics,          setTopics]          = useState([]);
  const [examDate,        setExamDate]        = useState(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
  const [datePickerOpen,  setDatePickerOpen]  = useState(false);

  // ── Rewarded ad state (free users only) ──────────────────────────────────
  const [adLoaded,     setAdLoaded]     = useState(false);
  const [adShowing,    setAdShowing]    = useState(false);
  const [showAdBanner, setShowAdBanner] = useState(false);
  const pendingPlanRef                  = useRef(null);

  const formAnim   = useRef(new Animated.Value(0)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, []);

  useEffect(() => {
    Animated.timing(formAnim, {
      toValue: showForm ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [showForm]);

  // ── Rewarded ad setup — only for !isPro ──────────────────────────────────
  useEffect(() => {
    if (isPro) return;

    const unsubscribeLoaded = rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
      setAdLoaded(true);
      if (adShowing) { rewarded.show(); setAdShowing(false); }
    });

    const unsubscribeEarned = rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      if (pendingPlanRef.current) {
        commitPlan(pendingPlanRef.current);
        pendingPlanRef.current = null;
      }
      setAdLoaded(false);
      rewarded.load();
    });

    rewarded.load();
    return () => { unsubscribeLoaded(); unsubscribeEarned(); };
  }, [adShowing, isPro]);

  // ── Actually saves the plan (called after ad reward or directly for pro) ─
  const commitPlan = async (plan) => {
    dispatch(addPlan(plan));
    await scheduleReminder(plan);
    ToastAndroid.show(`📅 Study plan created! ${plan.schedule.length} days scheduled.`, ToastAndroid.SHORT);
    setSubject('');
    setTopics([]);
    setTopicInput('');
    setExamDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
    setShowForm(false);
  };

  const addTopic = () => {
    const t = topicInput.trim();
    if (t && !topics.includes(t)) {
      setTopics(prev => [...prev, t]);
      setTopicInput('');
    }
  };

  const removeTopic = (index) => {
    setTopics(prev => prev.filter((_, i) => i !== index));
  };

  const scheduleReminder = async (plan) => {
    try {
      await notifee.requestPermission();
      const channelId = await notifee.createChannel({
        id: 'study_planner',
        name: 'Study Planner',
        importance: AndroidImportance.HIGH,
        sound: 'default',
        vibration: true,
      });

      for (const day of plan.schedule) {
        const d = new Date(day.date);
        d.setHours(9, 0, 0, 0);
        if (d.getTime() > Date.now()) {
          await notifee.createTriggerNotification(
            {
              title: `📚 Study time: ${plan.subject}`,
              body: `Today's tasks: ${day.tasks[0]}${day.tasks.length > 1 ? ` +${day.tasks.length - 1} more` : ''}`,
              android: { channelId, importance: AndroidImportance.HIGH, pressAction: { id: 'default' } },
            },
            { type: TriggerType.TIMESTAMP, timestamp: d.getTime(), alarmManager: true }
          );
        }
      }
    } catch (e) {
      console.log('Reminder error:', e);
    }
  };

  // ── Validate + either save directly (pro) or show ad gate (free) ─────────
  const handleCreate = async () => {
    if (!subject.trim()) {
      ToastAndroid.show('Please enter a subject name', ToastAndroid.SHORT);
      return;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (examDate <= today) {
      ToastAndroid.show('Exam date must be in the future', ToastAndroid.SHORT);
      return;
    }

    const schedule = generateSchedule(topics, examDate.toISOString());
    const plan = {
      id: Date.now().toString(),
      subject: subject.trim(),
      examDate: examDate.toISOString(),
      topics,
      schedule,
    };

    if (!isPro) {
      // Free users must watch a rewarded ad first
      pendingPlanRef.current = plan;
      setShowAdBanner(true);
      return;
    }

    // Pro users — create plan directly, no ad
    await commitPlan(plan);
  };

  // ── Watch ad handler (free users only) ───────────────────────────────────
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
    <SafeAreaView style={[GlobalStyle.bgColor]}>
      <View style={{ flex: 1 }}>

        <Header
          title="Study Planner"
          subtitle="SmartLearn AI"
          onPress={() => navigation.navigate(Home)}
        />

        <ScrollView
          style={{ flex: 1, paddingHorizontal: horizontelScaling(18) }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
        >

          {/* Stats row */}
          {plans.length > 0 && (
            <Animated.View style={{ opacity: headerAnim, flexDirection: 'row', gap: 10, marginBottom: 20, marginTop: 8 }}>
              <View style={{
                flex: 1, backgroundColor: '#1C1C1E', borderRadius: 14, padding: 14,
                borderWidth: 1, borderColor: '#2C2C2E', alignItems: 'center',
              }}>
                <Text style={{ color: '#10A37F', fontSize: fontScaling(22), fontFamily: getFontFamily('SourGummy', '700') }}>
                  {plans.length}
                </Text>
                <Text style={{ color: '#666', fontSize: fontScaling(11), fontFamily: getFontFamily('SourGummy', '400'), marginTop: 2 }}>
                  Active Plans
                </Text>
              </View>
              <View style={{
                flex: 1, backgroundColor: '#1C1C1E', borderRadius: 14, padding: 14,
                borderWidth: 1, borderColor: '#2C2C2E', alignItems: 'center',
              }}>
                <Text style={{ color: '#10A37F', fontSize: fontScaling(22), fontFamily: getFontFamily('SourGummy', '700') }}>
                  {plans.reduce((acc, p) => acc + p.schedule.reduce((a, d) => a + d.completed.filter(Boolean).length, 0), 0)}
                </Text>
                <Text style={{ color: '#666', fontSize: fontScaling(11), fontFamily: getFontFamily('SourGummy', '400'), marginTop: 2 }}>
                  Tasks Done
                </Text>
              </View>
              <View style={{
                flex: 1, backgroundColor: '#1C1C1E', borderRadius: 14, padding: 14,
                borderWidth: 1, borderColor: '#2C2C2E', alignItems: 'center',
              }}>
                <FontAwesomeIcon icon={faClock} color="#10A37F" size={20} />
                <Text style={{ color: '#666', fontSize: fontScaling(11), fontFamily: getFontFamily('SourGummy', '400'), marginTop: 4 }}>
                  {plans.length > 0
                    ? `${Math.min(...plans.map(p => Math.max(daysUntil(p.examDate), 0)))}d nearest`
                    : 'No exams'}
                </Text>
              </View>
            </Animated.View>
          )}

          {/* Create new plan form */}
          {showForm && (
            <Animated.View style={{
              opacity: formAnim,
              transform: [{ translateY: formAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
              backgroundColor: '#1C1C1E',
              borderRadius: 18,
              padding: 18,
              marginBottom: 20,
              borderWidth: 1,
              borderColor: '#2C2C2E',
            }}>
              <Text style={{
                color: '#FFFFFF', fontSize: fontScaling(16),
                fontFamily: getFontFamily('SourGummy', '700'), marginBottom: 16,
              }}>
                New Study Plan
              </Text>

              {/* Subject */}
              <Text style={labelStyle}>Subject / Exam Name</Text>
              <TextInput
                value={subject}
                onChangeText={setSubject}
                placeholder="e.g. Mathematics Final"
                placeholderTextColor="#444"
                style={inputStyle}
              />

              {/* Exam date */}
              <Text style={labelStyle}>Exam Date</Text>
              <TouchableOpacity onPress={() => setDatePickerOpen(true)} style={datePickerBtn}>
                <FontAwesomeIcon icon={faCalendarAlt} color="#10A37F" size={14} />
                <Text style={{ color: '#E0E0E0', fontSize: fontScaling(14), fontFamily: getFontFamily('SourGummy', '500'), marginLeft: 8 }}>
                  {examDate.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                </Text>
              </TouchableOpacity>

              <DatePicker
                modal
                open={datePickerOpen}
                date={examDate}
                mode="date"
                minimumDate={new Date(Date.now() + 24 * 60 * 60 * 1000)}
                onConfirm={(d) => { setDatePickerOpen(false); setExamDate(d); }}
                onCancel={() => setDatePickerOpen(false)}
              />

              {/* Topics */}
              <Text style={labelStyle}>Topics to Cover <Text style={{ color: '#555' }}>(optional)</Text></Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
                <TextInput
                  value={topicInput}
                  onChangeText={setTopicInput}
                  placeholder="e.g. Algebra, Calculus..."
                  placeholderTextColor="#444"
                  style={[inputStyle, { flex: 1, marginBottom: 0 }]}
                  onSubmitEditing={addTopic}
                  returnKeyType="done"
                />
                <TouchableOpacity onPress={addTopic} style={{
                  backgroundColor: '#10A37F', borderRadius: 12,
                  width: 44, justifyContent: 'center', alignItems: 'center',
                }}>
                  <FontAwesomeIcon icon={faPlus} color="#fff" size={16} />
                </TouchableOpacity>
              </View>

              {/* Topic chips */}
              {topics.length > 0 && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                  {topics.map((t, i) => (
                    <TouchableOpacity
                      key={i}
                      onPress={() => removeTopic(i)}
                      style={{
                        backgroundColor: 'rgba(16,163,127,0.12)',
                        borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5,
                        borderWidth: 1, borderColor: 'rgba(16,163,127,0.25)',
                        flexDirection: 'row', alignItems: 'center', gap: 6,
                      }}
                    >
                      <Text style={{ color: '#10A37F', fontSize: fontScaling(12), fontFamily: getFontFamily('SourGummy', '500') }}>
                        {t}
                      </Text>
                      <Text style={{ color: '#10A37F', fontSize: fontScaling(14) }}>×</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Days preview */}
              <View style={{
                backgroundColor: 'rgba(16,163,127,0.07)', borderRadius: 10,
                padding: 10, marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 8,
              }}>
                <FontAwesomeIcon icon={faCalendarAlt} color="#10A37F" size={13} />
                <Text style={{ color: '#10A37F', fontSize: fontScaling(12), fontFamily: getFontFamily('SourGummy', '500') }}>
                  {Math.max(Math.ceil((examDate - new Date()) / (1000 * 60 * 60 * 24)), 1)} day study plan will be generated
                </Text>
              </View>

              {/* Buttons */}
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity
                  onPress={() => setShowForm(false)}
                  style={{ flex: 1, backgroundColor: '#2C2C2E', borderRadius: 12, padding: 14, alignItems: 'center' }}
                >
                  <Text style={{ color: '#888', fontSize: fontScaling(14), fontFamily: getFontFamily('SourGummy', '600') }}>
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleCreate}
                  style={{ flex: 2, backgroundColor: '#10A37F', borderRadius: 12, padding: 14, alignItems: 'center' }}
                >
                  <Text style={{ color: '#fff', fontSize: fontScaling(14), fontFamily: getFontFamily('SourGummy', '700') }}>
                    Create Plan 🚀
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}

          {/* Plans list */}
          {plans.length === 0 && !showForm ? (
            <View style={{ alignItems: 'center', marginTop: verticelScaling(60) }}>
              <Text style={{ fontSize: 48, marginBottom: 16 }}>📅</Text>
              <Text style={{
                color: '#FFFFFF', fontSize: fontScaling(18),
                fontFamily: getFontFamily('SourGummy', '700'), marginBottom: 8,
              }}>
                No study plans yet
              </Text>
              <Text style={{
                color: '#666', fontSize: fontScaling(13),
                fontFamily: getFontFamily('SourGummy', '400'), textAlign: 'center',
                lineHeight: 20,
              }}>
                Create a plan, add your topics and{'\n'}let SmartLearn build your schedule
              </Text>
            </View>
          ) : (
            plans.map(plan => (
              <PlanCard key={plan.id} plan={plan} dispatch={dispatch} />
            ))
          )}

        </ScrollView>

        {/* FAB */}
        {!showForm && (
          <TouchableOpacity
            onPress={() => setShowForm(true)}
            activeOpacity={0.85}
            style={{
              position: 'absolute',
              bottom: verticelScaling(80),
              right: horizontelScaling(20),
              backgroundColor: '#10A37F',
              borderRadius: 28,
              width: 56,
              height: 56,
              justifyContent: 'center',
              alignItems: 'center',
              elevation: 8,
              shadowColor: '#10A37F',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 8,
            }}
          >
            <FontAwesomeIcon icon={faPlus} color="#fff" size={22} />
          </TouchableOpacity>
        )}



      </View>

      {/* Ad gate modal — free users only */}
      {!isPro && (
        <AdBanner
          title={'Watch an ad to create a plan'}
          text={'study plan creation'}
          btnText={'Create Plan'}
          visible={showAdBanner}
          onClose={() => { setShowAdBanner(false); pendingPlanRef.current = null; }}
          onWatchAd={handleWatchAd}
          onGoAdFree={() => { setShowAdBanner(false); navigation.navigate('Payment'); }}
        />
      )}

    </SafeAreaView>
  );
};

// ── shared mini-styles ────────────────────────────────────────────────────────

const labelStyle = {
  color: '#888',
  fontSize: fontScaling(12),
  fontFamily: getFontFamily('SourGummy', '600'),
  letterSpacing: 0.5,
  marginBottom: 8,
};

const inputStyle = {
  backgroundColor: '#2C2C2E',
  borderRadius: 12,
  padding: 13,
  color: '#E0E0E0',
  fontSize: fontScaling(14),
  fontFamily: getFontFamily('SourGummy', '400'),
  marginBottom: 16,
  borderWidth: 1,
  borderColor: '#383838',
};

const datePickerBtn = {
  backgroundColor: '#2C2C2E',
  borderRadius: 12,
  padding: 13,
  marginBottom: 16,
  flexDirection: 'row',
  alignItems: 'center',
  borderWidth: 1,
  borderColor: '#383838',
};

export default StudyPlanner;