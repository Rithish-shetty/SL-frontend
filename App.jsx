import { NavigationContainer } from "@react-navigation/native";
import React, { useEffect } from "react";
import { Provider, useDispatch } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import Purchases from 'react-native-purchases';
import { Platform } from 'react-native';
import { init } from '@emailjs/react-native';
init('GxXabHQ58lllrn40E');

import MainNavigation from "./Navigation/MainNavigation/MainNavigation";
import store, { persist } from './Redux/store';
import { setSdkReady, verifySubscription } from './Redux/Reducers/subscriptionSlice';
import BootSplash from "react-native-bootsplash";
import Sound from "react-native-sound";

Sound.setCategory("Playback");

const whoosh = new Sound("intro.mp3", Sound.MAIN_BUNDLE, (error) => {
  if (error) {
    console.log("Failed to load the sound", error);
    return;
  }
})


const AppContent = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const startRevenueCat = async () => {
      try {
        const apiKey = Platform.OS === 'ios'
          ? 'test_XzHxzRAHberHFDVruQPwkqUPThB'
          : 'test_KDjjvOTFkHMsHTFGvObqhNcCgLH';

        await Purchases.configure({ apiKey });
        dispatch(setSdkReady(true));

        // ✅ Hide splash right after configure — don't wait for network
        BootSplash.hide({ fade: true });

        // 🔥 Fire and forget — runs in background after splash is gone
        dispatch(verifySubscription());

      } catch (e) {
        console.log('RevenueCat failed to start:', e);
        dispatch(setSdkReady(true));
        BootSplash.hide({ fade: true });
      }
    };

    startRevenueCat();
  }, [dispatch]);

  return (
    <NavigationContainer>
      <MainNavigation />
    </NavigationContainer>
  );
};

export default function App() {
  useEffect(() => {
    whoosh.play();
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persist}>
        <AppContent />
      </PersistGate>
    </Provider>
  );
}