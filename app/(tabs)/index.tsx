import React, { useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Platform,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { isLiquidGlassAvailable } from "expo-glass-effect";

const GREETING = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

type KpiCard = {
  label: string;
  value: string;
  change: string;
  positive: boolean;
  icon: string;
  color: string;
  bg: string;
};

const KPI_CARDS: KpiCard[] = [
  { label: "Revenue", value: "€12,840", change: "+18%", positive: true, icon: "trending-up", color: Colors.accent, bg: Colors.accentDim },
  { label: "Orders", value: "247", change: "+12%", positive: true, icon: "cube-outline", color: Colors.purple, bg: Colors.purpleDim },
  { label: "Chats", value: "1,082", change: "+34%", positive: true, icon: "chatbubble-ellipses", color: Colors.gold, bg: Colors.goldDim },
  { label: "Satisfaction", value: "94%", change: "-2%", positive: false, icon: "star", color: Colors.coral, bg: Colors.coralDim },
];

type QuickAction = {
  label: string;
  icon: string;
  color: string;
  bg: string;
  tab: string;
};

const QUICK_ACTIONS: QuickAction[] = [
  { label: "Launch Chatbot", icon: "hardware-chip", color: Colors.accent, bg: Colors.accentDim, tab: "/chatbot" },
  { label: "Create Content", icon: "sparkles", color: Colors.purple, bg: Colors.purpleDim, tab: "/content" },
  { label: "View Analytics", icon: "bar-chart", color: Colors.gold, bg: Colors.goldDim, tab: "/analytics" },
  { label: "Summarize Doc", icon: "document-text", color: Colors.coral, bg: Colors.coralDim, tab: "/content" },
];

function KpiCardItem({ card }: { card: KpiCard }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.94, useNativeDriver: true, speed: 20 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20 }).start();
  };

  return (
    <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <Animated.View style={[styles.kpiCard, { transform: [{ scale }] }]}>
        <View style={[styles.kpiIconBox, { backgroundColor: card.bg }]}>
          <Ionicons name={card.icon as any} size={18} color={card.color} />
        </View>
        <Text style={styles.kpiValue}>{card.value}</Text>
        <Text style={styles.kpiLabel}>{card.label}</Text>
        <View style={styles.kpiChangeRow}>
          <Ionicons
            name={card.positive ? "arrow-up" : "arrow-down"}
            size={10}
            color={card.positive ? Colors.accent : Colors.coral}
          />
          <Text style={[styles.kpiChange, { color: card.positive ? Colors.accent : Colors.coral }]}>
            {card.change}
          </Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

function QuickActionItem({ action }: { action: QuickAction }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.92, useNativeDriver: true, speed: 30 }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30 }),
    ]).start(() => router.push(action.tab as any));
  };

  return (
    <Pressable onPress={handlePress} style={styles.quickActionWrapper}>
      <Animated.View style={[styles.quickActionCard, { transform: [{ scale }] }]}>
        <View style={[styles.quickActionIcon, { backgroundColor: action.bg }]}>
          <Ionicons name={action.icon as any} size={22} color={action.color} />
        </View>
        <Text style={styles.quickActionLabel}>{action.label}</Text>
      </Animated.View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const displayTabBarHeight = isLiquidGlassAvailable() ? 0 : tabBarHeight;

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container]}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: topPad + 8,
          paddingBottom: displayTabBarHeight + 24,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>{GREETING()}</Text>
            <Text style={styles.headerTitle}>SmartBiz AI</Text>
            <Text style={styles.headerSub}>Your AI business dashboard</Text>
          </View>
          <Pressable style={styles.notifBtn} onPress={() => Haptics.selectionAsync()}>
            <LinearGradient
              colors={[Colors.accentDim, Colors.purpleDim]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.notifGradient}
            >
              <Ionicons name="notifications" size={20} color={Colors.textPrimary} />
              <View style={styles.notifBadge} />
            </LinearGradient>
          </Pressable>
        </View>

        {/* AI Recommendation Card */}
        <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/content" as any); }}>
          <LinearGradient
            colors={["rgba(108,99,255,0.25)", "rgba(0,212,170,0.15)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.aiCard}
          >
            <View style={styles.aiCardHeader}>
              <View style={styles.aiPill}>
                <Ionicons name="flash" size={11} color={Colors.gold} />
                <Text style={styles.aiPillText}>AI Insight</Text>
              </View>
              <Ionicons name="arrow-forward" size={16} color={Colors.textSecondary} />
            </View>
            <Text style={styles.aiCardTitle}>Cart abandonment at 68%</Text>
            <Text style={styles.aiCardDesc}>
              Generate a recovery email campaign now to recapture lost revenue.
            </Text>
            <View style={styles.aiCardAction}>
              <Ionicons name="mail" size={14} color={Colors.accent} />
              <Text style={styles.aiCardActionText}>Create Recovery Email</Text>
            </View>
          </LinearGradient>
        </Pressable>

        {/* KPI Cards */}
        <Text style={styles.sectionTitle}>Today's Performance</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.kpiScroll}
        >
          {KPI_CARDS.map((card) => (
            <KpiCardItem key={card.label} card={card} />
          ))}
        </ScrollView>

        {/* Chatbot Activity */}
        <Text style={styles.sectionTitle}>Chatbot Activity</Text>
        <View style={styles.chatbotCard}>
          <View style={styles.chatbotRow}>
            <View style={styles.chatbotStat}>
              <Text style={styles.chatbotStatValue}>1,082</Text>
              <Text style={styles.chatbotStatLabel}>Messages today</Text>
            </View>
            <View style={styles.chatbotDivider} />
            <View style={styles.chatbotStat}>
              <Text style={[styles.chatbotStatValue, { color: Colors.accent }]}>87%</Text>
              <Text style={styles.chatbotStatLabel}>Auto-resolved</Text>
            </View>
            <View style={styles.chatbotDivider} />
            <View style={styles.chatbotStat}>
              <Text style={[styles.chatbotStatValue, { color: Colors.purple }]}>3</Text>
              <Text style={styles.chatbotStatLabel}>Active now</Text>
            </View>
          </View>
          <Pressable
            style={styles.viewChatsBtn}
            onPress={() => { Haptics.selectionAsync(); router.push("/chatbot" as any); }}
          >
            <Text style={styles.viewChatsBtnText}>View Conversations</Text>
            <Ionicons name="arrow-forward" size={14} color={Colors.accent} />
          </Pressable>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          {QUICK_ACTIONS.map((action) => (
            <QuickActionItem key={action.label} action={action} />
          ))}
        </View>

        {/* Recent Content */}
        <Text style={styles.sectionTitle}>Recent Content</Text>
        {[
          { type: "Email", title: "Summer Sale — 30% Off Everything", time: "2h ago", icon: "mail", color: Colors.purple },
          { type: "Instagram", title: "New Product Drop — Limited Edition", time: "5h ago", icon: "logo-instagram", color: Colors.coral },
        ].map((item) => (
          <Pressable
            key={item.title}
            style={styles.recentItem}
            onPress={() => { Haptics.selectionAsync(); router.push("/content" as any); }}
          >
            <View style={[styles.recentIcon, { backgroundColor: item.color + "22" }]}>
              <Ionicons name={item.icon as any} size={18} color={item.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.recentType}>{item.type}</Text>
              <Text style={styles.recentTitle} numberOfLines={1}>{item.title}</Text>
            </View>
            <Text style={styles.recentTime}>{item.time}</Text>
          </Pressable>
        ))}
      </ScrollView>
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
    alignItems: "flex-start",
    marginBottom: 20,
  },
  greeting: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  headerTitle: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 26,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  headerSub: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  notifBtn: {
    marginTop: 4,
  },
  notifGradient: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  notifBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.coral,
    borderWidth: 1.5,
    borderColor: Colors.bgPrimary,
  },
  aiCard: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
  },
  aiCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  aiPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.goldDim,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 100,
  },
  aiPillText: {
    fontFamily: "DM_Sans_700Bold",
    fontSize: 11,
    color: Colors.gold,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  aiCardTitle: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 18,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  aiCardDesc: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  aiCardAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  aiCardActionText: {
    fontFamily: "DM_Sans_700Bold",
    fontSize: 13,
    color: Colors.accent,
  },
  sectionTitle: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  kpiScroll: {
    gap: 10,
    paddingRight: 4,
    marginBottom: 24,
  },
  kpiCard: {
    width: 130,
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    padding: 14,
    gap: 6,
  },
  kpiIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  kpiValue: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 20,
    color: Colors.textPrimary,
  },
  kpiLabel: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
  },
  kpiChangeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  kpiChange: {
    fontFamily: "DM_Sans_700Bold",
    fontSize: 11,
  },
  chatbotCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    padding: 16,
    marginBottom: 24,
  },
  chatbotRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  chatbotStat: {
    flex: 1,
    alignItems: "center",
  },
  chatbotStatValue: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 22,
    color: Colors.textPrimary,
  },
  chatbotStatLabel: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 2,
  },
  chatbotDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.bgCardBorder,
  },
  viewChatsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: Colors.accentDim,
    borderRadius: 10,
    paddingVertical: 10,
  },
  viewChatsBtnText: {
    fontFamily: "DM_Sans_700Bold",
    fontSize: 13,
    color: Colors.accent,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 24,
  },
  quickActionWrapper: {
    width: "48%",
  },
  quickActionCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionLabel: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 12,
    color: Colors.textPrimary,
    flex: 1,
  },
  recentItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    padding: 14,
    marginBottom: 8,
  },
  recentIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  recentType: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  recentTitle: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 13,
    color: Colors.textPrimary,
  },
  recentTime: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
});
