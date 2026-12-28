import {
  BookOpen,
  CalendarDays,
  ChartLine,
  Dumbbell,
  LayoutDashboard,
  ListChecks,
  NotebookPen,
  Repeat2,
  Settings,
  Target,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Çalışma Alanı",
    items: [
      { href: "/", label: "Genel Bakış", description: "Günün özeti ve widget'lar", icon: LayoutDashboard },
      { href: "/gorevler", label: "Görevler", description: "Yapılacakları planla ve takip et", icon: ListChecks },
      { href: "/takvim", label: "Takvim", description: "Aylık etkinlik görünümü", icon: CalendarDays },
    ],
  },
  {
    label: "Kişisel",
    items: [
      { href: "/aliskanliklar", label: "Alışkanlıklar", description: "Günlük alışkanlık takibi", icon: Repeat2 },
      { href: "/hedefler", label: "Hedefler", description: "Hedefler ve ilerleme", icon: Target },
      { href: "/antrenman", label: "Antrenman", description: "Spor ve antrenman kayıtları", icon: Dumbbell },
      { href: "/finans", label: "Finans", description: "Gelir ve gider takibi", icon: Wallet },
    ],
  },
  {
    label: "Verimlilik",
    items: [
      { href: "/ders", label: "Ders & Çalışma", description: "Pomodoro ve çalışma kayıtları", icon: BookOpen },
      { href: "/notlar", label: "Notlar", description: "Fikirler ve notlar", icon: NotebookPen },
      { href: "/analiz", label: "Analiz", description: "İçgörüler ve grafikler", icon: ChartLine },
    ],
  },
];

export const SETTINGS_ITEM: NavItem = {
  href: "/ayarlar",
  label: "Ayarlar",
  description: "Profil ve uygulama ayarları",
  icon: Settings,
};

export const ALL_NAV_ITEMS: NavItem[] = [
  ...NAV_GROUPS.flatMap((group) => group.items),
  SETTINGS_ITEM,
];
