/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import Header from '../../Component/Header/Header';
import { GlobalStyle } from '../../assets/GlobalStyle/GlobalStyle';
import { fontScaling, horizontelScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { getFontFamily } from '../../assets/fonts/helper';
import Home from '../Home/Home';

const adUnitId = __DEV__ ? TestIds.ADAPTIVE_BANNER : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyyyyyy';

// animated number counter 
const useCountUp = (target, duration = 1000) => {
  const anim = useRef(new Animated.Value(0)).current;
  const [display, setDisplay] = React.useState(0);

  useEffect(() => {
    anim.addListener(({ value }) => setDisplay(Math.floor(value)));
    Animated.timing(anim, {
      toValue: target,
      duration,
      useNativeDriver: false,
    }).start();
    return () => anim.removeAllListeners();
  }, [target,anim,duration]);

  return display;
};

// stat card 
const StatCard = ({ emoji, label, value, color, delay, wide }) => {
  const anim  = useRef(new Animated.Value(0)).current;
  const count = useCountUp(value, 1000);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 450,
      delay,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
      width: wide ? '100%' : '48%',
    }}>
      <View style={{
        backgroundColor: '#1C1C1E',
        borderRadius: verticelScaling(18),
        padding: verticelScaling(18),
        borderWidth: 1,
        borderColor: '#2C2C2E',
        marginBottom: verticelScaling(12),
      }}>
        <Text style={{ fontSize: fontScaling(28), marginBottom: verticelScaling(8) }}>{emoji}</Text>
        <Text style={{
          color: color,
          fontSize: fontScaling(28),
          fontFamily: getFontFamily('SourGummy', '800'),
          marginBottom: verticelScaling(4),
        }}>
          {count}
        </Text>
        <Text style={{
          color: '#ccd6e0',
          fontSize: fontScaling(12),
          fontFamily: getFontFamily('SourGummy', '400'),
          lineHeight: verticelScaling(18),
        }}>
          {label}
        </Text>
      </View>
    </Animated.View>
  );
};

// streak flame bar 
const StreakBar = ({ streak, longestStreak, anim }) => {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const today = new Date().getDay(); // 0=Sun
  // Convert to Mon-first index
  const todayIdx = today === 0 ? 6 : today - 1;

  return (
    <Animated.View style={{
      opacity: anim,
      transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
      backgroundColor: '#1C1C1E',
      borderRadius: verticelScaling(18), padding: verticelScaling(18),
      borderWidth: 1, borderColor: '#2C2C2E',
      marginBottom: verticelScaling(12),
    }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: verticelScaling(16) }}>
        <View>
          <Text style={{
            color: '#fff', fontSize: fontScaling(16),
            fontFamily: getFontFamily('SourGummy', '700'),
          }}>
            🔥 Study Streak
          </Text>
          <Text style={{
            color: '#ccd6e0', fontSize: fontScaling(12),
            fontFamily: getFontFamily('SourGummy', '400'), marginTop: 2,
          }}>
            Longest: {longestStreak} days
          </Text>
        </View>
        <View style={{
          backgroundColor: 'rgba(255,107,53,0.12)',
          borderRadius: verticelScaling(20), paddingHorizontal: horizontelScaling(14), paddingVertical: verticelScaling(6),
          borderWidth: 1, borderColor: 'rgba(255,107,53,0.25)',
        }}>
          <Text style={{
            color: '#FF6B35', fontSize: fontScaling(16),
            fontFamily: getFontFamily('SourGummy', '800'),
          }}>
            {streak} days
          </Text>
        </View>
      </View>

      {/* Week dots */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {days.map((d, i) => {
          const isActive = i <= todayIdx && streak > (todayIdx - i);
          const isToday  = i === todayIdx;
          return (
            <View key={i} style={{ alignItems: 'center', gap: verticelScaling(6) }}>
              <View style={{
                width: horizontelScaling(36), height: verticelScaling(36), borderRadius: verticelScaling(18),
                backgroundColor: isActive
                  ? isToday ? '#FF6B35' : 'rgba(255,107,53,0.25)'
                  : '#2C2C2E',
                justifyContent: 'center', alignItems: 'center',
                borderWidth: isToday ? 2 : 0,
                borderColor: '#FF6B35',
              }}>
                <Text style={{
                  fontSize: isActive ? fontScaling(16) : fontScaling(12),
                  color: isActive ? '#fff' : '#444',
                }}>
                  {isActive ? '🔥' : '·'}
                </Text>
              </View>
              <Text style={{
                color: isToday ? '#FF6B35' : '#444',
                fontSize: fontScaling(10),
                fontFamily: getFontFamily('SourGummy', isToday ? '700' : '400'),
              }}>
                {d}
              </Text>
            </View>
          );
        })}
      </View>
    </Animated.View>
  );
};

// level badge 
const getLevelInfo = (totalTasks) => {
  if (totalTasks >= 200) return { level: 'Expert',    emoji: '🏆', color: '#FFD700', next: null };
  if (totalTasks >= 100) return { level: 'Advanced',  emoji: '💎', color: '#00D4FF', next: 200 };
  if (totalTasks >= 50)  return { level: 'Intermediate', emoji: '⭐', color: '#10A37F', next: 100 };
  if (totalTasks >= 20)  return { level: 'Learner',   emoji: '📚', color: '#F5A623', next: 50  };
  return                        { level: 'Beginner',  emoji: '🌱', color: '#8A8AA0', next: 20  };
};

// main screen 
const ProgressTracker = ({ navigation }) => {
  const { chatCount, flashCardCount, quizCount } = useSelector(state => state.subscriptionSlice);
  const { streak, longestStreak, totalDaysActive }  = useSelector(state => state.userSlice);
  const plans = useSelector(state => state.studyPlannerSlice?.plans ?? []);

  const {isPro} = useSelector(state => state.subscriptionSlice)

  const totalTasksDone = plans.reduce(
    (acc, p) => acc + p.schedule.reduce((a, d) => a + d.completed.filter(Boolean).length, 0), 0
  );
  const totalActivity = flashCardCount + quizCount + chatCount;
  const levelInfo = getLevelInfo(totalActivity);

  // header anim
  const headerAnim = useRef(new Animated.Value(0)).current;
  const streakAnim = useRef(new Animated.Value(0)).current;
  const levelAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(120, [
      Animated.timing(headerAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(streakAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(levelAnim,  { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <SafeAreaView style={[GlobalStyle.bgColor]}>
      <View style={{ flex: 1 }}>

        <Header
          title="Progress"
          subtitle="SmartLearn AI"
          onPress={() => navigation.navigate(Home)}
        />

        <ScrollView
          style={{ flex: 1, paddingHorizontal: horizontelScaling(16) }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: verticelScaling(32) }}
        >

          {/* Level card */}
          <Animated.View style={{
            opacity: headerAnim,
            transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) }],
            backgroundColor: '#1C1C1E',
            borderRadius: verticelScaling(18), padding: verticelScaling(20), marginTop: verticelScaling(8), marginBottom: verticelScaling(12),
            borderWidth: 1, borderColor: '#2C2C2E',
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View>
                <Text style={{
                  color: '#ccd6e0', fontSize: fontScaling(11),
                  fontFamily: getFontFamily('SourGummy', '600'),
                  letterSpacing: 1, marginBottom: verticelScaling(4),
                }}>
                  YOUR LEVEL
                </Text>
                <Text style={{
                  color: levelInfo.color, fontSize: fontScaling(24),
                  fontFamily: getFontFamily('SourGummy', '800'),
                }}>
                  {levelInfo.emoji} {levelInfo.level}
                </Text>
                {levelInfo.next && (
                  <Text style={{
                    color: '#ccd6e0', fontSize: fontScaling(12),
                    fontFamily: getFontFamily('SourGummy', '400'), marginTop: 4,
                  }}>
                    {levelInfo.next - totalActivity} activities to next level
                  </Text>
                )}
              </View>
              <View style={{
                width: horizontelScaling(64), height: verticelScaling(64), borderRadius: verticelScaling(32),
                borderWidth: 2.5, borderColor: levelInfo.color,
                justifyContent: 'center', alignItems: 'center',
                backgroundColor: `${levelInfo.color}15`,
              }}>
                <Text style={{ fontSize: fontScaling(28), fontFamily: getFontFamily('SourGummy','500') }}>{levelInfo.emoji}</Text>
              </View>
            </View>

            {/* Level progress bar */}
            {levelInfo.next && (
              <View style={{ marginTop: verticelScaling(14) }}>
                <View style={{ height: verticelScaling(5), backgroundColor: '#2C2C2E', borderRadius: verticelScaling(10), overflow: 'hidden' }}>
                  <View style={{
                    height: '100%',
                    width: `${Math.min((totalActivity / levelInfo.next) * 100, 100)}%`,
                    backgroundColor: levelInfo.color,
                    borderRadius: verticelScaling(10),
                  }} />
                </View>
                <Text style={{
                  color: '#ccd6e0', fontSize: fontScaling(10),
                  fontFamily: getFontFamily('SourGummy', '400'),
                  textAlign: 'right', marginTop: verticelScaling(4),
                }}>
                  {totalActivity} / {levelInfo.next}
                </Text>
              </View>
            )}
          </Animated.View>

          {/* Streak bar */}
          <StreakBar
            streak={streak ?? 0}
            longestStreak={longestStreak ?? 0}
            anim={streakAnim}
          />

          {/* Stats section label */}
          <Text style={{
            color: '#ccd6e0', fontSize: fontScaling(11),
            fontFamily: getFontFamily('SourGummy', '700'),
            letterSpacing: 1.5, marginBottom: verticelScaling(10), marginLeft: horizontelScaling(4),
          }}>
            TODAY'S ACTIVITY
          </Text>

          {/* Stats grid */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <StatCard emoji="📑" label="Flashcards generated today"  value={flashCardCount} color="#00D4FF" delay={0}   />
            <StatCard emoji="🧠" label="Quizzes taken today"         value={quizCount}      color="#10A37F" delay={80}  />
            <StatCard emoji="💬" label="AI tutor messages today"     value={chatCount}      color="#F5A623" delay={160} />
            <StatCard emoji="📅" label="Study plan tasks completed"  value={totalTasksDone} color="#FF6B35" delay={240} />
          </View>

          {/* All time section */}
          <Text style={{
            color: '#555', fontSize: fontScaling(11),
            fontFamily: getFontFamily('SourGummy', '700'),
            letterSpacing: 1.5, marginBottom: verticelScaling(10), marginLeft: horizontelScaling(4), marginTop: verticelScaling(4),
          }}>
            ALL TIME
          </Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <StatCard emoji="📆" label="Total days active"           value={totalDaysActive ?? 0} color="#10A37F" delay={0}   />
            <StatCard emoji="🏅" label="Longest streak"              value={longestStreak ?? 0}   color="#FF6B35" delay={80}  />
            <StatCard emoji="📋" label="Active study plans"          value={plans.length}          color="#00D4FF" delay={160} />
            <StatCard emoji="⚡" label="Total activities completed"  value={totalActivity}         color="#F5A623" delay={240} />
          </View>

          {/* Motivational footer */}
          <Animated.View style={{
            opacity: levelAnim,
            backgroundColor: 'rgba(16,163,127,0.07)',
            borderRadius: verticelScaling(14), padding: verticelScaling(16), marginTop: verticelScaling(4),
            borderWidth: 1, borderColor: 'rgba(16,163,127,0.15)',
            alignItems: 'center',
          }}>
            <Text style={{
              color: '#10A37F', fontSize: fontScaling(13),
              fontFamily: getFontFamily('SourGummy', '600'),
              textAlign: 'center', lineHeight: verticelScaling(20),
            }}>
              {streak >= 7
                ? '🔥 You\'re on fire! Keep the streak going!'
                : streak >= 3
                ? '💪 Great consistency! Don\'t break the chain.'
                : totalActivity > 0
                ? '📚 Good start! Come back tomorrow to build your streak.'
                : '🌱 Start your journey — generate a flashcard or take a quiz!'}
            </Text>
          </Animated.View>

        </ScrollView>

        { !isPro && <BannerAd
          unitId={adUnitId}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          requestOptions={{ networkExtras: { collapsible: 'bottom' } }}
        /> }
      </View>
    </SafeAreaView>
  );
};

export default ProgressTracker;