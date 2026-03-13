import { createSlice } from '@reduxjs/toolkit';
import Purchases from 'react-native-purchases';

const getTodayString = () => new Date().toDateString();

const isNewDay = (lastDate) => !lastDate || lastDate !== getTodayString();

const subscriptionSlice = createSlice({
  name: 'subscription',
  initialState: {
    isPro: false,
    isSdkReady: false,
    expiryDate: null,
    chatCount: 0,
    flashCardCount: 0,
    quizCount: 0,
    lastChatDate: null,
    lastFlashCardDate: null,
    lastQuizDate: null,
  },
  reducers: {
    setSdkReady: (state, action) => {
      state.isSdkReady = action.payload;
    },

    resetChatCount: (state) => {
    state.chatCount = 0;
    },

    resetQuizCount: (state) => {
    state.quizCount = 0;
    },

    resetFlashCardCount: (state) => {
    state.flashCardCount = 0;
    },

    setPremiumStatus: (state, action) => {
      state.isPro = action.payload.isPro;
      state.expiryDate = action.payload.expiryDate;
    },

    resetChatCountIfNeeded: (state) => {
      if (isNewDay(state.lastChatDate)) {
        state.chatCount = 0;
        state.lastChatDate = getTodayString();
      }
    },

    resetFlashCardCountIfNeeded: (state) => {
      if (isNewDay(state.lastFlashCardDate)) {  
        state.flashCardCount = 0;
        state.lastFlashCardDate = getTodayString();
      }
    },

    resetQuizIfNeeded: (state) => {
      if (isNewDay(state.lastQuizDate)) {  
        state.quizCount = 0;
        state.lastQuizDate = getTodayString();
      }
    },

    incrementChatCount: (state) => {
      if (isNewDay(state.lastChatDate)) {
        state.chatCount = 0;
        state.lastChatDate = getTodayString();
      }
      state.chatCount += 1;
    },

    incrementFlashCardCount: (state) => {
      if (isNewDay(state.lastFlashCardDate)) {  
        state.flashCardCount = 0;
        state.lastFlashCardDate = getTodayString();
      }
      state.flashCardCount += 1;  //
    },

    incrementQuizCount: (state) => {
      if (isNewDay(state.lastQuizDate)) {  
        state.quizCount = 0;
        state.lastQuizDate = getTodayString();
      }
      state.quizCount += 1;  
    },

  },
});

export const {
  setSdkReady,
  setPremiumStatus,
  resetChatCountIfNeeded,
  resetFlashCardCountIfNeeded,
  resetQuizIfNeeded,
  incrementChatCount,
  incrementFlashCardCount,
  incrementQuizCount,
  resetChatCount,
  resetQuizCount,
  resetFlashCardCount,
} = subscriptionSlice.actions;

export const verifySubscription = () => async (dispatch) => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    const hasPro = !!(customerInfo?.entitlements?.active?.['SmartLearn AI Pro']);
    dispatch(setPremiumStatus({
      isPro: hasPro,
      expiryDate: customerInfo?.entitlements?.active?.['SmartLearn AI Pro']?.expirationDate ?? null,
    }));
  } catch (e) {
    console.log('verifySubscription error:', e);
  }
};

export default subscriptionSlice.reducer;