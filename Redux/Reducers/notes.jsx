import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  notes: [],
};

const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {

    togglePinNote: (state, action) => {
        const note = state.notes.find(n => n.id === action.payload.id);
        if (note) note.pinned = !note.pinned;
    },

    addNotes: (state, action) => {
      state.notes.push({
        id: Date.now(),
        text: action.payload.text,
        subject: action.payload.subject ?? 'General', // ← new field, defaults to General
        createdAt: new Date().toISOString(),
      });
    },

    removeNotes: (state, action) => {
      state.notes = state.notes.filter(note => note.id !== action.payload.id);
    },

    resetToInitialState: () => initialState,

  },
});

export const { addNotes, removeNotes, resetToInitialState, togglePinNote } = notesSlice.actions;
export default notesSlice.reducer;