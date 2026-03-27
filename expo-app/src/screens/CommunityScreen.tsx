import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { apiGet, apiPost } from "../api/client";
import { colors, spacing, radius } from "../theme";

export default function CommunityScreen() {
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["/api/user"],
    queryFn: () => apiGet<any>("/api/user"),
  });

  const { data: proposals = [], isLoading, refetch } = useQuery({
    queryKey: ["/api/proposals"],
    queryFn: () => apiGet<any[]>("/api/proposals"),
    enabled: !!user,
  });

  const { data: leaderboard = [] } = useQuery({
    queryKey: ["/api/leaderboard"],
    queryFn: () => apiGet<any[]>("/api/leaderboard"),
    enabled: !!user,
  });

  const voteMutation = useMutation({
    mutationFn: ({ proposalId, vote }: { proposalId: number; vote: "for" | "against" }) =>
      apiPost("/api/vote", { proposalId, vote }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      Alert.alert("Voted!", "Your vote has been recorded.");
    },
    onError: (err: any) => Alert.alert("Error", err.message),
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} tintColor={colors.emerald} />}
    >
      <Text style={styles.pageTitle}>Community</Text>

      <View style={styles.infoCard}>
        <Ionicons name="megaphone-outline" size={20} color={colors.emerald} />
        <Text style={styles.infoText}>
          Vote on platform proposals. Your portfolio value determines your voting weight.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Active Proposals</Text>

      {isLoading ? (
        <ActivityIndicator color={colors.emerald} />
      ) : proposals.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No active proposals right now.</Text>
        </View>
      ) : (
        proposals.slice(0, 10).map((p: any) => {
          const total = (p.votesFor ?? 0) + (p.votesAgainst ?? 0);
          const forPct = total > 0 ? Math.round((p.votesFor / total) * 100) : 50;
          return (
            <View key={p.id} style={styles.proposalCard}>
              <Text style={styles.proposalTitle}>{p.title}</Text>
              <Text style={styles.proposalDesc}>{p.description}</Text>

              <View style={styles.voteBar}>
                <View style={[styles.voteBarFor, { flex: forPct }]} />
                <View style={[styles.voteBarAgainst, { flex: 100 - forPct }]} />
              </View>
              <View style={styles.voteStats}>
                <Text style={styles.voteStatFor}>{p.votesFor ?? 0} For</Text>
                <Text style={styles.voteStatAgainst}>{p.votesAgainst ?? 0} Against</Text>
              </View>

              <View style={styles.voteButtons}>
                <TouchableOpacity
                  style={styles.voteForBtn}
                  onPress={() => voteMutation.mutate({ proposalId: p.id, vote: "for" })}
                  disabled={voteMutation.isPending}
                >
                  <Ionicons name="thumbs-up-outline" size={16} color="#000" />
                  <Text style={styles.voteBtnText}>For</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.voteAgainstBtn}
                  onPress={() => voteMutation.mutate({ proposalId: p.id, vote: "against" })}
                  disabled={voteMutation.isPending}
                >
                  <Ionicons name="thumbs-down-outline" size={16} color={colors.text} />
                  <Text style={[styles.voteBtnText, { color: colors.text }]}>Against</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })
      )}

      <Text style={styles.sectionTitle}>Top Voters</Text>
      {leaderboard.slice(0, 5).map((u: any, i: number) => (
        <View key={u.id} style={styles.leaderRow}>
          <Text style={styles.leaderRank}>#{i + 1}</Text>
          <View style={styles.leaderInfo}>
            <Text style={styles.leaderName}>{u.username}</Text>
            <Text style={styles.leaderVotes}>{u.totalVotes ?? 0} votes</Text>
          </View>
          {i === 0 && <Ionicons name="trophy" size={18} color={colors.yellow} />}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, paddingBottom: 100, gap: spacing.md },
  pageTitle: { color: colors.text, fontSize: 24, fontWeight: "800" },
  infoCard: {
    backgroundColor: colors.emeraldFaint,
    borderRadius: radius.md,
    padding: spacing.md,
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoText: { color: colors.text, fontSize: 13, lineHeight: 18, flex: 1 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: "700" },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.xl,
    alignItems: "center",
  },
  emptyText: { color: colors.textMuted },
  proposalCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderDim,
  },
  proposalTitle: { color: colors.text, fontWeight: "700", fontSize: 15 },
  proposalDesc: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  voteBar: { flexDirection: "row", height: 6, borderRadius: 3, overflow: "hidden", backgroundColor: colors.cardAlt },
  voteBarFor: { backgroundColor: colors.emerald },
  voteBarAgainst: { backgroundColor: colors.red },
  voteStats: { flexDirection: "row", justifyContent: "space-between" },
  voteStatFor: { color: colors.emerald, fontSize: 12, fontWeight: "600" },
  voteStatAgainst: { color: colors.red, fontSize: 12, fontWeight: "600" },
  voteButtons: { flexDirection: "row", gap: spacing.sm },
  voteForBtn: {
    flex: 1,
    backgroundColor: colors.emerald,
    borderRadius: radius.md,
    padding: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  voteAgainstBtn: {
    flex: 1,
    backgroundColor: colors.cardAlt,
    borderRadius: radius.md,
    padding: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.borderDim,
  },
  voteBtnText: { color: "#000", fontWeight: "700", fontSize: 14 },
  leaderRow: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderDim,
  },
  leaderRank: { color: colors.textMuted, fontWeight: "700", fontSize: 16, width: 28 },
  leaderInfo: { flex: 1 },
  leaderName: { color: colors.text, fontWeight: "600" },
  leaderVotes: { color: colors.textMuted, fontSize: 12 },
});
