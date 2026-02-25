import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Platform,
  Animated,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { fetch } from "expo/fetch";
import { getApiUrl } from "@/lib/query-client";

type ContentTab = "email" | "social" | "ads";

const TABS: { key: ContentTab; label: string; icon: string }[] = [
  { key: "email", label: "Email", icon: "mail" },
  { key: "social", label: "Social", icon: "share-social" },
  { key: "ads", label: "Ads", icon: "megaphone" },
];

const EMAIL_TYPES = ["Promotion", "Welcome", "Recovery", "Newsletter", "Loyalty"];
const TONES = ["Professional", "Urgent", "Friendly", "Luxury"];
const PLATFORMS = ["Instagram", "LinkedIn", "Facebook", "Twitter/X", "TikTok"];
const AD_TYPES = ["Google Ads", "Facebook Ads", "Instagram Ads", "TikTok Ads"];

function OptionChip({
  label,
  selected,
  onPress,
  color = Colors.accent,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  color?: string;
}) {
  return (
    <Pressable
      style={[
        styles.chip,
        selected && { backgroundColor: color + "22", borderColor: color },
      ]}
      onPress={() => { onPress(); Haptics.selectionAsync(); }}
    >
      <Text style={[styles.chipText, selected && { color }]}>{label}</Text>
    </Pressable>
  );
}

function GenerateButton({
  onPress,
  loading,
}: {
  onPress: () => void;
  loading: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.95, useNativeDriver: true, speed: 30 }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30 }),
    ]).start();
    onPress();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  return (
    <Pressable onPress={handlePress} disabled={loading}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <LinearGradient
          colors={[Colors.accent, Colors.purple]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.generateBtn}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} size="small" />
          ) : (
            <Ionicons name="flash" size={18} color={Colors.white} />
          )}
          <Text style={styles.generateBtnText}>
            {loading ? "Generating..." : "Generate"}
          </Text>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

function OutputCard({ content, onCopy, onRegenerate }: {
  content: string;
  onCopy: () => void;
  onRegenerate: () => void;
}) {
  return (
    <View style={styles.outputCard}>
      <View style={styles.outputHeader}>
        <View style={styles.outputPill}>
          <Ionicons name="checkmark-circle" size={13} color={Colors.accent} />
          <Text style={styles.outputPillText}>Generated</Text>
        </View>
        <View style={styles.outputActions}>
          <Pressable onPress={onCopy} style={styles.outputActionBtn}>
            <Ionicons name="copy" size={16} color={Colors.textSecondary} />
          </Pressable>
          <Pressable onPress={onRegenerate} style={styles.outputActionBtn}>
            <Ionicons name="refresh" size={16} color={Colors.textSecondary} />
          </Pressable>
        </View>
      </View>
      <Text style={styles.outputText}>{content}</Text>
    </View>
  );
}

export default function ContentScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const displayTabBarHeight = isLiquidGlassAvailable() ? 0 : tabBarHeight;
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [activeTab, setActiveTab] = useState<ContentTab>("email");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");

  // Email state
  const [emailType, setEmailType] = useState("Promotion");
  const [emailTone, setEmailTone] = useState("Professional");
  const [product, setProduct] = useState("");
  const [emailLang, setEmailLang] = useState("French");

  // Social state
  const [platform, setPlatform] = useState("Instagram");
  const [socialSubject, setSocialSubject] = useState("");
  const [includeHashtags, setIncludeHashtags] = useState(true);

  // Ads state
  const [adType, setAdType] = useState("Facebook Ads");
  const [adProduct, setAdProduct] = useState("");
  const [adBudget, setAdBudget] = useState("");

  const LANGS = ["French", "English", "Spanish", "Arabic", "Portuguese"];

  const generate = async () => {
    setLoading(true);
    setOutput("");
    try {
      let prompt = "";
      if (activeTab === "email") {
        prompt = `Generate a ${emailType.toLowerCase()} email in ${emailLang} with a ${emailTone.toLowerCase()} tone${product ? ` for: ${product}` : ""}. Include subject line and email body.`;
      } else if (activeTab === "social") {
        prompt = `Generate a ${platform} post${socialSubject ? ` about: ${socialSubject}` : ""}${includeHashtags ? " Include optimized hashtags." : ""} Make it engaging and platform-appropriate.`;
      } else {
        prompt = `Generate ${adType} copy${adProduct ? ` for: ${adProduct}` : ""}${adBudget ? ` with a budget of ${adBudget}` : ""}. Include headline, body copy, and CTA.`;
      }

      const response = await fetch(`${getApiUrl()}api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, type: activeTab }),
      });
      if (!response.ok) throw new Error("Generation failed");
      const data = await response.json();
      setOutput(data.content);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      setOutput("Unable to generate content. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Copied!", "Content copied to clipboard.");
  };

  return (
    <View style={[styles.container]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <Text style={styles.headerTitle}>Content Generator</Text>
        <Text style={styles.headerSub}>AI-powered marketing content</Text>
      </View>

      {/* Content Tabs */}
      <View style={styles.contentTabs}>
        {TABS.map((tab) => (
          <Pressable
            key={tab.key}
            style={[styles.contentTab, activeTab === tab.key && styles.contentTabActive]}
            onPress={() => { setActiveTab(tab.key); setOutput(""); Haptics.selectionAsync(); }}
          >
            <Ionicons
              name={tab.icon as any}
              size={16}
              color={activeTab === tab.key ? Colors.accent : Colors.textSecondary}
            />
            <Text style={[styles.contentTabText, activeTab === tab.key && styles.contentTabTextActive]}>
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: displayTabBarHeight + 24,
          paddingTop: 16,
          gap: 16,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {activeTab === "email" && (
          <>
            <View style={styles.fieldSection}>
              <Text style={styles.fieldLabel}>Email Type</Text>
              <View style={styles.chips}>
                {EMAIL_TYPES.map((t) => (
                  <OptionChip
                    key={t}
                    label={t}
                    selected={emailType === t}
                    onPress={() => setEmailType(t)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.fieldSection}>
              <Text style={styles.fieldLabel}>Tone</Text>
              <View style={styles.chips}>
                {TONES.map((t) => (
                  <OptionChip
                    key={t}
                    label={t}
                    selected={emailTone === t}
                    onPress={() => setEmailTone(t)}
                    color={Colors.purple}
                  />
                ))}
              </View>
            </View>

            <View style={styles.fieldSection}>
              <Text style={styles.fieldLabel}>Product / Service</Text>
              <TextInput
                style={styles.textInput}
                value={product}
                onChangeText={setProduct}
                placeholder="e.g. Summer Sale, New Collection..."
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <View style={styles.fieldSection}>
              <Text style={styles.fieldLabel}>Output Language</Text>
              <View style={styles.chips}>
                {LANGS.map((l) => (
                  <OptionChip
                    key={l}
                    label={l}
                    selected={emailLang === l}
                    onPress={() => setEmailLang(l)}
                    color={Colors.gold}
                  />
                ))}
              </View>
            </View>
          </>
        )}

        {activeTab === "social" && (
          <>
            <View style={styles.fieldSection}>
              <Text style={styles.fieldLabel}>Platform</Text>
              <View style={styles.chips}>
                {PLATFORMS.map((p) => (
                  <OptionChip
                    key={p}
                    label={p}
                    selected={platform === p}
                    onPress={() => setPlatform(p)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.fieldSection}>
              <Text style={styles.fieldLabel}>Topic / Product</Text>
              <TextInput
                style={styles.textInput}
                value={socialSubject}
                onChangeText={setSocialSubject}
                placeholder="What are you promoting?"
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <Pressable
              style={styles.toggleRow}
              onPress={() => { setIncludeHashtags(!includeHashtags); Haptics.selectionAsync(); }}
            >
              <View>
                <Text style={styles.toggleLabel}>Include Hashtags</Text>
                <Text style={styles.toggleSub}>Optimize reach with relevant hashtags</Text>
              </View>
              <View style={[styles.toggle, includeHashtags && styles.toggleActive]}>
                <View style={[styles.toggleKnob, includeHashtags && styles.toggleKnobActive]} />
              </View>
            </Pressable>
          </>
        )}

        {activeTab === "ads" && (
          <>
            <View style={styles.fieldSection}>
              <Text style={styles.fieldLabel}>Ad Platform</Text>
              <View style={styles.chips}>
                {AD_TYPES.map((a) => (
                  <OptionChip
                    key={a}
                    label={a}
                    selected={adType === a}
                    onPress={() => setAdType(a)}
                    color={Colors.coral}
                  />
                ))}
              </View>
            </View>

            <View style={styles.fieldSection}>
              <Text style={styles.fieldLabel}>Product / Service</Text>
              <TextInput
                style={styles.textInput}
                value={adProduct}
                onChangeText={setAdProduct}
                placeholder="What are you advertising?"
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <View style={styles.fieldSection}>
              <Text style={styles.fieldLabel}>Monthly Budget</Text>
              <TextInput
                style={styles.textInput}
                value={adBudget}
                onChangeText={setAdBudget}
                placeholder="e.g. €500, €2000..."
                placeholderTextColor={Colors.textMuted}
                keyboardType="default"
              />
            </View>
          </>
        )}

        <GenerateButton onPress={generate} loading={loading} />

        {!!output && (
          <OutputCard
            content={output}
            onCopy={copyToClipboard}
            onRegenerate={generate}
          />
        )}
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
    paddingHorizontal: 20,
    paddingBottom: 12,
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
  contentTabs: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 8,
    paddingBottom: 12,
  },
  contentTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
  },
  contentTabActive: {
    backgroundColor: Colors.accentDim,
    borderColor: Colors.accent + "44",
  },
  contentTabText: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  contentTabTextActive: {
    color: Colors.accent,
  },
  fieldSection: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
  },
  chipText: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  textInput: {
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "DM_Sans_400Regular",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    padding: 16,
  },
  toggleLabel: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  toggleSub: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  toggle: {
    width: 46,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.textMuted,
    justifyContent: "center",
    paddingHorizontal: 3,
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
  generateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 16,
  },
  generateBtnText: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 16,
    color: Colors.white,
    letterSpacing: 0.3,
  },
  outputCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.accent + "33",
    padding: 16,
    gap: 12,
  },
  outputHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  outputPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.accentDim,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
  },
  outputPillText: {
    fontFamily: "DM_Sans_700Bold",
    fontSize: 11,
    color: Colors.accent,
  },
  outputActions: {
    flexDirection: "row",
    gap: 8,
  },
  outputActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.bgCardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  outputText: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
});
