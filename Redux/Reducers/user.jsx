import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  lastLoginDate: null,
  streak: 0,
  longestStreak: 0,
  totalDaysActive: 0,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {

    updateLastLoginDate: (state, action) => {
      const today = action.payload; // toDateString()
      const last  = state.lastLoginDate;

      if (last === today) return; // already updated today

      // Check if yesterday — maintain streak
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toDateString();

      if (last === yesterdayStr) {
        state.streak += 1;
      } else if (last === null) {
        state.streak = 1; // first ever login
      } else {
        state.streak = 1; // streak broken, reset to 1
      }

      if (state.streak > state.longestStreak) {
        state.longestStreak = state.streak;
      }

      state.totalDaysActive += 1;
      state.lastLoginDate = today;
    },

  },
});

export const { updateLastLoginDate } = userSlice.actions;
export default userSlice.reducer;