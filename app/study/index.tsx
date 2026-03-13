import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { api } from "@/convex/_generated/api";
import { Colors } from "@/constants/theme";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "expo-router";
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

const CATEGORIES = ["DSA", "System Design", "Web Dev", "Mobile", "AI/ML", "DevOps", "Math", "Other"];

export default function StudyDashboard() {
  const { user } = useCurrentUser();
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [showLogForm, setShowLogForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<any>(null);

  // Create topic form
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Web Dev");
  const [description, setDescription] = useState("");

  // Log form
  const [logSummary, setLogSummary] = useState("");
  const [logDuration, setLogDuration] = useState("");

  const topics = useQuery(
    api.study.study.getTopics,
    user?._id ? { userId: user._id } : "skip",
  );

  const createTopic = useMutation(api.study.study.createTopic);
  const addLog = useMutation(api.study.study.addLog);
  const updateTopicStatus = useMutation(api.study.study.updateTopicStatus);

  const activeTopics = (topics ?? []).filter((t) => t.status === "active");
  const completedTopics = (topics ?? []).filter((t) => t.status === "completed");
  const totalHours = (topics ?? []).reduce((sum, t) => sum + (t.totalMinutes ?? 0) / 60, 0);

  const resetForm = () => {
    setTitle("");
    setCategory("Web Dev");
    setDescription("");
  };

  const handleCreateTopic = async () => {
    if (!user?._id || !title.trim()) {
      Alert.alert("Error", "Please enter a topic title");
      return;
    }
    try {
      await createTopic({
        userId: user._id,
        title: title.trim(),
        category,
        description: description.trim() || undefined,
      });
      setShowForm(false);
      resetForm();
    } catch {
      Alert.alert("Error", "Failed to create topic");
    }
  };

  const handleLogStudy = async () => {
    if (!user?._id || !selectedTopic || !logSummary.trim()) {
      Alert.alert("Error", "Please enter a summary");
      return;
    }
    try {
      await addLog({
        userId: user._id,
        topicId: selectedTopic._id,
        date: new Date().toISOString().split("T")[0],
        summary: logSummary.trim(),
        durationMinutes: Number(logDuration) || undefined,
      });
      setShowLogForm(false);
      setLogSummary("");
      setLogDuration("");
      setSelectedTopic(null);
    } catch {
      Alert.alert("Error", "Failed to log study session");
    }
  };

  const handleCompleteTopic = (topicId: any) => {
    Alert.alert("Complete Topic", "Mark this topic as completed?", [
      { text: "Cancel", style: "cancel" },
      { text: "Complete", onPress: () => updateTopicStatus({ topicId, status: "completed" }) },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScreenHeader title="Study" subtitle="Learning journal" />

      <ScrollView className="flex-1 px-6">
        {/* Stats */}
        <View className="flex-row gap-3 mb-6">
          <View className="flex-1 bg-surface rounded-xl p-4 border border-border items-center">
            <Text className="text-accent-study text-2xl font-bold">{activeTopics.length}</Text>
            <Text className="text-text-muted text-xs mt-1">Active</Text>
          </View>
          <View className="flex-1 bg-surface rounded-xl p-4 border border-border items-center">
            <Text className="text-green-400 text-2xl font-bold">{completedTopics.length}</Text>
            <Text className="text-text-muted text-xs mt-1">Completed</Text>
          </View>
          <View className="flex-1 bg-surface rounded-xl p-4 border border-border items-center">
            <Text className="text-primary-light text-2xl font-bold">{totalHours.toFixed(1)}h</Text>
            <Text className="text-text-muted text-xs mt-1">Total</Text>
          </View>
        </View>

        {/* Active Topics */}
        <Text className="text-text font-bold text-base mb-3">Active Topics</Text>
        {activeTopics.length === 0 ? (
          <View className="bg-surface rounded-2xl p-6 border border-border items-center">
            <Ionicons name="book" size={32} color={Colors.accent.study} />
            <Text className="text-text-secondary mt-3">No active study topics. Create one to start tracking!</Text>
          </View>
        ) : (
          activeTopics.map((topic) => (
            <TouchableOpacity
              key={topic._id}
              className="bg-surface rounded-xl p-4 mb-2 border border-border"
              onPress={() => { setSelectedTopic(topic); setShowLogForm(true); }}
              onLongPress={() => handleCompleteTopic(topic._id)}
              activeOpacity={0.7}
            >
              <View className="flex-row justify-between items-start">
                <View className="flex-1">
                  <Text className="text-text font-bold">{topic.title}</Text>
                  {topic.category ? (
                    <Text className="text-text-muted text-xs mt-1">{topic.category}</Text>
                  ) : null}
                </View>
                <View className="items-end">
                  <Text className="text-accent-study font-bold text-sm">
                    {((topic.totalMinutes ?? 0) / 60).toFixed(1)}h
                  </Text>
                  <Text className="text-text-muted text-[10px] mt-0.5">tap to log</Text>
                </View>
              </View>
              {topic.description ? (
                <Text className="text-text-secondary text-xs mt-2" numberOfLines={2}>{topic.description}</Text>
              ) : null}
            </TouchableOpacity>
          ))
        )}

        {/* Completed */}
        {completedTopics.length > 0 ? (
          <>
            <Text className="text-text font-bold text-base mb-3 mt-6">Completed</Text>
            {completedTopics.map((topic) => (
              <View key={topic._id} className="bg-surface rounded-xl p-4 mb-2 border border-green-500/20">
                <View className="flex-row justify-between items-center">
                  <Text className="text-text font-bold">{topic.title}</Text>
                  <Text className="text-green-400 text-xs font-bold">✓ Done</Text>
                </View>
              </View>
            ))}
          </>
        ) : null}

        <TouchableOpacity
          className="bg-accent-study/10 border border-accent-study/30 rounded-2xl py-4 items-center mt-4 mb-8"
          activeOpacity={0.7}
          onPress={() => setShowForm(true)}
        >
          <Text className="text-accent-study font-bold text-base">+ New Topic</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Create Topic Modal */}
      <Modal visible={showForm} animationType="slide" transparent onRequestClose={() => setShowForm(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end">
          <TouchableOpacity className="flex-1" activeOpacity={1} onPress={() => setShowForm(false)} />
          <View className="bg-surface rounded-t-3xl border-t border-border px-6 pt-6 pb-10">
            <View className="flex-row justify-between items-center mb-5">
              <Text className="text-text text-lg font-bold">New Topic</Text>
              <TouchableOpacity onPress={() => setShowForm(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="Topic title"
              placeholderTextColor={Colors.textMuted}
              value={title}
              onChangeText={setTitle}
              className="bg-background text-text rounded-xl px-4 py-3 mb-3 border border-border"
            />

            <Text className="text-text-secondary text-xs mb-2 ml-1">Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
              {CATEGORIES.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setCategory(c)}
                  className={`px-4 py-2 rounded-lg mr-2 border ${category === c ? "bg-accent-study/20 border-accent-study/50" : "bg-background border-border"}`}
                >
                  <Text className={`text-sm font-medium ${category === c ? "text-accent-study" : "text-text-secondary"}`}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TextInput
              placeholder="Description (optional)"
              placeholderTextColor={Colors.textMuted}
              value={description}
              onChangeText={setDescription}
              className="bg-background text-text rounded-xl px-4 py-3 mb-5 border border-border"
              multiline
            />

            <TouchableOpacity onPress={handleCreateTopic} className="bg-accent-study rounded-xl py-4 items-center" activeOpacity={0.8}>
              <Text className="text-white font-bold text-base">Create Topic</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Log Study Modal */}
      <Modal visible={showLogForm} animationType="slide" transparent onRequestClose={() => setShowLogForm(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1 justify-end">
          <TouchableOpacity className="flex-1" activeOpacity={1} onPress={() => setShowLogForm(false)} />
          <View className="bg-surface rounded-t-3xl border-t border-border px-6 pt-6 pb-10">
            <View className="flex-row justify-between items-center mb-5">
              <Text className="text-text text-lg font-bold">Log Study — {selectedTopic?.title}</Text>
              <TouchableOpacity onPress={() => setShowLogForm(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="What did you study?"
              placeholderTextColor={Colors.textMuted}
              value={logSummary}
              onChangeText={setLogSummary}
              className="bg-background text-text rounded-xl px-4 py-3 mb-3 border border-border"
              multiline
            />

            <TextInput
              placeholder="Duration in minutes (optional)"
              placeholderTextColor={Colors.textMuted}
              value={logDuration}
              onChangeText={setLogDuration}
              keyboardType="numeric"
              className="bg-background text-text rounded-xl px-4 py-3 mb-5 border border-border"
            />

            <TouchableOpacity onPress={handleLogStudy} className="bg-accent-study rounded-xl py-4 items-center" activeOpacity={0.8}>
              <Text className="text-white font-bold text-base">Log Session</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
