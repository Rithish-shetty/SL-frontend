import React, { useCallback, useEffect, useRef } from 'react';
import { Image, StyleSheet, View, Animated } from 'react-native';
import ReAnimated, {
  useAnimatedStyle,
  useSharedValue,
  withDecay,
  runOnJS,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
  Text,
} from 'react-native-gesture-handler';
import Sound from "react-native-sound";
import Header from '../../Component/Header/Header';
import Home from '../Home/Home';
import { getFontFamily } from '../../assets/fonts/helper';
import { fontScaling, verticelScaling } from '../../assets/Scaling/Scaling';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyle } from '../../assets/GlobalStyle/GlobalStyle';

Sound.setCategory("Playback");

const whoosh = new Sound("cat.mp3", Sound.MAIN_BUNDLE, (error) => {
  if (error) {
    console.log("Failed to load the sound", error);
    return;
  }
  whoosh.setNumberOfLoops(-1);
})

const SIZE = 100;
const BOUNDARY_OFFSET = 50;

export default function Cat({navigation}) {
  const offsetx = useSharedValue(0);
  const offsety = useSharedValue(0);
  const scaleValue = useSharedValue(1);
  const width = useSharedValue(0);
  const height = useSharedValue(0);

  // Entrance animations 
  const descriptionAnim = useRef(new Animated.Value(0)).current;
  const hintAnim        = useRef(new Animated.Value(0)).current;
  const catAnim         = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const make = (anim, delay) =>
      Animated.timing(anim, {
        toValue: 1,
        duration: 450,
        delay,
        useNativeDriver: true,
      });

    Animated.parallel([
      make(descriptionAnim, 100),
      make(hintAnim, 220),
      make(catAnim, 360),
    ]).start();
  }, [hintAnim,descriptionAnim,catAnim]);

  const animStyle = (anim, yOffset = 20) => ({
    opacity: anim,
    transform: [{
      translateY: anim.interpolate({
        inputRange: [0, 1],
        outputRange: [yOffset, 0],
      }),
    }],
  });

  // ── Sound ──────────────────────────────────────────────────────────
  const playSound = useCallback(() => {
    whoosh.setCurrentTime(0);
    whoosh.play();
  }, []);

  const stopSound = useCallback(() => {
    whoosh.stop();
  }, []);

  const onLayout = (event) => {
    width.value = event.nativeEvent.layout.width;
    height.value = event.nativeEvent.layout.height;
  };

  const pan = Gesture.Pan()
    .onStart(() => {
      runOnJS(playSound)();
    })
    .onChange((event) => {
      offsetx.value += event.changeX;
      offsety.value += event.changeY;
      scaleValue.value = 1.1;
    })
    .onFinalize((event) => {
      runOnJS(stopSound)();
      if (width.value > 0 && height.value > 0) {
        offsetx.value = withDecay({
          velocity: event.velocityX,
          rubberBandEffect: true,
          clamp: [
            -(width.value / 2) + SIZE / 2 + BOUNDARY_OFFSET,
            width.value / 2 - SIZE / 2 - BOUNDARY_OFFSET,
          ],
        });
        offsety.value = withDecay({
          velocity: event.velocityY,
          rubberBandEffect: true,
          clamp: [
            -(height.value / 2) + SIZE / 2 + BOUNDARY_OFFSET,
            height.value / 2 - SIZE / 2 - BOUNDARY_OFFSET,
          ],
        });
        scaleValue.value = 1;
      }
    });

  const animatedStyles = useAnimatedStyle(() => ({
    transform: [
      { translateX: offsetx.value },
      { translateY: offsety.value },
      { scale: scaleValue.value },
    ],
  }));

  return (
    <SafeAreaView style={[GlobalStyle.bgColor]}>
      <GestureHandlerRootView style={styles.container}>

        <Header
          title={`OIIA OIIA CAT`}
          subtitle='SmartLearn AI'
          onPress={() => navigation.navigate(Home)}
        />

        <Animated.View style={[styles.Description, animStyle(descriptionAnim, 16)]}>
          <Text style={styles.txt}>
            {/* Long ago, a cat ate a spinning glitch and became the Oiia. Now, it is condemned to float in your app forever, singing the song of its people. It doesn't want treats. It doesn't want pets. It only wants to be dragged across your screen while the beat drops. It is the hero we didn't ask for, but the nugget we deserve. */}
          </Text>
        </Animated.View>

        <Animated.View style={[styles.txtContainer, animStyle(hintAnim, 16)]}>
          <Text style={styles.txt}>Drag the cat to unlock the hidden brain cell</Text>
        </Animated.View>

        <View onLayout={onLayout} style={styles.wrapper}>
          <Animated.View style={animStyle(catAnim, 40)}>

            <GestureDetector gesture={pan}>
              <ReAnimated.View style={[styles.box, animatedStyles]}>
                <Image
                  source={require("../../assets/images/Catt.jpeg")}
                  style={styles.box}
                  resizeMode="cover"
                />
              </ReAnimated.View>
            </GestureDetector>
          </Animated.View>
        </View>

      </GestureHandlerRootView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  wrapper: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  box: {
    height: SIZE,
    width: SIZE,
    borderRadius: verticelScaling(50),
    cursor: 'grab',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 10,
    shadowColor: 'white',
  },
  txtContainer: {
    alignContent: 'center',
    justifyContent: 'center',
    marginTop: verticelScaling(10),
  },
  txt: {
    fontFamily: getFontFamily("SourGummy"),
    fontSize: fontScaling(17),
    color: '#b1a3a3',
  },
  Description: {
    alignContent: 'center',
    justifyContent: 'center',
    position: 'absolute',
    padding: verticelScaling(10),
  },
});