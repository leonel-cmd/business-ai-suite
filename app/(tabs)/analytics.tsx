import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Polyline, Circle, Rect, Text as SvgText } from "react-native-svg";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { isLiquidGlassAvailable } from "expo-glass-effect";

type Period = "7d" | "30d" | "90d";

const PERIODS: { key: Period; label: string }[] = [
  { key: "7d", label: "7 Days" },
  { key: "30d", label: "30 Days" },
  { key: "90d", label: "90 Days" },
];

const REVENUE_DATA: Record<Period, number[]> = {
  "7d": [4200, 3800, 5100, 4600, 6200, 5800, 7100],
  "30d": [12000, 15000, 11000, 18000, 14000, 17000, 20000, 16000],
  "90d": [45000, 52000, 48000, 61000, 55000, 70000, 65000, 80000, 75000, 90000, 85000, 100000],
};

const LABELS: Record<Period, string[]> = {
  "7d": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  "30d": ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
  "90d": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

function LineChart({ data, period }: { data: number[]; period: Period }) {
  const W = 340;
  const H = 140;
  const pad = { top: 10, bottom: 28, left: 0, right: 10 };
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  const pts = data.map((v, i) => {
    const x = pad.left + (i / (data.length - 1)) * (W - pad.left - pad.right);
    const y = pad.top + ((max - v) / range) * (H - pad.top - pad.bottom);
    return `${x},${y}`;
  });

  const lastPtArr = pts[pts.length - 1].split(",");
  const lastX = parseFloat(lastPtArr[0]);
  const lastY = parseFloat(lastPtArr[1]);

  return (
    <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
      <Polyline
        points={pts.join(" ")}
        fill="none"
        stroke={Colors.accent}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <Circle cx={lastX} cy={lastY} r="5" fill={Colors.accent} />
      {LABELS[period].map((label, i) => {
        const x = pad.left + (i / (data.length - 1)) * (W - pad.left - pad.right);
        return (
          <SvgText
            key={label}
            x={x}
            y={H}
            fontSize="9"
            fill={Colors.textMuted}
            textAnchor="middle"
          >
            {label}
          </SvgText>
        );
      })}
    </Svg>
  );
}

function BarChart({ data }: { data: number[] }) {
  const W = 340;
  const H = 100;
  const max = Math.max(...data);
  const barW = (W / data.length) * 0.6;
  const gap = W / data.length;

  return (
    <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
      {data.map((v, i) => {
        const barH = (v / max) * (H - 20);
        const x = i * gap + gap * 0.2;
        const y = H - 16 - barH;
        return (
          <Rect
            key={i}
            x={x}
            y={y}
            width={barW}
            height={barH}
            rx={4}
            fill={i === data.length - 1 ? Colors.accent : Colors.purple + "66"}
          />
        );
      })}
    </Svg>
  );
}

function ChannelBars({ segments }: { segments: { value: number; color: string; label: string }[] }) {
  return (
    <View style={{ gap: 10, marginTop: 4 }}>
      {segments.map((seg) => (
        <View key={seg.label}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 5 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: seg.color }} />
              <Text style={styles.legendLabel}>{seg.label}</Text>
            </View>
            <Text style={[styles.legendValue, { color: seg.color }]}>{seg.value}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${seg.value}%`, backgroundColor: seg.color }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const CHANNEL_DATA = [
  { value: 42, color: Colors.accent, label: "Organic Search" },
  { value: 28, color: Colors.purple, label: "Social Media" },
  { value: 18, color: Colors.gold, label: "Paid Ads" },
  { value: 12, color: Colors.coral, label: "Email" },
];

const TOP_PRODUCTS = [
  { name: "Premium Subscription", revenue: "€4,280", units: 87 },
  { name: "Starter Pack", revenue: "€2,100", units: 210 },
  { name: "Consulting Session", revenue: "€1,800", units: 36 },
  { name: "AI Report Template", revenue: "€960", units: 192 },
  { name: "White-label License", revenue: "€750", units: 3 },
];

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [period, setPeriod] = useState<Period>("30d");

  const kpis = [
    { label: "Revenue", value: "€47,240", change: "+23%", positive: true, icon: "trending-up", color: Colors.accent },
    { label: "Orders", value: "1,847", change: "+15%", positive: true, icon: "cube-outline", color: Colors.purple },
    { label: "New Clients", value: "342", change: "+8%", positive: true, icon: "people", color: Colors.gold },
    { label: "Retention", value: "72%", change: "-3%", positive: false, icon: "refresh", color: Colors.coral },
    { label: "Avg. Cart", value: "€25.6", change: "+5%", positive: true, icon: "cart", color: Colors.accent },
    { label: "NPS Score", value: "68", change: "+12", positive: true, icon: "star", color: Colors.gold },
  ];

  const displayTabBarHeight = isLiquidGlassAvailable() ? 0 : tabBarHeight;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Analytics</Text>
          <Text style={styles.headerSub}>Business performance overview</Text>
        </View>
        <Pressable style={styles.exportBtn} onPress={() => Haptics.selectionAsync()}>
          <Ionicons name="download" size={16} color={Colors.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.periodRow}>
        {PERIODS.map((p) => (
          <Pressable
            key={p.key}
            style={[styles.periodBtn, period === p.key && styles.periodBtnActive]}
            onPress={() => { setPeriod(p.key); Haptics.selectionAsync(); }}
          >
            <Text style={[styles.periodText, period === p.key && styles.periodTextActive]}>
              {p.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: displayTabBarHeight + 24,
          gap: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.kpiGrid}>
          {kpis.map((kpi) => (
            <View key={kpi.label} style={styles.kpiCard}>
              <View style={[styles.kpiIcon, { backgroundColor: kpi.color + "22" }]}>
                <Ionicons name={kpi.icon as any} size={16} color={kpi.color} />
              </View>
              <Text style={styles.kpiValue}>{kpi.value}</Text>
              <Text style={styles.kpiLabel}>{kpi.label}</Text>
              <View style={styles.kpiChangeRow}>
                <Ionicons
                  name={kpi.positive ? "arrow-up" : "arrow-down"}
                  size={10}
                  color={kpi.positive ? Colors.accent : Colors.coral}
                />
                <Text style={[styles.kpiChange, { color: kpi.positive ? Colors.accent : Colors.coral }]}>
                  {kpi.change}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Revenue Trend</Text>
            <View style={styles.chartBadge}>
              <Text style={styles.chartBadgeText}>
                €{(REVENUE_DATA[period][REVENUE_DATA[period].length - 1] / 1000).toFixed(0)}k
              </Text>
            </View>
          </View>
          <LineChart data={REVENUE_DATA[period]} period={period} />
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Monthly Volume</Text>
          <View style={{ marginTop: 12 }}>
            <BarChart data={[65, 72, 58, 89, 76, 94, 88, 100, 82, 110, 95, 120]} />
          </View>
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Acquisition Channels</Text>
          <ChannelBars segments={CHANNEL_DATA} />
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Top Products</Text>
          {TOP_PRODUCTS.map((p, i) => (
            <View key={p.name} style={styles.topProductRow}>
              <View style={styles.topProductRank}>
                <Text style={styles.topProductRankText}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.topProductName}>{p.name}</Text>
                <Text style={styles.topProductUnits}>{p.units} units sold</Text>
              </View>
              <Text style={styles.topProductRevenue}>{p.revenue}</Text>
            </View>
          ))}
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Chatbot Performance</Text>
          <View style={{ gap: 12, marginTop: 8 }}>
            {[
              { label: "Messages Handled", value: "14,820", pct: 87, color: Colors.accent },
              { label: "Auto-Resolved", value: "12,893", pct: 74, color: Colors.purple },
              { label: "Avg. Response Time", value: "< 2s", pct: 95, color: Colors.gold },
            ].map((stat) => (
              <View key={stat.label}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                  <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
                </View>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${stat.pct}%`, backgroundColor: stat.color }]} />
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgPrimary },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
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
  exportBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.bgCard,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    marginTop: 4,
  },
  periodRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 16,
  },
  periodBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
  },
  periodBtnActive: {
    backgroundColor: Colors.accentDim,
    borderColor: Colors.accent + "44",
  },
  periodText: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  periodTextActive: { color: Colors.accent },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  kpiCard: {
    width: "31%",
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    padding: 12,
    gap: 4,
  },
  kpiIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  kpiValue: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 16,
    color: Colors.textPrimary,
  },
  kpiLabel: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 11,
    color: Colors.textSecondary,
  },
  kpiChangeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  kpiChange: {
    fontFamily: "DM_Sans_700Bold",
    fontSize: 10,
  },
  chartCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.bgCardBorder,
    padding: 16,
  },
  chartHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  chartTitle: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    fontSize: 15,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  chartBadge: {
    backgroundColor: Colors.accentDim,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
  },
  chartBadgeText: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 13,
    color: Colors.accent,
  },
  legendLabel: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  legendValue: {
    fontFamily: "DM_Sans_700Bold",
    fontSize: 13,
  },
  topProductRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.bgCardBorder,
  },
  topProductRank: {
    width: 24,
    height: 24,
    borderRadius: 7,
    backgroundColor: Colors.accentDim,
    alignItems: "center",
    justifyContent: "center",
  },
  topProductRankText: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 12,
    color: Colors.accent,
  },
  topProductName: {
    fontFamily: "DM_Sans_500Medium",
    fontSize: 13,
    color: Colors.textPrimary,
  },
  topProductUnits: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 11,
    color: Colors.textSecondary,
  },
  topProductRevenue: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 14,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontFamily: "DM_Sans_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  statValue: {
    fontFamily: "SpaceGrotesk_700Bold",
    fontSize: 13,
  },
  progressBar: {
    height: 6,
    backgroundColor: Colors.bgCardBorder,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
});
