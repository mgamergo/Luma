import type { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

export type IoniconsName = ComponentProps<typeof Ionicons>["name"];

export interface Module {
  id: string;
  label: string;
  icon: IoniconsName;
  route: string;
  color: string;
  description: string;
}

export const MODULES: Module[] = [
  {
    id: "macro",
    label: "Macros",
    icon: "flame-outline",
    route: "/macro",
    color: "#FF6B6B",
    description: "Calories & nutrition",
  },
  {
    id: "workout",
    label: "Workout",
    icon: "barbell-outline",
    route: "/workout",
    color: "#4ECDC4",
    description: "Strength training",
  },
  {
    id: "steps",
    label: "Steps",
    icon: "footsteps-outline",
    route: "/steps",
    color: "#38BDF8",
    description: "Daily step goal",
  },
  {
    id: "water",
    label: "Water",
    icon: "water-outline",
    route: "/water",
    color: "#67E8F9",
    description: "Hydration tracker",
  },
  {
    id: "skincare",
    label: "Skincare",
    icon: "sparkles-outline",
    route: "/skincare",
    color: "#FCD34D",
    description: "Routine & skin log",
  },
  {
    id: "dsa",
    label: "DSA",
    icon: "code-slash-outline",
    route: "/dsa",
    color: "#C084FC",
    description: "LeetCode & GFG",
  },
  {
    id: "study",
    label: "Study",
    icon: "book-outline",
    route: "/study",
    color: "#FB923C",
    description: "Learning journal",
  },
  {
    id: "strava",
    label: "Strava",
    icon: "bicycle-outline",
    route: "/(tabs)/strava",
    color: "#FC4C02",
    description: "Runs & activities",
  },
] as const;

export type ModuleId = (typeof MODULES)[number]["id"];
