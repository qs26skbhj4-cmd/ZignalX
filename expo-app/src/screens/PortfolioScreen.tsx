import { useQuery } from "@tanstack/react-query";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { apiGet } from "../api/client";
import { colors, spacing, radius } from "../theme";

export default function PortfolioScreen() {
  const { data: user } = useQuery({
    queryKey: ["/api/user"],
    queryFn: () => apiGet<any>("/api/user"),
  });

  const { data: assets = [], isLoading, refetch } = useQuery({
    queryKey: ["/api/portfolio"],
    queryFn: () => apiGet<any[]>("/api/portfolio"),
    enabled: !!user,
  });

  const totalValue = assets.reduce((sum: number, a: any) => sum + Number(a.currentValue ?? 0), 0);
  const annualEarnings = totalValue * 0.12;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} tintColor={colors.emerald} />}
    >
      <Text style={styles.pageTitle}>Portfolio</Text>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Total Value</Text>
        <Text style={styles.summaryValue}>${totalValue.toLocaleString()}</Text>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryItemLabel}>Annual Est.</Text>
            <Text style={styles.summaryItemValue}>${annualEarnings.toFixed(0)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryItemLabel}>Assets</Text>
            <Text style={styles.summaryItemValue}>{assets.length}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryItemLabel}>Avg APY</Text>
            <Text style={[styles.summaryItemValue, { color: colors.emerald }]}>12%</Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Holdings</Text>

      {isLoading ? (
        <ActivityIndicator color={colors.emerald} />
      ) : assets.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="pie-chart-outline" size={40} color={colors.textDim} />
          <Text style={styles.emptyTitle}>No assets yet</Text>
          <Text style={styles.emptyText}>
            Approve AI suggestions from the Dashboard to start building your portfolio.
          </Text>
        </View>
      ) : (
        assets.map((asset: any) => (
          <View key={asset.id} style={styles.assetRow}>
            <View style={styles.assetIcon}>
              <Text style={styles.assetIconText}>
                {(asset.symbol ?? "?")[0].toUpperCase()}
              </Text>
            </View>
            <View style={styles.assetInfo}>
              <Text style={styles.assetSymbol}>{asset.symbol}</Text>
              <Text style={styles.assetName}>{asset.name}</Text>
            </View>
            <View style={styles.assetValues}>
              <Text style={styles.assetValue}>
                ${Number(asset.currentValue ?? 0).toLocaleString()}
              </Text>
              <Text style={[
                styles.assetChange,
                { color: Number(asset.change ?? 0) >= 0 ? colors.emerald : colors.red }
              ]}>
                {Number(asset.change ?? 0) >= 0 ? "+" : ""}{asset.change ?? "0"}%
              </Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, paddingBottom: 100, gap: spacing.md },
  pageTitle: { color: colors.text, fontSize: 24, fontWeight: "800" },
  summaryCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  summaryLabel: { color: colors.textMuted, fontSize: 13 },
  summaryValue: { color: colors.emerald, fontSize: 36, fontWeight: "800" },
  divider: { height: 1, backgroundColor: colors.borderDim },
  summaryRow: { flexDirection: "row" },
  summaryItem: { flex: 1, alignItems: "center", gap: 2 },
  summaryItemLabel: { color: colors.textMuted, fontSize: 11 },
  summaryItemValue: { color: colors.text, fontSize: 16, fontWeight: "700" },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: "700" },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.sm,
  },
  emptyTitle: { color: colors.text, fontSize: 16, fontWeight: "700" },
  emptyText: { color: colors.textMuted, textAlign: "center", fontSize: 13, lineHeight: 18 },
  assetRow: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderDim,
  },
  assetIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.emeraldFaint,
    justifyContent: "center",
    alignItems: "center",
  },
  assetIconText: { color: colors.emerald, fontWeight: "700", fontSize: 16 },
  assetInfo: { flex: 1, gap: 2 },
  assetSymbol: { color: colors.text, fontWeight: "700", fontSize: 15 },
  assetName: { color: colors.textMuted, fontSize: 12 },
  assetValues: { alignItems: "flex-end", gap: 2 },
  assetValue: { color: colors.text, fontWeight: "700", fontSize: 15 },
  assetChange: { fontSize: 12, fontWeight: "600" },
});
