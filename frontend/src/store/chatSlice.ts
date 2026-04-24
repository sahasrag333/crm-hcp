import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  tool_used?: string | null;
  timestamp: string;
}

interface ChatState {
  messages: Message[];
  isLoading: boolean;
  highlightedFields: string[];
}

const initialState: ChatState = {
  messages: [
    {
      id: 'init',
      role: 'assistant',
      text: 'Hi! I am your AI assistant. Describe your interaction with an HCP in natural language and I will fill in the form automatically.\n\nExample: "Met Dr. Priya Sharma today at Apollo Hospitals, discussed Product-X efficacy for cardiac patients. She was very receptive and positive. Shared the clinical brochure."',
      tool_used: null,
      timestamp: new Date().toISOString(),
    },
  ],
  isLoading: false,
  highlightedFields: [],
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addMessage(state, action: PayloadAction<Omit<Message, 'id' | 'timestamp'>>) {
      state.messages.push({
        ...action.payload,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
      });
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setHighlightedFields(state, action: PayloadAction<string[]>) {
      state.highlightedFields = action.payload;
    },
    clearHighlights(state) {
      state.highlightedFields = [];
    },
    clearChat(state) {
      state.messages = [initialState.messages[0]];
    },
  },
});

export const {
  addMessage,
  setLoading,
  setHighlightedFields,
  clearHighlights,
  clearChat,
} = chatSlice.actions;

export default chatSlice.reducer;