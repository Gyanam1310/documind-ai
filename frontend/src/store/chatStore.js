"use client";
import { create } from "zustand";
import useAuthStore from "./authStore";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const useChatStore = create((set, get) => ({
  conversations: [],
  currentConversation: null,
  currentConversationId: null,
  messages: [],
  isLoading: false,
  isSending: false,
  error: null,

  /**
   * Send a message and get the AI response.
   */
  sendMessage: async (question) => {
    const { currentConversationId, messages } = get();
    const authHeader = useAuthStore.getState().getAuthHeader();

    // Add user message immediately for responsiveness
    const userMessage = { role: "user", content: question, id: Date.now() };
    set({
      messages: [...messages, userMessage],
      isSending: true,
      error: null,
    });

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeader,
        },
        body: JSON.stringify({
          question,
          conversationId: currentConversationId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to get response");
      }

      const assistantMessage = {
        role: "assistant",
        content: data.data.answer,
        sources: data.data.sources,
        agentTrace: data.data.agentTrace,
        id: Date.now() + 1,
      };

      set((state) => ({
        messages: [...state.messages, assistantMessage],
        currentConversationId: data.data.conversationId,
        isSending: false,
      }));

      return data;
    } catch (error) {
      set((state) => ({
        isSending: false,
        error: error.message,
        // Remove the user message on error
        messages: state.messages.filter((m) => m.id !== userMessage.id),
      }));
      throw error;
    }
  },

  /**
   * Load conversation history list.
   */
  loadHistory: async () => {
    const authHeader = useAuthStore.getState().getAuthHeader();
    set({ isLoading: true });

    try {
      const res = await fetch(`${API_URL}/chat/history`, {
        headers: authHeader,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to load history");
      }

      set({ conversations: data.data.conversations, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  /**
   * Load a specific conversation.
   */
  loadConversation: async (conversationId) => {
    const authHeader = useAuthStore.getState().getAuthHeader();
    set({ isLoading: true });

    try {
      const res = await fetch(`${API_URL}/chat/${conversationId}`, {
        headers: authHeader,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to load conversation");
      }

      set({
        currentConversation: data.data.conversation,
        currentConversationId: conversationId,
        messages: data.data.conversation.messages || [],
        isLoading: false,
      });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  /**
   * Start a new conversation.
   */
  newConversation: () => {
    set({
      currentConversation: null,
      currentConversationId: null,
      messages: [],
      error: null,
    });
  },

  /**
   * Clear error state.
   */
  clearError: () => set({ error: null }),
}));

export default useChatStore;
