import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { api } from "@/convex/_generated/api";
import { Colors } from "@/constants/theme";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const PLATFORMS = ["LeetCode", "GFG", "CodeForces", "HackerRank", "Other"];
const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const STATUSES = ["todo", "attempted", "solved"];

export default function DSADashboard() {
  const { user } = useCurrentUser();
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState("LeetCode");
  const [difficulty, setDifficulty] = useState("Medium");
  const [status, setStatus] = useState("solved");
  const [problemLink, setProblemLink] = useState("");
  const [notes, setNotes] = useState("");

  const problems = useQuery(
    api.dsa.dsa.getAll,
    user?._id ? { userId: user._id } : "skip",
  );

  const addProblem = useMutation(api.dsa.dsa.addProblem);
  const deleteProblem = useMutation(api.dsa.dsa.deleteProblem);
  const updateStatus = useMutation(api.dsa.dsa.updateStatus);

  const stats = {
    total: (problems ?? []).length,
    solved: (problems ?? []).filter((p) => p.status === "solved").length,
    attempted: (problems ?? []).filter((p) => p.status === "attempted").length,
    todo: (problems ?? []).filter((p) => p.status === "todo").length,
  };

  const difficultyStats = {
    easy: (problems ?? []).filter((p) => p.difficulty === "easy" || p.difficulty === "Easy").length,
    medium: (problems ?? []).filter((p) => p.difficulty === "medium" || p.difficulty === "Medium").length,
    hard: (problems ?? []).filter((p) => p.difficulty === "hard" || p.difficulty === "Hard").length,
  };

  const resetForm = () => {
    setTitle("");
    setPlatform("LeetCode");
    setDifficulty("Medium");
    setStatus("solved");
    setProblemLink("");
    setNotes("");
  };

  const handleAddProblem = async () => {
    if (!user?._id || !title.trim()) {
      Alert.alert("Error", "Please enter a problem title");
      return;
    }
    try {
      await addProblem({
        userId: user._id,
        title: title.trim(),
        platform: platform.toLowerCase(),
        difficulty: difficulty.toLowerCase(),
        status,
        problemLink: problemLink.trim() || `https://${platform.toLowerCase()}.com`,
        notes: notes.trim() || undefined,
      });
      setShowForm(false);
      resetForm();
    } catch {
      Alert.alert("Error", "Failed to add problem");
    }
  };

  const handleDeleteProblem = (problemId: any) => {
    Alert.alert("Delete Problem", "Remove this problem?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteProblem({ problemId }) },
    ]);
  };

  const cycleStatus = async (problemId: any, currentStatus: string) => {
    const next = currentStatus === "todo" ? "attempted" : currentStatus === "attempted" ? "solved" : "todo";
    await updateStatus({ problemId, status: next });
  };

  const statusColor = (s: string) =>
    s === "solved" ? "#4ade80" : s === "attempted" ? "#fbbf24" : "#9898b0";

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="DSA Tracker" subtitle="LeetCode & GFG progress" />

      <ScrollView className="flex-1 px-6">
        {/* Stats Grid */}
        <View className="flex-row gap-3 mb-4">
          {[
            { label: "Total", value: stats.total, color: "#DDA0DD" },
            { label: "Solved", value: stats.solved, color: "#4ade80" },
            { label: "Attempted", value: stats.attempted, color: "#fbbf24" },
            { label: "Todo", value: stats.todo, color: "#9898b0" },
          ].map((stat) => (
            <View key={stat.label} className="flex-1 bg-surface rounded-xl p-3 border border-border items-center">
              <Text style={{ color: stat.color }} className="text-xl font-bold">{stat.value}</Text>
              <Text className="text-text-muted text-xs mt-1">{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Difficulty Breakdown */}
        <View className="flex-row gap-3 mb-6">
          {[
            { label: "Easy", value: difficultyStats.easy, color: "#4ade80" },
            { label: "Medium", value: difficultyStats.medium, color: "#fbbf24" },
            { label: "Hard", value: difficultyStats.hard, color: "#ef4444" },
          ].map((d) => (
            <View key={d.label} className="flex-1 bg-surface rounded-xl p-3 border border-border items-center">
              <Text style={{ color: d.color }} className="text-lg font-bold">{d.value}</Text>
              <Text className="text-text-muted text-xs mt-1">{d.label}</Text>
            </View>
          ))}
        </View>

        {/* Problems List */}
        <Text className="text-text font-bold text-base mb-3">Problems</Text>
        {(problems ?? []).length === 0 ? (
          <View className="bg-surface rounded-2xl p-6 border border-border items-center">
            <Ionicons name="code-slash" size={32} color={Colors.accent.dsa} />
            <Text className="text-text-secondary mt-3">No problems tracked yet. Add your first one!</Text>
          </View>
        ) : (
          (problems ?? []).slice(0, 30).map((problem) => (
            <TouchableOpacity
              key={problem._id}
              className="bg-surface rounded-xl p-4 mb-2 border border-border"
              onPress={() => cycleStatus(problem._id, problem.status)}
              onLongPress={() => handleDeleteProblem(problem._id)}
              activeOpacity={0.7}
            >
              <View className="flex-row justify-between items-start">
                <View className="flex-1 mr-3">
                  <Text className="text-text font-bold">{problem.title}</Text>
                  <Text className="text-text-muted text-xs mt-1">
                    {problem.platform.toUpperCase()}
                    {problem.difficulty ? ` · ${problem.difficulty}` : ""}
                  </Text>
                </View>
                <View className="px-2 py-1 rounded-md" style={{ backgroundColor: statusColor(problem.status) + "20" }}>
                  <Text className="text-xs font-bold" style={{ color: statusColor(problem.status) }}>
                    {problem.status}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}

        <TouchableOpacity
          className="bg-accent-dsa/10 border border-accent-dsa/30 rounded-2xl py-4 items-center mt-4 mb-8"
          activeOpacity={0.7}
          onPress={() => setShowForm(true)}
        >
          <Text className="text-accent-dsa font-bold text-base">+ Add Problem</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Add Problem Modal */}
      <Modal visible={showForm} animationType="slide" transparent onRequestClose={() => setShowForm(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end">
          <TouchableOpacity className="flex-1" activeOpacity={1} onPress={() => setShowForm(false)} />
          <View className="bg-surface rounded-t-3xl border-t border-border px-6 pt-6 pb-10">
            <View className="flex-row justify-between items-center mb-5">
              <Text className="text-text text-lg font-bold">Add Problem</Text>
              <TouchableOpacity onPress={() => setShowForm(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="Problem title"
              placeholderTextColor={Colors.textMuted}
              value={title}
              onChangeText={setTitle}
              className="bg-background text-text rounded-xl px-4 py-3 mb-3 border border-border"
            />

            <TextInput
              placeholder="Problem link (optional)"
              placeholderTextColor={Colors.textMuted}
              value={problemLink}
              onChangeText={setProblemLink}
              className="bg-background text-text rounded-xl px-4 py-3 mb-3 border border-border"
              autoCapitalize="none"
            />

            <Text className="text-text-secondary text-xs mb-2 ml-1">Platform</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
              {PLATFORMS.map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => setPlatform(p)}
                  className={`px-4 py-2 rounded-lg mr-2 border ${platform === p ? "bg-accent-dsa/20 border-accent-dsa/50" : "bg-background border-border"}`}
                >
                  <Text className={`text-sm font-medium ${platform === p ? "text-accent-dsa" : "text-text-secondary"}`}>{p}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text className="text-text-secondary text-xs mb-2 ml-1">Difficulty</Text>
            <View className="flex-row gap-2 mb-3">
              {DIFFICULTIES.map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => setDifficulty(d)}
                  className={`flex-1 py-2 rounded-lg border items-center ${difficulty === d ? "bg-accent-dsa/20 border-accent-dsa/50" : "bg-background border-border"}`}
                >
                  <Text className={`text-sm font-medium ${difficulty === d ? "text-accent-dsa" : "text-text-secondary"}`}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text className="text-text-secondary text-xs mb-2 ml-1">Status</Text>
            <View className="flex-row gap-2 mb-3">
              {STATUSES.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => setStatus(s)}
                  className={`flex-1 py-2 rounded-lg border items-center ${status === s ? "bg-accent-dsa/20 border-accent-dsa/50" : "bg-background border-border"}`}
                >
                  <Text className={`text-sm font-medium ${status === s ? "text-accent-dsa" : "text-text-secondary"}`}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              placeholder="Notes (optional)"
              placeholderTextColor={Colors.textMuted}
              value={notes}
              onChangeText={setNotes}
              className="bg-background text-text rounded-xl px-4 py-3 mb-5 border border-border"
              multiline
            />

            <TouchableOpacity onPress={handleAddProblem} className="bg-accent-dsa rounded-xl py-4 items-center" activeOpacity={0.8}>
              <Text className="text-white font-bold text-base">Add Problem</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
