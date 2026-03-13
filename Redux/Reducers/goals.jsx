import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    items : []
}

const goalSlice = createSlice({
    name : 'goals',
    initialState : initialState,

    reducers : {

        addGoal : (state, action) => {
            state.items.push({
            id: Date.now(),
            text: action.payload,
            completed: false,
            });
        },

        toggleGoal : (state, action) => {
            const goal = state.items.find(g => g.id === action.payload);
            if (goal) {
            goal.completed = !goal.completed;
            }
        },

        deleteGoal : (state, action) => {
            state.items = state.items.filter(g => g.id !== action.payload);
        },

    }
})

export const { addGoal, toggleGoal, deleteGoal } = goalSlice.actions
export default goalSlice.reducer