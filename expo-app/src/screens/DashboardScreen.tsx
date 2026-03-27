import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { apiGet, apiPost, clearSession } from "../api/client";
import { colors, spacing, radius } from "../theme";

export default function DashboardScreen() {
  const queryClient = useQueryClient();

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["/api/user"],
    queryFn: () => apiGet<any>("/api/user"),
  });

  const { data: suggestions = [], isLoading: sugLoading, refetch } = useQuery({
    queryKey: ["/api/suggestions"],
    queryFn: () => apiGet<any[]>("/api/suggestions"),
    enabled: !!user,
  });

  const { data: market } = useQuery({
    queryKey: ["/api/market"],
    queryFn: () => apiGet<any>("/api/market"),
    enabled: !!user,
    refetchInterval: 60000,
  });

  const approveMutation = useMutation({
    mutationFn: (suggestionId: number) =>
      apiPost("/api/execute-transaction", { suggestionId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/suggestions"] });
      Alert.alert("Success", "Transaction approved and portfolio updated!");
    },
    onError: (err: any) => Alert.alert("Error", err.message),
  });

  async function handleLogout() {
    await apiPost("/api/logout", {});
    await clearSession();
    queryClient.clear();
  }

  if (userLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.emerald} size="large" />
      </View>
    );
  }

  const moodEmoji = market?.mood?.includes("Bullish") ? "🚀" :
    market?.mood?.includes("Bearish") ? "🐻" : "😐";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} tintColor={colors.emerald} />}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.username}>{user?.username ?? "User"}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={22} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Ionicons name="wallet-outline" size={20} color={colors.emerald} />
          <Text style={styles.statValue}>
            ${Number(user?.portfolioValue ?? 0).toLocaleString()}
          </Text>
          <Text style={styles.statLabel}>Portfolio</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="trophy-outline" size={20} color={colors.yellow} />
          <Text style={styles.statValue}>{user?.tokenBalance ?? 0}</Text>
          <Text style={styles.statLabel}>Tokens</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="pulse-outline" size={20} color={colors.blue} />
          <Text style={styles.statValue}>{moodEmoji}</Text>
          <Text style={styles.statLabel}>Market</Text>
        </View>
      </View>

      {market?.mood && (
        <View style={styles.moodBanner}>
          <Text style={styles.moodText}>Market Mood: {market.mood}</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>AI Suggestions</Text>

      {sugLoading ? (
        <ActivityIndicator color={colors.emerald} style={{ marginTop: spacing.lg }} />
      ) : suggestions.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="bulb-outline" size={32} color={colors.textDim} />
          <Text style={styles.emptyText}>No suggestions yet. Check back soon.</Text>
        </View>
      ) : (
        suggestions.slice(0, 5).map((s: any) => (
          <View key={s.id} style={styles.suggestionCard}>
            <View style={styles.suggestionHeader}>
              <View style={[styles.badge, { backgroundColor: badgeColor(s.action) }]}>
                <Text style={styles.badgeText}>{s.action?.toUpperCase()}</Text>
              </View>
              <Text style={styles.assetName}>{s.asset}</Text>
              <Text style={styles.apy}>{s.expectedApy ?? "—"}% APY</Text>
            </View>
            <Text style={styles.suggestionReason}>{s.reason}</Text>
            <TouchableOpacity
              style={[styles.approveBtn, approveMutation.isPending && styles.btnDisabled]}
              onPress={() => approveMutation.mutate(s.id)}
              disabled={approveMutation.isPending}
            >
              <Text style={styles.approveBtnText}>Approve & Invest</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );
}

function badgeColor(action: string) {
  if (action === "stake") return "rgba(16,185,129,0.2)";
  if (action === "lend") return "rgba(59,130,246,0.2)";
  if (action === "provide_liquidity") return "rgba(139,92,246,0.2)";
  return "rgba(255,255,255,0.1)";
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, paddingBottom: 100, gap: spacing.md },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  greeting: { color: colors.textMuted, fontSize: 13 },
  username: { color: colors.text, fontSize: 22, fontWeight: "700" },
  logoutBtn: { padding: spacing.sm },
  statsRow: { flexDirection: "row", gap: spacing.sm },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: { color: colors.text, fontSize: 16, fontWeight: "700" },
  statLabel: { color: colors.textMuted, fontSize: 11 },
  moodBanner: {
    backgroundColor: colors.emeraldFaint,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  moodText: { color: colors.emerald, fontWeight: "600", textAlign: "center" },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: "700" },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.sm,
  },
  emptyText: { color: colors.textMuted, textAlign: "center" },
  suggestionCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderDim,
  },
  suggestionHeader: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full },
  badgeText: { fontSize: 10, fontWeight: "700", color: colors.text },
  assetName: { color: colors.text, fontWeight: "600", flex: 1 },
  apy: { color: colors.emerald, fontWeight: "700", fontSize: 13 },
  suggestionReason: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  approveBtn: {
    backgroundColor: colors.emerald,
    borderRadius: radius.md,
    padding: 12,
    alignItems: "center",
  },
  btnDisabled: { opacity: 0.5 },
  approveBtnText: { color: "#000", fontWeight: "700", fontSize: 14 },
});
