import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  plans: [],
  // Each plan:
  // {
  //   id, subject, examDate (ISO string), topics: [string],
  //   schedule: [{ date (ISO string), tasks: [string], completed: [bool] }]
  // }
};

const studyPlannerSlice = createSlice({
  name: 'studyPlanner',
  initialState,
  reducers: {

    addPlan: (state, action) => {
      state.plans.push(action.payload);
    },

    deletePlan: (state, action) => {
      state.plans = state.plans.filter(p => p.id !== action.payload);
    },

    toggleDayTask: (state, action) => {
      // payload: { planId, dayIndex, taskIndex }
      const { planId, dayIndex, taskIndex } = action.payload;
      const plan = state.plans.find(p => p.id === planId);
      if (plan) {
        plan.schedule[dayIndex].completed[taskIndex] =
          !plan.schedule[dayIndex].completed[taskIndex];
      }
    },

  },
});

export const { addPlan, deletePlan, toggleDayTask } = studyPlannerSlice.actions;
export default studyPlannerSlice.reducer;