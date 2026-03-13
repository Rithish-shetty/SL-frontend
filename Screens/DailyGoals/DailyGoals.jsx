/* eslint-disable react-native/no-inline-styles */
import React, { useRef, useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity,
  ScrollView, Animated, Alert, Vibration,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { addGoal, toggleGoal, deleteGoal } from '../../Redux/Reducers/goals';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import Input from '../../Component/Input/Input';
import Header from '../../Component/Header/Header';
import Home from '../Home/Home';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyle } from '../../assets/GlobalStyle/GlobalStyle';
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';
import { Trash2, CheckCircle2, Circle, Target, Flame, Trophy } from 'lucide-react-native';

const adUnitId = __DEV__ ? TestIds.ADAPTIVE_BANNER : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyyyyyy';

// ─── Animated goal card with stagger ─────────────────────────────────────────
const AnimatedGoalItem = ({ children, index }) => {
  const anim  = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.96)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, {
        toValue: 1, duration: 320,
        delay: Math.min(index * 50, 350),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1, tension: 80, friction: 8,
        delay: Math.min(index * 50, 350),
        useNativeDriver: true,
      }),
    ]).start();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [
        { translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) },
        { scale },
      ],
    }}>
      {children}
    </Animated.View>
  );
};

// ─── Progress bar ─────────────────────────────────────────────────────────────
const ProgressBar = ({ total, completed, anim }) => {
  const pct     = total === 0 ? 0 : completed / total;
  const barAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(barAnim, {
      toValue: pct, duration: 600, useNativeDriver: false,
    }).start();
  }, [pct]);

  const barColor = pct === 1 ? '#10A37F' : pct >= 0.5 ? '#F5A623' : '#A78BFA';

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
      marginHorizontal: horizontelScaling(16),
      marginBottom: verticelScaling(12),
      backgroundColor: '#111',
      borderRadius: verticelScaling(14),
      padding: verticelScaling(14),
      borderWidth: 1,
      borderColor: '#1e1e1e',
    }}>

      {/* Top row */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: verticelScaling(10) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: horizontelScaling(8) }}>
          {pct === 1
            ? <Trophy color="#F5A623" size={verticelScaling(18)} strokeWidth={2} />
            : pct >= 0.5
              ? <Flame  color="#F5A623" size={verticelScaling(18)} strokeWidth={2} />
              : <Target color="#A78BFA" size={verticelScaling(18)} strokeWidth={2} />}
          <Text style={{
            color: '#fff', fontSize: fontScaling(13),
            fontFamily: getFontFamily('SourGummy', '700'),
          }}>
            {pct === 1 ? 'All done! You ate fr 🎉' : pct >= 0.5 ? 'On a roll bestie 🔥' : "Let's get it 💪"}
          </Text>
        </View>

        <View style={{
          backgroundColor: `${barColor}18`, borderRadius: verticelScaling(8),
          paddingHorizontal: horizontelScaling(8), paddingVertical: verticelScaling(3),
          borderWidth: 1, borderColor: `${barColor}30`,
        }}>
          <Text style={{
            color: barColor, fontSize: fontScaling(11),
            fontFamily: getFontFamily('SourGummy', '700'),
          }}>
            {completed}/{total}
          </Text>
        </View>
      </View>

      {/* Track */}
      <View style={{
        height: verticelScaling(6), backgroundColor: '#1e1e1e',
        borderRadius: verticelScaling(3), overflow: 'hidden',
      }}>
        <Animated.View style={{
          height: '100%',
          borderRadius: verticelScaling(3),
          backgroundColor: barColor,
          width: barAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
        }} />
      </View>

      {/* Sub-label */}
      <Text style={{
        color: '#444', fontSize: fontScaling(10),
        fontFamily: getFontFamily('SourGummy', '400'),
        marginTop: verticelScaling(6),
      }}>
        {total === 0
          ? 'Add your first task below'
          : total - completed === 0
            ? 'Clean sweep — legend behaviour 🏆'
            : `${total - completed} task${total - completed !== 1 ? 's' : ''} remaining`}
      </Text>
    </Animated.View>
  );
};

// ─── Empty state ──────────────────────────────────────────────────────────────
const EmptyState = ({ anim }) => (
  <Animated.View style={{
    opacity: anim,
    alignItems: 'center',
    paddingVertical: verticelScaling(60),
  }}>
    <View style={{
      width: horizontelScaling(80), height: verticelScaling(80),
      borderRadius: verticelScaling(40),
      backgroundColor: '#161616', borderWidth: 1, borderColor: '#222',
      justifyContent: 'center', alignItems: 'center',
      marginBottom: verticelScaling(16),
    }}>
      <Target color="#2a2a2a" size={verticelScaling(34)} strokeWidth={1.5} />
    </View>
    <Text style={{
      color: '#fff', fontSize: fontScaling(17),
      fontFamily: getFontFamily('SourGummy', '600'),
      marginBottom: verticelScaling(6),
    }}>
      No tasks yet
    </Text>
    <Text style={{
      color: '#444', fontSize: fontScaling(13),
      fontFamily: getFontFamily('SourGummy', '300'),
      textAlign: 'center', paddingHorizontal: horizontelScaling(40),
    }}>
      Add your first daily goal below and start your grind era ✨
    </Text>
  </Animated.View>
);

// ─── Goal card ────────────────────────────────────────────────────────────────
const GoalCard = ({ goal, onToggle, onDelete, index }) => {
  const checkAnim = useRef(new Animated.Value(goal.completed ? 1 : 0)).current;

  const handleToggle = () => {
    Vibration.vibrate(20);
    Animated.spring(checkAnim, {
      toValue: goal.completed ? 0 : 1,
      tension: 120, friction: 6,
      useNativeDriver: true,
    }).start();
    onToggle(goal.id);
  };

  const handleDelete = () => {
    Vibration.vibrate(40);
    Alert.alert(
      'Delete Task',
      'Remove this goal?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(goal.id) },
      ],
    );
  };

  const checkScale = checkAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.3, 1] });

  return (
    <AnimatedGoalItem index={index}>
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#111',
        borderRadius: verticelScaling(14),
        marginBottom: verticelScaling(10),
        marginHorizontal: horizontelScaling(16),
        borderWidth: 1,
        borderColor: goal.completed ? '#10A37F22' : '#1e1e1e',
        borderLeftColor: goal.completed ? '#10A37F' : '#2a2a2a',
        paddingRight: horizontelScaling(14),
        overflow: 'hidden',
      }}>

        {/* Checkbox + text */}
        <TouchableOpacity
          onPress={handleToggle}
          style={{
            flex: 1, flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: verticelScaling(14),
            paddingLeft: horizontelScaling(14),
            gap: horizontelScaling(12),
          }}
          activeOpacity={0.7}
        >
          {/* Animated checkbox */}
          <Animated.View style={{ transform: [{ scale: checkScale }] }}>
            {goal.completed
              ? <CheckCircle2 color="#10A37F" size={verticelScaling(22)} strokeWidth={2} />
              : <Circle       color="#333"    size={verticelScaling(22)} strokeWidth={2} />}
          </Animated.View>

          {/* Text */}
          <View style={{ flex: 1 }}>
            <Text
              numberOfLines={2}
              style={{
                fontSize: fontScaling(15),
                fontFamily: getFontFamily('SourGummy', goal.completed ? '400' : 'normal'),
                color: goal.completed ? '#444' : '#ECECF1',
                textDecorationLine: goal.completed ? 'line-through' : 'none',
                lineHeight: verticelScaling(21),
              }}
            >
              {goal.text}
            </Text>
            {goal.createdAt && (
              <Text style={{
                color: '#333', fontSize: fontScaling(10),
                fontFamily: getFontFamily('SourGummy', '400'),
                marginTop: verticelScaling(2),
              }}>
                {new Date(goal.createdAt).toLocaleDateString('en-US', {
                  month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                })}
              </Text>
            )}
          </View>
        </TouchableOpacity>

        {/* Completed badge */}
        {goal.completed && (
          <View style={{
            backgroundColor: '#10A37F18',
            borderRadius: verticelScaling(8),
            paddingHorizontal: horizontelScaling(7),
            paddingVertical: verticelScaling(3),
            marginRight: horizontelScaling(8),
            borderWidth: 1, borderColor: '#10A37F25',
          }}>
            <Text style={{
              color: '#10A37F', fontSize: fontScaling(9),
              fontFamily: getFontFamily('SourGummy', '700'),
            }}>
              DONE ✓
            </Text>
          </View>
        )}

        {/* Delete */}
        <TouchableOpacity
          onPress={handleDelete}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Trash2 color="#ef444455" size={verticelScaling(17)} strokeWidth={2} />
        </TouchableOpacity>
      </View>
    </AnimatedGoalItem>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// DailyGoals  main screen
// ─────────────────────────────────────────────────────────────────────────────
const DailyGoals = ({ navigation }) => {
  const goals   = useSelector((state) => state.goalSlice.items);
  const {isPro} = useSelector(state => state.subscriptionSlice)

  const dispatch = useDispatch();

  const [newGoal, setNewGoal] = useState('');
  const [filter,  setFilter]  = useState('all'); // 'all' | 'pending' | 'done'

  const listAnim   = useRef(new Animated.Value(0)).current;
  const inputAnim  = useRef(new Animated.Value(0)).current;
  const statsAnim  = useRef(new Animated.Value(0)).current;
  const filterAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const make = (anim, delay) =>
      Animated.timing(anim, { toValue: 1, duration: 400, delay, useNativeDriver: true });
    Animated.parallel([
      make(statsAnim,  60),
      make(filterAnim, 120),
      make(listAnim,   180),
      make(inputAnim,  260),
    ]).start();
  }, []);

  const fadeUp = (anim, y = 20) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }],
  });

  const completed = goals.filter(g => g.completed).length;
  const total     = goals.length;

  const filteredGoals = goals.filter(g => {
    if (filter === 'pending') return !g.completed;
    if (filter === 'done')    return  g.completed;
    return true;
  });

  const addGoals = () => {
    if (newGoal.trim()) {
      dispatch(addGoal(newGoal.trim()));
      setNewGoal('');
      XPAnimationRef.current?.show();
    }
  };

  const FILTERS = [
    { key: 'all',     label: `All  ${total}` },
    { key: 'pending', label: `Pending  ${total - completed}` },
    { key: 'done',    label: `Done  ${completed}` },
  ];

  return (
    <SafeAreaView style={GlobalStyle.bgColor}>
      <View style={{ flex: 1 }}>

        <Header
          title="My Tasks"
          subtitle="SmartLearn AI"
          onPress={() => navigation.navigate(Home)}
        />

        {/* ── Progress bar ── */}
        <ProgressBar total={total} completed={completed} anim={statsAnim} />

        {/* ── Filter tabs ── */}
        <Animated.View style={[fadeUp(filterAnim, 10), {
          flexDirection: 'row',
          gap: horizontelScaling(8),
          paddingHorizontal: horizontelScaling(16),
          marginBottom: verticelScaling(10),
        }]}>
          {FILTERS.map(f => {
            const active = filter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                onPress={() => setFilter(f.key)}
                style={{
                  flex: 1,
                  paddingVertical: verticelScaling(8),
                  borderRadius: verticelScaling(10),
                  alignItems: 'center',
                  backgroundColor: active ? '#10A37F' : '#111',
                  borderWidth: 1,
                  borderColor: active ? '#10A37F' : '#1e1e1e',
                }}
              >
                <Text style={{
                  color: active ? '#fff' : '#555',
                  fontSize: fontScaling(11),
                  fontFamily: getFontFamily('SourGummy', active ? '700' : '400'),
                }}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </Animated.View>

        {/* ── Goals list ── */}
        <Animated.View style={[{ flex: 1 }, fadeUp(listAnim, 20)]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingTop: verticelScaling(4), paddingBottom: verticelScaling(20) }}
          >
            {filteredGoals.length === 0
              ? <EmptyState anim={listAnim} />
              : filteredGoals.map((goal, index) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    index={index}
                    onToggle={(id) => dispatch(toggleGoal(id))}
                    onDelete={(id) => dispatch(deleteGoal(id))}
                  />
                ))}
          </ScrollView>
        </Animated.View>

        {/* ── Input ── */}
        <Animated.View style={[{
          paddingHorizontal: horizontelScaling(16),
          paddingTop: verticelScaling(10),
          paddingBottom: verticelScaling(8),
          borderTopWidth: 1,
          borderTopColor: '#161616',
          backgroundColor: '#0a0a0a',
        }, fadeUp(inputAnim, 20)]}>
          <Input
            placeholder="Add a new goal…"
            value={newGoal}
            onChangeText={setNewGoal}
            onPress={addGoals}
          />
        </Animated.View>

        { !isPro && <BannerAd
          unitId={adUnitId}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          requestOptions={{ networkExtras: { collapsible: 'bottom' } }}
        /> }

      </View>
    </SafeAreaView>
  );
};

export default DailyGoals;