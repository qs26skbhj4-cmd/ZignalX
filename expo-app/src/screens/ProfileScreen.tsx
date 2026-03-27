import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { apiGet, apiPost, clearSession } from "../api/client";
import { colors, spacing, radius } from "../theme";

const RISK_COLORS: Record<string, string> = {
  safe: colors.emerald,
  balanced: colors.yellow,
  aggressive: colors.red,
};

export default function ProfileScreen() {
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/user"],
    queryFn: () => apiGet<any>("/api/user"),
  });

  const { data: rewards = [] } = useQuery({
    queryKey: ["/api/token-rewards"],
    queryFn: () => apiGet<any[]>("/api/token-rewards"),
    enabled: !!user,
  });

  const updateRiskMutation = useMutation({
    mutationFn: (riskProfile: string) =>
      apiPost("/api/user/risk-profile", { riskProfile }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      Alert.alert("Updated", "Risk profile updated successfully.");
    },
    onError: (err: any) => Alert.alert("Error", err.message),
  });

  async function handleLogout() {
    try {
      await apiPost("/api/logout", {});
    } catch {}
    await clearSession();
    queryClient.clear();
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.emerald} size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.pageTitle}>Profile</Text>

      <View style={styles.avatarCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.username ?? "U")[0].toUpperCase()}
          </Text>
        </View>
        <View style={styles.avatarInfo}>
          <Text style={styles.displayName}>{user?.username}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={[styles.riskBadge, { backgroundColor: `${RISK_COLORS[user?.riskProfile] ?? colors.emerald}22` }]}>
            <Text style={[styles.riskBadgeText, { color: RISK_COLORS[user?.riskProfile] ?? colors.emerald }]}>
              {(user?.riskProfile ?? "balanced").toUpperCase()} PROFILE
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.statsGrid}>
        {[
          { label: "Portfolio Value", value: `$${Number(user?.portfolioValue ?? 0).toLocaleString()}`, icon: "wallet-outline" },
          { label: "Token Balance", value: user?.tokenBalance ?? 0, icon: "flash-outline" },
          { label: "Total Votes", value: user?.totalVotes ?? 0, icon: "checkmark-circle-outline" },
          { label: "Rank", value: `#${user?.userRank ?? "—"}`, icon: "ribbon-outline" },
        ].map((stat) => (
          <View key={stat.label} style={styles.statCard}>
            <Ionicons name={stat.icon as any} size={20} color={colors.emerald} />
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Risk Profile</Text>
      <View style={styles.riskButtons}>
        {(["safe", "balanced", "aggressive"] as const).map((r) => (
          <TouchableOpacity
            key={r}
            style={[
              styles.riskBtn,
              user?.riskProfile === r && { borderColor: RISK_COLORS[r], backgroundColor: `${RISK_COLORS[r]}18` },
            ]}
            onPress={() => updateRiskMutation.mutate(r)}
          >
            <Text style={[styles.riskBtnText, user?.riskProfile === r && { color: RISK_COLORS[r] }]}>
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Recent Token Rewards</Text>
      {rewards.length === 0 ? (
        <Text style={styles.emptyText}>No rewards yet. Vote and connect wallets to earn tokens.</Text>
      ) : (
        rewards.slice(0, 5).map((r: any) => (
          <View key={r.id} style={styles.rewardRow}>
            <View style={styles.rewardIcon}>
              <Ionicons name="flash" size={16} color={colors.yellow} />
            </View>
            <View style={styles.rewardInfo}>
              <Text style={styles.rewardReason}>{r.reason}</Text>
            </View>
            <Text style={styles.rewardAmount}>+{r.amount} tokens</Text>
          </View>
        ))
      )}

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={18} color={colors.red} />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={styles.disclaimer}>
        Recommendations are for informational purposes only and not financial advice. Users are responsible for their own investment decisions.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, paddingBottom: 100, gap: spacing.md },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg },
  pageTitle: { color: colors.text, fontSize: 24, fontWeight: "800" },
  avatarCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.emeraldFaint,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.emerald,
  },
  avatarText: { color: colors.emerald, fontSize: 24, fontWeight: "800" },
  avatarInfo: { flex: 1, gap: 4 },
  displayName: { color: colors.text, fontSize: 18, fontWeight: "700" },
  email: { color: colors.textMuted, fontSize: 13 },
  riskBadge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full, marginTop: 4 },
  riskBadgeText: { fontSize: 10, fontWeight: "700" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  statCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: colors.borderDim,
  },
  statValue: { color: colors.text, fontSize: 18, fontWeight: "700" },
  statLabel: { color: colors.textMuted, fontSize: 11, textAlign: "center" },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: "700" },
  riskButtons: { flexDirection: "row", gap: spacing.sm },
  riskBtn: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.borderDim,
  },
  riskBtnText: { color: colors.textMuted, fontWeight: "600" },
  emptyText: { color: colors.textMuted, fontSize: 13 },
  rewardRow: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderDim,
  },
  rewardIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(245,158,11,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  rewardInfo: { flex: 1 },
  rewardReason: { color: colors.textMuted, fontSize: 13 },
  rewardAmount: { color: colors.yellow, fontWeight: "700", fontSize: 13 },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: "rgba(239,68,68,0.1)",
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.3)",
  },
  logoutText: { color: colors.red, fontWeight: "700", fontSize: 15 },
  disclaimer: { color: colors.textDim, fontSize: 11, textAlign: "center", lineHeight: 16 },
});
