/* eslint-disable react-native/no-inline-styles */
import { useNavigation } from "@react-navigation/core";
import { useCallback, useEffect } from "react";
import { Text, useWindowDimensions, TouchableOpacity, View } from "react-native"
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import 'react-native-reanimated'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { runOnJS } from "react-native-worklets";
import { Routes } from "../../Navigation/Routes";
import { styles } from './style'
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faBell, faBook, faBrain, faCat, faCopy, faCrown, faInfoCircle, faTasks, faHome, faCheck, faSchool, faCalendarCheck, faFileAlt, faChartBar } from "@fortawesome/free-solid-svg-icons";
import { useSelector } from "react-redux";
import { fontScaling, horizontelScaling, verticelScaling } from "../../assets/Scaling/Scaling";
import { getFontFamily } from "../../assets/fonts/helper";

const SPRING_CONFIG = {
  damping: 10,
  stiffness: 250,
  mass: 0.5,
  overshootClamping: false,
  restDisplacementThreshold: 0.01,
  restSpeedThreshold: 0.01,
}

const NAV_ITEMS = [
  { route: Routes.Home, icon: faHome, label: 'Home' },
  { route: Routes.BigBrains, icon: faBrain, label: 'TheIQLab' },
  { route: Routes.Summary, icon: faCopy, label: 'FlashCards' },
  { route: Routes.Quiz, icon: faCheck, label: 'Quiz' },
  { route: Routes.QuizFromNotes, icon: faFileAlt, label: 'Quiz from Notes' },
  { route: Routes.StudyPlanner, icon: faCalendarCheck, label: 'Study Planner' },
  { route: Routes.Progresstracker, icon: faChartBar, label: 'Progress' },
  { route: Routes.Cat, icon: faCat, label: 'Cat' },
  { route: Routes.Reminder, icon: faBell, label: 'Reminder' },
  { route: Routes.Notes, icon: faBook, label: 'Notes' },
  { route: Routes.DailyGoals, icon: faTasks, label: 'My Tasks' },
  { route: Routes.Payment, icon: faCrown, label: 'Go Pro' },
  { route: Routes.About, icon: faInfoCircle, label: 'About' },

];

const BtDrawer = ({ isOpen, onClose }) => {
  const { isPro } = useSelector(state => state.subscriptionSlice);
  const navigation = useNavigation();
  const dimensions = useWindowDimensions();

  const handleNavigation = useCallback((route) => {
    navigation.navigate(route);
  }, [navigation]);

  const startTop = useSharedValue(0);
  const top = useSharedValue(dimensions.height);

  useEffect(() => {
    if (isOpen) {
      top.value = withSpring(dimensions.height / 6, SPRING_CONFIG);
    } else {
      top.value = withSpring(dimensions.height, SPRING_CONFIG);
    }
  }, [isOpen, top, dimensions.height]);

  const animatedStyle = useAnimatedStyle(() => ({
    top: top.value
  }));

  const pan = Gesture.Pan()
    .onBegin(() => { startTop.value = top.value; })
    .onChange((event) => { top.value = startTop.value + event.translationY; })
    .onFinalize(() => {
      if (top.value > (dimensions.height / 6) + 100) {
        top.value = withSpring(dimensions.height, SPRING_CONFIG);
        runOnJS(onClose)();
      } else {
        top.value = withSpring(dimensions.height / 6, SPRING_CONFIG);
      }
    });

  const iconColor = isPro ? "#ffca28" : "#FFFFFF";

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          borderTopRightRadius: horizontelScaling(20),
          borderTopLeftRadius: horizontelScaling(20),
          shadowColor: '#ffffff',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 3,
          padding: verticelScaling(20),
          zIndex: isOpen ? 999 : -1,
          pointerEvents: isOpen ? 'auto' : 'none',
        }, animatedStyle]}
      >
        {/* Drag Handle */}
        <View style={{
          width: horizontelScaling(40),
          height: verticelScaling(4),
          backgroundColor: 'rgba(255,255,255,0.3)',
          borderRadius: verticelScaling(2),
          alignSelf: 'center',
          marginBottom: verticelScaling(16),
        }} />

        <Text style={{
          color: '#FFFFFF',
          fontSize: fontScaling(18),
          fontFamily: getFontFamily("SourGummy"),
          textAlign: 'center',
          marginBottom: verticelScaling(16),
          letterSpacing: 0.5,
        }}>
          Navigate
        </Text>

        {/* 2-column grid */}
        <View style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: verticelScaling(10),
        }}>
          {NAV_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.route}
              onPress={() => handleNavigation(item.route)}
              style={{
                width: '48%',
                flexDirection: 'row',
                alignItems: 'center',
                gap: verticelScaling(12),
                backgroundColor: 'rgba(255,255,255,0.07)',
                borderRadius: verticelScaling(12),
                paddingVertical: verticelScaling(14),
                paddingHorizontal: horizontelScaling(16),
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.08)',
              }}
            >
              <FontAwesomeIcon icon={item.icon} color={iconColor} size={22} />
              <Text style={{
                color: '#F2F2F7',
                fontSize: fontScaling(14),
                fontFamily: getFontFamily("SourGummy"),
              }}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Close Button */}
        <TouchableOpacity
          onPress={() => {
            top.value = dimensions.height;
            onClose();
          }}
          style={{
            marginTop: verticelScaling(16),
            alignSelf: 'center',
            paddingVertical: verticelScaling(10),
            paddingHorizontal: horizontelScaling(32),
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: verticelScaling(20),
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.15)',
          }}
        >
          <Text style={{ color: '#FFFFFF', 
              fontSize: fontScaling(18),
              fontFamily: getFontFamily("SourGummy"),
          }}>

            Close
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </GestureDetector>
  );
}

export default BtDrawer;