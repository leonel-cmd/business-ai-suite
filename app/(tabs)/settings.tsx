import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { isLiquidGlassAvailable } from "expo-glass-effect";

type Plan = "Starter" | "Pro" | "Enterprise";

const PLAN_COLORS: Record<Plan, string> = {
  Starter: Colors.textSecondary,
  Pro: Colors.accent,
  Enterprise: Colors.gold,
};

const PLANS = [
  {
    key: "Starter" as Plan,
    price: "Free",
    period: "",
    desc: "Get started with core AI tools",
    features: [
      { label: "Chatbot AI", value: "100 msgs/month" },
      { label: "Content generation", value: "5/month" },
      { label: "Product recommendations", value: false },
      { label: "Document summary", value: "3/month" },
      { label: "Image generation", value: false },
      { label: "Analytics", value: "Basic" },
      { label: "Integrations", value: "1" },
      { label: "Support", value: "Email" },
    ],
  },
  {
    key: "Pro" as Plan,
    price: "€49",
    period: "/month",
    desc: "Everything you need to grow",
    popular: true,
    features: [
      { label: "Chatbot AI", value: "Unlimited" },
      { label: "Content generation", value: "Unlimited" },
      { label: "Product recommendations", value: true },
      { label: "Document summary", value: "50/month" },
      { label: "Image generation", value: "20/month" },
      { label: "Analytics", value: "Advanced" },
      { label: "Integrations", value: "5" },
      { label: "Support", value: "Priority 24/7" },
    ],
  },
  {
    key: "Enterprise" as Plan,
    price: "€199",
    period: "/month",
    desc: "Full power for large businesses",
    features: [
      { label: "Chatbot AI", value: "Unlimited" },
      { label: "Content generation", value: "Unlimited" },
      { label: "Product recommendations", value: true },
      { label: "Document summary", value: "Unlimited" },
      { label: "Image generation", value: "Unlimited" },
      { label: "Analytics", value: "Complete + API" },
      { label: "Integrations", value: "Unlimited" },
      { label: "Support", value: "Dedicated Manager" },
    ],
  },
];

type SettingRow = {
  icon: string;
  label: string;
  value?: string;
  destructive?: boolean;
};

function SettingItem({
  icon,
  label,
  value,
  destructive,
  onPress,
}: SettingRow & { onPress?: () => void }) {
  return (
    <Pressable
      style={styles.settingRow}
      onPress={() => { onPress?.(); Haptics.selectionAsync(); }}
    >
      <View style={[styles.settingIcon, destructive && { backgroundColor: Colors.coralDim }]}>
        <Ionicons
          name={icon as any}
          size={18}
          color={destructive ? Colors.coral : Colors.textSecondary}
        />
      </View>
      <Text style={[styles.settingLabel, destructive && { color: Colors.coral }]}>{label}</Text>
      <View style={styles.settingRight}>
        {value ? (
          <Text style={styles.settingValue}>{value}</Text>
        ) : null}
        {!destructive && (
          <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
        )}
      </View>
    </Pressable>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const displayTabBarHeight = isLiquidGlassAvailable() ? 0 : tabBarHeight;
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [activeView, setActiveView] = useState<"settings" | "plans">("settings");
  const [currentPlan] = useState<Plan>("Starter");
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");

  const [notifications, setNotifications] = useState({
    performance: true,
    reports: true,
    features: false,
    quota: true,
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View>
          <Text style={styles.headerTitle}>Account</Text>
          <Text style={styles.headerSub}>Profile & preferences</Text>
        </View>
        <View style={styles.tabSwitcher}>
          {(["settings", "plans"] as const).map((tab) => (
            <Pressable
              key={tab}
              style={[styles.tabBtn, activeView === tab && styles.tabBtnActive]}
              onPress={() => { setActiveView(tab); Haptics.selectionAsync(); }}
            >
              <Text style={[styles.tabBtnText, activeView === tab && styles.tabBtnTextActive]}>
                {tab === "settings" ? "Settings" : "Plans"}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {activeView === "settings" ? (
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: displayTabBarHeight + 24,
            paddingTop: 8,
            gap: 4,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Profile */}
          <View style={styles.profileCard}>
            <LinearGradient
              colors={[Colors.accent, Colors.purple]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatarGradient}
            >
              <Ionicons name="business" size={22} color={Colors.white} />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={styles.profileName}>My Business</Text>
              <Text style={styles.profileEmail}>admin@mybusiness.com</Text>
            </View>
            <View style={[styles.planBadge, { backgroundColor: PLAN_COLORS[currentPlan] + "22" }]}>
              <Text style={[styles.planBadgeText, { color: PLAN_COLORS[currentPlan] }]}>
                {currentPlan}
              </Text>
            </View>
          </View>

          {/* Company */}
          <Text style={styles.sectionLabel}>Company</Text>
          <View style={styles.settingCard}>
            <SettingItem icon="business-outline" label="Company Name" value="My Business" />
            <SettingItem icon="location-outline" label="Country" value="France" />
            <SettingItem icon="cash-outline" label="Currency" value="EUR (€)" />
            <SettingItem icon="time-outline" label="Timezone" value="Europe/Paris" />
            <SettingItem icon="globe-outline" label="Website" value="mybusiness.fr" />
          </View>

          {/* AI Settings */}
          <Text style={styles.sectionLabel}>AI Settings</Text>
          <View style={styles.settingCard}>
            <SettingItem icon="language-outline" label="Primary Language" value="French" />
            <SettingItem icon="mic-outline" label="Communication Tone" value="Professional" />
            <SettingItem icon="layers-outline" label="Industry Context" value="E-commerce" />
          </View>

          {/* Notifications */}
          <Text style={styles.sectionLabel}>Notifications</Text>
          <View style={styles.settingCard}>
            {[
              { key: "performance" as const, label: "Performance Alerts", icon: "trending-up-outline" },
              { key: "reports" as const, label: "Weekly Reports", icon: "document-text-outline" },
              { key: "features" as const, label: "New Features", icon: "sparkles-outline" },
              { key: "quota" as const, label: "Quota Alerts", icon: "alert-circle-outline" },
            ].map((notif) => (
              <Pressable
                key={notif.key}
                style={styles.settingRow}
                onPress={() => {
                  setNotifications((prev) => ({ ...prev, [notif.key]: !prev[notif.key] }));
                  Haptics.selectionAsync();
                }}
              >
                <View style={styles.settingIcon}>
                  <Ionicons name={notif.icon as any} size={18} color={Colors.textSecondary} />
                </View>
                <Text style={styles.settingLabel}>{notif.label}</Text>
                <View style={[styles.toggle, notifications[notif.key] && styles.toggleActive]}>
                  <View style={[styles.toggleKnob, notifications[notif.key] && styles.toggleKnobActive]} />
                </View>
              </Pressable>
            ))}
          </View>

          {/* Security */}
          <Text style={styles.sectionLabel}>Security</Text>
          <View style={styles.settingCard}>
            <SettingItem icon="key-outline" label="Change Password" />
            <SettingItem icon="shield-checkmark-outline" label="Two-Factor Auth" value="Disabled" />
            <SettingItem icon="phone-portrait-outline" label="Active Sessions" value="2" />
          </View>

          {/* Support */}
          <Text style={styles.sectionLabel}>Support</Text>
          <View style={styles.settingCard}>
            <SettingItem icon="chatbubble-ellipses-outline" label="Contact Support" />
            <SettingItem icon="book-outline" label="Documentation" />
            <SettingItem icon="bug-outline" label="Report a Bug" />
          </View>

          {/* Danger Zone */}
          <View style={[styles.settingCard, { marginTop: 4 }]}>
            <SettingItem
              icon="trash-outline"
              label="Delete Account"
              destructive
              onPress={() => Alert.alert("Delete Account", "This action cannot be undone.", [
                { text: "Cancel" },
                { text: "Delete", style: "destructive" },
              ])}
            />
          </View>

          <Text style={styles.version}>SmartBiz AI v1.0.0 — Powered by Replit AI</Text>
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: displayTabBarHeight + 24,
            paddingTop: 8,
            gap: 16,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Billing Toggle */}
          <View style={styles.billingToggle}>
            {(["monthly", "annual"] as const).map((b) => (
              <Pressable
                key={b}
                style={[styles.billingBtn, billing === b && styles.billingBtnActive]}
                onPress={() => { setBilling(b); Haptics.selectionAsync(); }}
              >
                <Text style={[styles.billingBtnText, billing === b && styles.billingBtnTextActive]}>
                  {b === "monthly" ? "Monthly" : "Annual  −20%"}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Plan Cards */}
          {PLANS.map((plan) => {
            const isCurrent = plan.key === currentPlan;
            const color = PLAN_COLORS[plan.key];

            return (
              <View key={plan.key} style={[styles.planCard, plan.popular && { borderColor: Colors.accent + "55" }]}>
                {plan.popular && (
                  <View style={styles.popularBadge}>
                    <Ionicons name="flash" size={11} color={Colors.accent} />
                    <Text style={styles.popularBadgeText}>Most Popular</Text>
                  </View>
                )}
                <View style={styles.planHeader}>
                  <View>
                    <Text style={[styles.planName, { color }]}>{plan.key}</Text>
                    <Text style={styles.planDesc}>{plan.desc}</Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={styles.planPrice}>
                      {billing === "annual" && plan.price !== "Free"
                        ? `€${Math.round(parseInt(plan.price.replace("€", "")) * 0.8)}`
                        : plan.price}
                    </Text>
                    {plan.period && (
                      <Text style={styles.planPeriod}>{plan.period}</Text>
                    )}
                  </View>
                </View>

                {plan.features.map((f) => (
                  <View key={f.label} style={styles.featureRow}>
                    <Ionicons
                      name={f.value === false ? "close-circle" : "checkmark-circle"}
                      size={16}
                      color={f.value === false ? Colors.textMuted : color}
                    />
                    <Text style={[styles.featureLabel, f.value === false && { color: Colors.textMuted }]}>
                      {f.label}
                    </Text>
                    {typeof f.value === "string" && (
                      <Text style={[styles.featureValue, { color }]}>{f.value}</Text>
                    )}
                  </View>
                ))}

                <Pressable
                  style={[styles.planBtn, isCurrent && styles.planBtnCurrent, { borderColor: color }]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    if (!isCurrent) Alert.alert("Subscribe", `Switch to ${plan.key} plan?`);
                  }}
                >
                  {isCurrent ? (
                    <Text style={[styles.planBtnText, { color }]}>Current Plan</Text>
                  ) : (
                    <LinearGradient
                      colors={plan.popular ? [Colors.accent, Colors.purple] : ["transparent", "transparent"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.planBtnGradient}
                    >
                      <Text style={[styles.planBtnText, plan.popular ? { color: Colors.white } : { color }]}>
                        {plan.price === "Free" ? "Get Started" : "Subscribe"}
                      </Text>
                    </LinearGradient>
                  )}
                </Pressable>
              </View>
            );
          })}

          <Text style={styles.planNote}>
            All plans include a 14-day free trial. No credit card required.
          </Text>
        </ScrollView>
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
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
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
    marginTop: 2,
  },
  tabSwitcher: {
    flexDirection: "row",
    backgroundColor: Colors.bgCard,
    borderRadius: 10,
    padding: 3,
    marginTop: 4,
  },
  tabBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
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
    fontFamily: "DM_Sans_700Bold",
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    padding: 16,
    marginBottom: 16,
  },
  avatarGradient: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  profileName: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
  },
  profileEmail: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  planBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 100,
  },
  planBadgeText: {
    fontFamily: "DM_Sans_700Bold",
    fontSize: 12,
  },
  sectionLabel: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 12,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginTop: 12,
    marginBottom: 6,
    paddingLeft: 4,
  },
  settingCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.bgCardBorder,
  },
  settingIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.bgCardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  settingLabel: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 14,
    color: Colors.textPrimary,
    flex: 1,
  },
  settingRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  settingValue: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  toggle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.textMuted,
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  toggleActive: {
    backgroundColor: Colors.accent,
  },
  toggleKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.white,
  },
  toggleKnobActive: {
    alignSelf: "flex-end",
  },
  version: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: "center",
    marginTop: 16,
    marginBottom: 8,
  },
  billingToggle: {
    flexDirection: "row",
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
  },
  billingBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
  },
  billingBtnActive: {
    backgroundColor: Colors.accentDim,
  },
  billingBtnText: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  billingBtnTextActive: {
    color: Colors.accent,
    fontFamily: "DM_Sans_700Bold",
  },
  planCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    padding: 20,
    gap: 12,
  },
  popularBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.accentDim,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
    alignSelf: "flex-start",
  },
  popularBadgeText: {
    fontFamily: "DM_Sans_700Bold",
    fontSize: 11,
    color: Colors.accent,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  planHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  planName: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 20,
  },
  planDesc: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  planPrice: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 28,
    color: Colors.textPrimary,
  },
  planPeriod: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 5,
  },
  featureLabel: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 13,
    color: Colors.textPrimary,
    flex: 1,
  },
  featureValue: {
    fontFamily: "DM_Sans_700Bold",
    fontSize: 12,
  },
  planBtn: {
    borderRadius: 12,
    borderWidth: 1.5,
    overflow: "hidden",
    marginTop: 4,
  },
  planBtnCurrent: {
    backgroundColor: Colors.bgCardBorder,
    borderStyle: "dashed",
  },
  planBtnGradient: {
    paddingVertical: 13,
    alignItems: "center",
  },
  planBtnText: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 14,
    textAlign: "center",
    paddingVertical: 13,
  },
  planNote: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: "center",
    marginBottom: 8,
  },
});
