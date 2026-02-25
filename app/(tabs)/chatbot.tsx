import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  FlatList,
  Platform,
  KeyboardAvoidingView,
  Animated,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Colors from "@/constants/colors";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { fetch } from "expo/fetch";
import { getApiUrl } from "@/lib/query-client";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
};

const SYSTEM_PROMPT = `You are Emma, a professional AI business assistant for SmartBiz AI. You help entrepreneurs and business owners with customer service, sales support, product information, and business advice. Be concise, helpful, and professional. Always stay focused on business-related topics.`;

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";
  return (
    <View style={[styles.bubbleWrapper, isUser ? styles.bubbleRight : styles.bubbleLeft]}>
      {!isUser && (
        <LinearGradient
          colors={[Colors.accent, Colors.purple]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatarGradient}
        >
          <Ionicons name="hardware-chip" size={14} color={Colors.white} />
        </LinearGradient>
      )}
      <View style={[
        styles.bubble,
        isUser ? styles.userBubble : styles.aiBubble,
      ]}>
        <Text style={[styles.bubbleText, isUser ? styles.userText : styles.aiText]}>
          {message.content}
        </Text>
        <Text style={styles.bubbleTime}>
          {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </Text>
      </View>
    </View>
  );
}

function TypingIndicator() {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const animate = (dot: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: -6, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.delay(600),
        ])
      ).start();
    };
    animate(dot1, 0);
    animate(dot2, 150);
    animate(dot3, 300);
  }, []);

  return (
    <View style={styles.bubbleLeft}>
      <LinearGradient
        colors={[Colors.accent, Colors.purple]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.avatarGradient}
      >
        <Ionicons name="hardware-chip" size={14} color={Colors.white} />
      </LinearGradient>
      <View style={[styles.bubble, styles.aiBubble, styles.typingBubble]}>
        {[dot1, dot2, dot3].map((dot, i) => (
          <Animated.View key={i} style={[styles.typingDot, { transform: [{ translateY: dot }] }]} />
        ))}
      </View>
    </View>
  );
}

const QUICK_REPLIES = ["What are your hours?", "Track my order", "Return policy", "Talk to a human"];

export default function ChatbotScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const displayTabBarHeight = isLiquidGlassAvailable() ? 0 : tabBarHeight;
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Hello! I'm Emma, your SmartBiz AI assistant. How can I help your business today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "config">("chat");
  const [botName, setBotName] = useState("Emma");
  const [tone, setTone] = useState<"professional" | "friendly" | "formal">("professional");
  const flatListRef = useRef<FlatList>(null);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch(`${getApiUrl()}api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history,
          systemPrompt: SYSTEM_PROMPT,
          botName,
          tone,
        }),
      });

      if (!response.ok) throw new Error("API error");

      const data = await response.json();
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.content,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      const errMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "I'm having trouble connecting right now. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, isLoading, botName, tone]);

  const renderMessage = useCallback(({ item }: { item: Message }) => (
    <MessageBubble message={item} />
  ), []);

  const tones = ["professional", "friendly", "formal"] as const;

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <LinearGradient
            colors={[Colors.accent, Colors.purple]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerAvatar}
          >
            <Ionicons name="hardware-chip" size={18} color={Colors.white} />
          </LinearGradient>
          <View>
            <Text style={styles.headerTitle}>{botName}</Text>
            <View style={styles.onlineRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.onlineText}>AI Active</Text>
            </View>
          </View>
        </View>
        <View style={styles.tabSwitcher}>
          {(["chat", "config"] as const).map((tab) => (
            <Pressable
              key={tab}
              style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
              onPress={() => { setActiveTab(tab); Haptics.selectionAsync(); }}
            >
              <Text style={[styles.tabBtnText, activeTab === tab && styles.tabBtnTextActive]}>
                {tab === "chat" ? "Chat" : "Config"}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {activeTab === "chat" ? (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={displayTabBarHeight + (Platform.OS === "ios" ? 0 : 0)}
        >
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            contentContainerStyle={[styles.messageList, { paddingBottom: 8 }]}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            scrollEnabled={!!messages.length}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={isLoading ? <TypingIndicator /> : null}
          />

          {/* Quick Replies */}
          <FlatList
            horizontal
            data={QUICK_REPLIES}
            keyExtractor={(item) => item}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickReplies}
            renderItem={({ item }) => (
              <Pressable
                style={styles.quickReplyChip}
                onPress={() => sendMessage(item)}
              >
                <Text style={styles.quickReplyText}>{item}</Text>
              </Pressable>
            )}
          />

          {/* Input */}
          <View style={[styles.inputBar, { paddingBottom: (displayTabBarHeight || insets.bottom) + 8 }]}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Message Emma..."
              placeholderTextColor={Colors.textMuted}
              multiline
              maxLength={500}
              onSubmitEditing={() => sendMessage(input)}
              returnKeyType="send"
            />
            <Pressable
              style={[styles.sendBtn, (!input.trim() || isLoading) && styles.sendBtnDisabled]}
              onPress={() => sendMessage(input)}
              disabled={!input.trim() || isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <Ionicons name="arrow-up" size={18} color={Colors.white} />
              )}
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      ) : (
        <View style={[styles.configContainer, { paddingBottom: displayTabBarHeight + 20 }]}>
          <Text style={styles.configSectionTitle}>Bot Identity</Text>
          <View style={styles.configCard}>
            <Text style={styles.configLabel}>Bot Name</Text>
            <TextInput
              style={styles.configInput}
              value={botName}
              onChangeText={setBotName}
              placeholderTextColor={Colors.textMuted}
            />
          </View>

          <Text style={styles.configSectionTitle}>Communication Tone</Text>
          <View style={styles.configCard}>
            {tones.map((t) => (
              <Pressable
                key={t}
                style={[styles.toneOption, tone === t && styles.toneOptionActive]}
                onPress={() => { setTone(t); Haptics.selectionAsync(); }}
              >
                <View style={[styles.toneRadio, tone === t && styles.toneRadioActive]}>
                  {tone === t && <View style={styles.toneRadioInner} />}
                </View>
                <Text style={[styles.toneText, tone === t && styles.toneTextActive]}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.configSectionTitle}>Integration Channels</Text>
          <View style={styles.configCard}>
            {[
              { label: "Website Widget", icon: "globe", connected: true },
              { label: "WhatsApp Business", icon: "logo-whatsapp", connected: false },
              { label: "Instagram DM", icon: "logo-instagram", connected: false },
              { label: "Facebook Messenger", icon: "logo-facebook", connected: false },
            ].map((ch) => (
              <View key={ch.label} style={styles.channelRow}>
                <Ionicons name={ch.icon as any} size={20} color={ch.connected ? Colors.accent : Colors.textSecondary} />
                <Text style={styles.channelLabel}>{ch.label}</Text>
                <View style={[styles.channelStatus, ch.connected && styles.channelStatusActive]}>
                  <Text style={[styles.channelStatusText, ch.connected && styles.channelStatusTextActive]}>
                    {ch.connected ? "Connected" : "Connect"}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgPrimary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.bgCardBorder,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
  },
  onlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent,
  },
  onlineText: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 11,
    color: Colors.accent,
  },
  tabSwitcher: {
    flexDirection: "row",
    backgroundColor: Colors.bgCard,
    borderRadius: 10,
    padding: 3,
  },
  tabBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  tabBtnActive: {
    backgroundColor: Colors.accentDim,
  },
  tabBtnText: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  tabBtnTextActive: {
    color: Colors.accent,
  },
  messageList: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
  bubbleWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginVertical: 2,
  },
  bubbleLeft: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginVertical: 2,
    paddingHorizontal: 16,
    marginTop: 8,
  },
  bubbleRight: {
    flexDirection: "row-reverse",
  },
  avatarGradient: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  bubble: {
    maxWidth: "75%",
    borderRadius: 16,
    padding: 12,
    gap: 4,
  },
  aiBubble: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    borderBottomLeftRadius: 4,
  },
  userBubble: {
    backgroundColor: Colors.purple,
    borderBottomRightRadius: 4,
  },
  bubbleText: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 14,
    lineHeight: 20,
  },
  aiText: {
    color: Colors.textPrimary,
  },
  userText: {
    color: Colors.white,
  },
  bubbleTime: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 10,
    color: "rgba(255,255,255,0.4)",
    alignSelf: "flex-end",
  },
  typingBubble: {
    flexDirection: "row",
    gap: 4,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  typingDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.textSecondary,
  },
  quickReplies: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  quickReplyChip: {
    backgroundColor: Colors.purpleDim,
    borderRadius: 100,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: Colors.purple + "44",
  },
  quickReplyText: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 12,
    color: Colors.purple,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.bgCardBorder,
    backgroundColor: Colors.bgPrimary,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: "DM_Sans_400Regular",
    fontSize: 14,
    color: Colors.textPrimary,
    maxHeight: 120,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: {
    backgroundColor: Colors.textMuted,
  },
  configContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  configSectionTitle: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 13,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginBottom: 8,
    marginTop: 16,
  },
  configCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    overflow: "hidden",
  },
  configLabel: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 12,
    color: Colors.textSecondary,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  configInput: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 16,
    color: Colors.textPrimary,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  toneOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.bgCardBorder,
  },
  toneOptionActive: {
    backgroundColor: Colors.accentDim,
  },
  toneRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.textMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  toneRadioActive: {
    borderColor: Colors.accent,
  },
  toneRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.accent,
  },
  toneText: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 15,
    color: Colors.textSecondary,
  },
  toneTextActive: {
    color: Colors.textPrimary,
  },
  channelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.bgCardBorder,
  },
  channelLabel: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 14,
    color: Colors.textPrimary,
    flex: 1,
  },
  channelStatus: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 100,
    backgroundColor: Colors.bgCardBorder,
  },
  channelStatusActive: {
    backgroundColor: Colors.accentDim,
  },
  channelStatusText: {
    fontFamily: "DM_Sans_700Bold",
    fontSize: 11,
    color: Colors.textSecondary,
  },
  channelStatusTextActive: {
    color: Colors.accent,
  },
});
