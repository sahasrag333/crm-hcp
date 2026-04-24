import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface FormState {
  hcpName: string;
  interactionType: string;
  date: string;
  time: string;
  attendees: string;
  topicsDiscussed: string;
  materialsShared: string;
  samplesDistributed: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  outcomes: string;
  followUpActions: string;
  savedId: number | null;
  isSaving: boolean;
  lastSaved: string | null;
}

const today = new Date().toISOString().split('T')[0];
const nowTime = new Date().toTimeString().slice(0, 5);

const initialState: FormState = {
  hcpName: '',
  interactionType: 'Meeting',
  date: today,
  time: nowTime,
  attendees: '',
  topicsDiscussed: '',
  materialsShared: '',
  samplesDistributed: '',
  sentiment: 'Neutral',
  outcomes: '',
  followUpActions: '',
  savedId: null,
  isSaving: false,
  lastSaved: null,
};

const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    updateField(state, action: PayloadAction<Partial<FormState>>) {
      return { ...state, ...action.payload };
    },
    updateFromAI(state, action: PayloadAction<Record<string, string>>) {
      const map: Record<string, keyof FormState> = {
        hcpName: 'hcpName',
        interactionType: 'interactionType',
        date: 'date',
        time: 'time',
        attendees: 'attendees',
        topicsDiscussed: 'topicsDiscussed',
        materialsShared: 'materialsShared',
        samplesDistributed: 'samplesDistributed',
        sentiment: 'sentiment',
        outcomes: 'outcomes',
        followUpActions: 'followUpActions',
      };
      const updates = action.payload;
      Object.entries(updates).forEach(([key, value]) => {
        const stateKey = map[key];
        if (stateKey && value) {
          (state as any)[stateKey] = value;
        }
      });
    },
    setSaving(state, action: PayloadAction<boolean>) {
      state.isSaving = action.payload;
    },
    setSavedId(state, action: PayloadAction<number>) {
      state.savedId = action.payload;
      state.isSaving = false;
      state.lastSaved = new Date().toLocaleTimeString();
    },
    resetForm(state) {
      return {
        ...initialState,
        date: today,
        time: new Date().toTimeString().slice(0, 5),
      };
    },
  },
});

export const { updateField, updateFromAI, setSaving, setSavedId, resetForm } =
  interactionSlice.actions;

export default interactionSlice.reducer;