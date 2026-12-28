import type { TaskPriority } from "./types";

export const TASK_CATEGORIES = [
  "Genel",
  "Kariyer",
  "Sağlık",
  "Öğrenim",
  "Kişisel",
  "Finans",
] as const;

export const TASK_PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: "yuksek", label: "Yüksek" },
  { value: "orta", label: "Orta" },
  { value: "dusuk", label: "Düşük" },
];

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  yuksek: "Yüksek",
  orta: "Orta",
  dusuk: "Düşük",
};

export const HABIT_EMOJIS = [
  "💧",
  "🏃",
  "📚",
  "🧘",
  "💪",
  "🥗",
  "😴",
  "✍️",
  "🎯",
  "🧠",
  "☀️",
  "🚭",
  "💻",
  "🎸",
  "🧹",
  "🙏",
];

export const HABIT_COLORS = [
  { value: "#6366f1", label: "İndigo" },
  { value: "#10b981", label: "Yeşil" },
  { value: "#0ea5e9", label: "Mavi" },
  { value: "#f59e0b", label: "Turuncu" },
  { value: "#f43f5e", label: "Kırmızı" },
  { value: "#d946ef", label: "Mor" },
  { value: "#84cc16", label: "Lime" },
  { value: "#14b8a6", label: "Turkuaz" },
];

export type WorkoutTypeInfo = {
  value: string;
  color: string;
  emoji: string;
};

export const WORKOUT_TYPES: WorkoutTypeInfo[] = [
  { value: "Güç", color: "#f97316", emoji: "🏋️" },
  { value: "Kardiyo", color: "#ef4444", emoji: "❤️" },
  { value: "HIIT", color: "#eab308", emoji: "⚡" },
  { value: "Koşu", color: "#06b6d4", emoji: "🏃" },
  { value: "Yürüyüş", color: "#22c55e", emoji: "🚶" },
  { value: "Bisiklet", color: "#3b82f6", emoji: "🚴" },
  { value: "Yüzme", color: "#0ea5e9", emoji: "🏊" },
  { value: "Esneme", color: "#a855f7", emoji: "🧘" },
  { value: "Diğer", color: "#94a3b8", emoji: "🎯" },
];

export const WORKOUT_INTENSITIES = ["Hafif", "Orta", "Yüksek"] as const;

export function workoutTypeInfo(type: string): WorkoutTypeInfo {
  return WORKOUT_TYPES.find((t) => t.value === type) ?? WORKOUT_TYPES[WORKOUT_TYPES.length - 1];
}

export const EXPENSE_CATEGORIES = [
  "Yemek",
  "Market",
  "Ulaşım",
  "Kira",
  "Faturalar",
  "Alışveriş",
  "Eğlence",
  "Sağlık",
  "Eğitim",
  "Spor",
  "Diğer",
] as const;

export const INCOME_CATEGORIES = [
  "Maaş",
  "Ek Gelir",
  "Yatırım",
  "Harçlık",
  "Diğer",
] as const;

export const GOAL_CATEGORIES = [
  "Kariyer",
  "Sağlık",
  "Finans",
  "Öğrenim",
  "Kişisel",
] as const;

export const NOTE_COLORS = [
  { value: "violet", label: "Mor", hex: "#8B5CF6" },
  { value: "blue", label: "Mavi", hex: "#3B82F6" },
  { value: "emerald", label: "Yeşil", hex: "#34D399" },
  { value: "amber", label: "Sarı", hex: "#FBBF24" },
  { value: "rose", label: "Kırmızı", hex: "#FB7185" },
  { value: "slate", label: "Gri", hex: "#94A3B8" },
] as const;

export function noteColorHex(value: string): string {
  return NOTE_COLORS.find((c) => c.value === value)?.hex ?? "#8B5CF6";
}

export const CHART_COLORS = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#f43f5e",
  "#0ea5e9",
  "#d946ef",
  "#84cc16",
  "#f97316",
  "#14b8a6",
  "#94a3b8",
];
