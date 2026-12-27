import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  PiggyBank,
  Plus,
  ReceiptText,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { createTransaction, deleteTransaction } from "@/actions/finance";
import { DonutChart } from "@/components/charts";
import { DeleteButton } from "@/components/DeleteButton";
import { SubmitButton } from "@/components/SubmitButton";
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  SectionTitle,
  StatCard,
  btnPrimary,
  inputCls,
  labelCls,
  selectCls,
} from "@/components/ui";
import {
  CHART_COLORS,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from "@/lib/constants";
import {
  formatMonthLabel,
  formatShort,
  isValidMonth,
  shiftMonth,
  todayStr,
} from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import { getTransactionsByMonth } from "@/lib/queries";

export const metadata: Metadata = { title: "Finans" };
export const dynamic = "force-dynamic";

export default async function FinancePage({
  searchParams,
}: {
  searchParams: Promise<{ ay?: string }>;
}) {
  const sp = await searchParams;
  const thisMonth = todayStr().slice(0, 7);
  const ym = sp.ay && isValidMonth(sp.ay) ? sp.ay : thisMonth;
  const prevMonth = shiftMonth(ym, -1);
  const nextMonth = shiftMonth(ym, 1);

  const transactions = getTransactionsByMonth(ym);
  const income = transactions
    .filter((t) => t.type === "gelir")
    .reduce((s, t) => s + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === "gider")
    .reduce((s, t) => s + t.amount, 0);
  const net = income - expense;
  const savingsRate = income > 0 ? Math.round((net / income) * 100) : null;

  const expenseMap = new Map<string, number>();
  for (const t of transactions) {
    if (t.type === "gider") {
      expenseMap.set(t.category, (expenseMap.get(t.category) ?? 0) + t.amount);
    }
  }
  const donutData = [...expenseMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label, value], i) => ({
      label,
      value,
      color: CHART_COLORS[i % CHART_COLORS.length],
    }));

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Finans"
        description="Gelir ve giderlerini takip et, harcamalarını kontrol altında tut."
        icon={<Wallet className="h-6 w-6" />}
        accent="amber"
      />

      {/* Ay seçici */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Link
            href={`/finans?ay=${prevMonth}`}
            aria-label="Önceki ay"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-300 transition hover:bg-white/[0.07]"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2">
            <CalendarDays className="h-4 w-4 text-amber-300" />
            <span className="text-sm font-semibold text-slate-100">{formatMonthLabel(ym)}</span>
          </div>
          <Link
            href={`/finans?ay=${nextMonth}`}
            aria-label="Sonraki ay"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-slate-300 transition hover:bg-white/[0.07]"
          >
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        {ym !== thisMonth ? (
          <Link
            href="/finans"
            className="rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-300 transition hover:bg-indigo-500/20"
          >
            Bu aya dön
          </Link>
        ) : null}
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Toplam Gelir"
          value={formatMoney(income)}
          hint={`${transactions.filter((t) => t.type === "gelir").length} gelir kaydı`}
          icon={<TrendingUp className="h-4 w-4" />}
          accent="emerald"
        />
        <StatCard
          label="Toplam Gider"
          value={formatMoney(expense)}
          hint={`${transactions.filter((t) => t.type === "gider").length} gider kaydı`}
          icon={<TrendingDown className="h-4 w-4" />}
          accent="rose"
        />
        <StatCard
          label="Net Bakiye"
          value={formatMoney(net)}
          hint="gelir − gider"
          icon={<Wallet className="h-4 w-4" />}
          accent={net >= 0 ? "emerald" : "rose"}
        />
        <StatCard
          label="Tasarruf Oranı"
          value={savingsRate === null ? "—" : `%${savingsRate}`}
          hint={savingsRate === null ? "gelir kaydı yok" : "gelirin ne kadarı kaldı"}
          icon={<PiggyBank className="h-4 w-4" />}
          accent={savingsRate !== null && savingsRate >= 20 ? "indigo" : "amber"}
        />
      </div>

      {/* Yeni işlem */}
      <Card className="mb-6">
        <h2 className="mb-4 text-base font-semibold text-slate-100">Yeni İşlem Ekle</h2>
        <form action={createTransaction} className="grid grid-cols-2 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-2">
            <label htmlFor="t-type" className={labelCls}>
              Tür
            </label>
            <select id="t-type" name="type" className={selectCls} defaultValue="gider">
              <option value="gider">Gider</option>
              <option value="gelir">Gelir</option>
            </select>
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="t-amount" className={labelCls}>
              Tutar (₺)
            </label>
            <input
              id="t-amount"
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="0,00"
              className={inputCls}
            />
          </div>
          <div className="col-span-2 lg:col-span-2">
            <label htmlFor="t-category" className={labelCls}>
              Kategori
            </label>
            <select id="t-category" name="category" className={selectCls} defaultValue="Yemek">
              <optgroup label="Gider Kategorileri">
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={`e-${c}`} value={c}>
                    {c}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Gelir Kategorileri">
                {INCOME_CATEGORIES.map((c) => (
                  <option key={`i-${c}`} value={c}>
                    {c}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="t-date" className={labelCls}>
              Tarih
            </label>
            <input id="t-date" name="date" type="date" defaultValue={todayStr()} className={inputCls} />
          </div>
          <div className="col-span-2 lg:col-span-2">
            <label htmlFor="t-desc" className={labelCls}>
              Açıklama
            </label>
            <input
              id="t-desc"
              name="description"
              maxLength={200}
              placeholder="Opsiyonel not..."
              className={inputCls}
            />
          </div>
          <div className="col-span-2 flex items-end">
            <SubmitButton className={`${btnPrimary} w-full`} pendingText="Ekleniyor...">
              <Plus className="h-4 w-4" />
              İşlem Ekle
            </SubmitButton>
          </div>
        </form>
        <p className="mt-3 text-xs text-slate-500">
          İpucu: Kategori listesinden türüne uygun olanı seç. Örn. gider için &quot;Yemek&quot;,
          gelir için &quot;Maaş&quot;.
        </p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Gider dağılımı */}
        <Card className="lg:col-span-2">
          <SectionTitle
            icon={<PiggyBank className="h-[18px] w-[18px]" />}
            title="Gider Dağılımı"
            subtitle={`${formatMonthLabel(ym)} · kategoriye göre`}
          />
          {donutData.length === 0 ? (
            <EmptyState
              icon={<ReceiptText className="h-5 w-5" />}
              title="Bu ay gider kaydı yok"
              description="Gider ekledikçe kategori dağılımı burada görünecek."
            />
          ) : (
            <DonutChart
              data={donutData}
              centerLabel="Toplam Gider"
              centerValue={formatMoney(expense)}
            />
          )}
        </Card>

        {/* İşlem listesi */}
        <Card className="lg:col-span-3">
          <SectionTitle
            icon={<ReceiptText className="h-[18px] w-[18px]" />}
            title="İşlemler"
            subtitle={`${formatMonthLabel(ym)} · ${transactions.length} kayıt`}
          />
          {transactions.length === 0 ? (
            <EmptyState
              icon={<Wallet className="h-5 w-5" />}
              title="Bu ay için işlem yok"
              description="Yukarıdaki formu kullanarak gelir veya gider ekleyebilirsin."
            />
          ) : (
            <ul className="space-y-2">
              {transactions.map((t) => {
                const isIncome = t.type === "gelir";
                return (
                  <li
                    key={t.id}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] px-4 py-3 transition hover:bg-white/[0.04]"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        isIncome
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {isIncome ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-100">
                        {t.description || t.category}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <Badge tone={isIncome ? "emerald" : "rose"}>
                          {isIncome ? "Gelir" : "Gider"}
                        </Badge>
                        <Badge tone="slate">{t.category}</Badge>
                        <span className="text-[11px] text-slate-500">{formatShort(t.date)}</span>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-semibold tabular-nums ${
                        isIncome ? "text-emerald-300" : "text-rose-300"
                      }`}
                    >
                      {isIncome ? "+" : "−"}
                      {formatMoney(t.amount)}
                    </span>
                    <DeleteButton
                      action={deleteTransaction}
                      fields={{ id: t.id }}
                      confirmText="Bu işlemi silmek istediğine emin misin?"
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
