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
