import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  BookOpen,
  Database,
  Dumbbell,
  Info,
  ListChecks,
  NotebookPen,
  Repeat2,
  Save,
  Settings,
  ShieldCheck,
  Target,
  User,
  Wallet,
} from "lucide-react";
import { updateProfile } from "@/actions/settings";
import { SubmitButton } from "@/components/SubmitButton";
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  SectionTitle,
  btnPrimary,
  inputCls,
  labelCls,
} from "@/components/ui";
import {
  getActiveHabits,
  getAllTransactions,
  getGoals,
  getNotes,
  getSetting,
  getStudySessions,
  getTasks,
  getWorkouts,
} from "@/lib/queries";

export const metadata: Metadata = { title: "Ayarlar" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const profileName = getSetting("display_name", "Abdul");

  const stats = [
    { label: "Görev", value: getTasks().length, icon: ListChecks },
    { label: "Alışkanlık", value: getActiveHabits().length, icon: Repeat2 },
    { label: "Hedef", value: getGoals().length, icon: Target },
    { label: "Antrenman", value: getWorkouts(100000).length, icon: Dumbbell },
    { label: "İşlem", value: getAllTransactions().length, icon: Wallet },
    { label: "Ders seansı", value: getStudySessions(100000).length, icon: BookOpen },
    { label: "Not", value: getNotes().length, icon: NotebookPen },
  ];

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Ayarlar"
        description="Profilini ve yerel verilerini yönet."
        icon={<Settings className="h-6 w-6" />}
        accent="slate"
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Profil */}
        <Card>
          <SectionTitle
            icon={<User className="h-[18px] w-[18px]" />}
            title="Profil"
            subtitle="Karşılama mesajlarında görünen ad"
          />
          <form action={updateProfile} className="space-y-4">
            <div>
              <label htmlFor="display_name" className={labelCls}>
                Görünen Ad
              </label>
              <input
                id="display_name"
                name="display_name"
                required
                maxLength={40}
                defaultValue={profileName}
                placeholder="Adın"
                className={inputCls}
              />
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                Bu ad yalnızca bu cihazdaki yerel veritabanında saklanır; panodaki karşılama
                başlığında ve profil alanında kullanılır.
              </p>
            </div>
            <SubmitButton className={btnPrimary} pendingText="Kaydediliyor...">
              <Save className="h-4 w-4" />
              Adı Kaydet
            </SubmitButton>
          </form>
        </Card>

        {/* Veri özeti */}
        <Card>
          <SectionTitle
            icon={<Database className="h-[18px] w-[18px]" />}
            title="Veri Özeti"
            subtitle="Yerel veritabanındaki kayıt sayıları"
          />
          {stats.every((s) => s.value === 0) ? (
            <EmptyState
              icon={<Database className="h-5 w-5" />}
              title="Henüz kayıt yok"
              description="Görev, alışkanlık veya diğer modüllere kayıt ekledikçe burada sayılır."
            />
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {stats.map((s) => {
                const Icon = s.icon;
                return (
                  <li
                    key={s.label}
                    className="rounded-xl border border-line/50 bg-surface/40 px-3 py-3"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-elevated text-primary-soft ring-1 ring-line/70">
                      <Icon className="h-4 w-4" />
                    </span>
                    <p className="mt-2 text-xl font-semibold tabular-nums text-ink">
                      {s.value}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">{s.label}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* Yerel depolama bilgisi */}
        <Card className="lg:col-span-2">
          <SectionTitle
            icon={<ShieldCheck className="h-[18px] w-[18px]" />}
            title="Verilerin ve Tercihlerin"
            subtitle="LifeOS tek kullanıcılı ve tamamen yerel çalışır"
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <InfoBlock
              icon={<Database className="h-4 w-4" />}
              title="SQLite Veritabanı"
              text="Görevler, alışkanlıklar, hedefler, antrenman, finans, ders ve notlar data/lifeos.db dosyasında tutulur. Hiçbir veri dışarı gönderilmez."
            />
            <InfoBlock
              icon={<Settings className="h-4 w-4" />}
              title="Tarayıcı Tercihleri"
              text="Kenar çubuğu durumu ve pano widget düzeni bu tarayıcının yerel deposunda (localStorage) saklanır."
            />
            <InfoBlock
              icon={<Info className="h-4 w-4" />}
              title="Klavye Kısayolları"
              text="Ctrl + K (veya ⌘ + K) ile hızlı arama paletini açabilir, ok tuşlarıyla gezinip Enter ile sayfaya gidebilirsin."
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line/50 pt-4 text-[11px] text-muted">
            <Badge tone="violet">Yerel</Badge>
            <Badge tone="slate">Tek kullanıcı</Badge>
            <Badge tone="sky">Supabase&apos;e taşınabilir repository katmanı</Badge>
          </div>
        </Card>
      </div>
    </div>
  );
}

function InfoBlock({
  icon,
  title,
  text,
}: {
  icon: ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-xl border border-line/50 bg-surface/40 p-4">
      <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-elevated text-primary-soft ring-1 ring-line/70">
          {icon}
        </span>
        {title}
      </p>
      <p className="mt-2.5 text-xs leading-relaxed text-muted">{text}</p>
    </div>
  );
}
