export type TaskPriority = "dusuk" | "orta" | "yuksek";
export type TaskStatus = "yapilacak" | "devam" | "tamamlandi";

export type Task = {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  status: TaskStatus;
  due_date: string | null;
  completed_at: string | null;
  created_at: string;
};

export type Habit = {
  id: number;
  name: string;
  icon: string;
  color: string;
  target_per_week: number;
  archived: number;
  created_at: string;
};

export type HabitLog = {
  habit_id: number;
  date: string;
};

export type Workout = {
  id: number;
  date: string;
  title: string;
  type: string;
  duration_min: number;
  calories: number;
  intensity: string;
  notes: string;
  created_at: string;
};

export type Transaction = {
  id: number;
  date: string;
  type: "gelir" | "gider";
  category: string;
  amount: number;
  description: string;
  created_at: string;
};

export type StudySession = {
  id: number;
  date: string;
  subject: string;
  topic: string;
  duration_min: number;
  notes: string;
  created_at: string;
};

export type GoalStatus = "aktif" | "tamamlandi";

export type Goal = {
  id: number;
  title: string;
  description: string;
  category: string;
  target_value: number;
  current_value: number;
  unit: string;
  deadline: string | null;
  status: GoalStatus;
  created_at: string;
};

export type Note = {
  id: number;
  title: string;
  content: string;
  color: string;
  pinned: number;
  created_at: string;
  updated_at: string;
};

export type AppNotification = {
  id: string;
  title: string;
  description: string;
  href: string;
  tone: "danger" | "warning" | "info";
};
