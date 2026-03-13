import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";
import { secureStorageAdapter, generalStorageAdapter } from "./mmkvStorage";

import notesSlice from "./Reducers/notes";
import userSlice from "./Reducers/user";
import goalSlice from "./Reducers/goals";
import subscriptionSlice from "./Reducers/subscriptionSlice";
import studyPlannerSlice from "./Reducers/studyPlanner";

// Subscription gets its own encrypted storage
const subscriptionPersistConfig = {
  key: 'subscription',
  storage: secureStorageAdapter,
  version: 1,
};

// All other slices use general (non-sensitive) storage
const rootPersistConfig = {
  key: 'root',
  storage: generalStorageAdapter,
  version: 1,
  blacklist: ['subscriptionSlice'], // has its own persist config above
};

const rootReducer = combineReducers({
  notesSlice,
  userSlice,
  goalSlice,
  studyPlannerSlice,
  subscriptionSlice: persistReducer(subscriptionPersistConfig, subscriptionSlice),
});

const persistedReducer = persistReducer(rootPersistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export default store;
export const persist = persistStore(store);