"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Pause, Play, RotateCcw } from "lucide-react";
import { createStudySession } from "@/actions/study";
import { btnPrimary, btnSecondary, inputCls, labelCls } from "@/components/ui";
import { formatClock } from "@/lib/format";

const PRESETS = [25, 45, 60];

function localToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

export function PomodoroTimer() {
  const [focusMin, setFocusMin] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "warn"; text: string } | null>(null);

  const subjectRef = useRef(subject);
  const topicRef = useRef(topic);
  subjectRef.current = subject;
  topicRef.current = topic;

  const total = focusMin * 60;
  const progress = total > 0 ? Math.min(1, (total - secondsLeft) / total) : 0;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (secondsLeft > 0 || !running) return;

    setRunning(false);
    const finishedMin = focusMin;
    const subj = subjectRef.current.trim();

    if (!subj) {
      setMessage({
        tone: "warn",
        text: `Süre doldu! Ders adı girmediğin için kaydedilmedi (${finishedMin} dk).`,
      });
      setSecondsLeft(finishedMin * 60);
      return;
    }

    setSaving(true);
    const fd = new FormData();
    fd.set("subject", subj);
    fd.set("topic", topicRef.current);
    fd.set("duration_min", String(finishedMin));
    fd.set("date", localToday());
    fd.set("notes", "Pomodoro zamanlayıcısı ile kaydedildi");

    createStudySession(fd)
      .then(() => {
        setMessage({
          tone: "ok",
          text: `${finishedMin} dk "${subj}" çalışması kaydedildi ✓`,
        });
      })
      .catch(() => {
        setMessage({
          tone: "warn",
          text: "Kayıt sırasında bir hata oluştu, tekrar dener misin?",
        });
      })
      .finally(() => {
        setSaving(false);
        setSecondsLeft(finishedMin * 60);
      });
  }, [secondsLeft, running, focusMin]);

  function choosePreset(min: number) {
    if (running) return;
    setFocusMin(min);
    setSecondsLeft(min * 60);
    setMessage(null);
  }

  function reset() {
    setRunning(false);
    setSecondsLeft(total);
    setMessage(null);
  }

  function toggle() {
    setMessage(null);
    if (!running && secondsLeft === 0) setSecondsLeft(total);
    setRunning((r) => !r);
  }

  const R = 54;
  const C = 2 * Math.PI * R;
  const statusText = saving ? "Kaydediliyor..." : running ? "Odaklanıyorsun..." : "Hazır";

  return (
    <div className="flex flex-col items-center">
      {/* Presetler */}
      <div className="mb-5 flex items-center gap-2">
        {PRESETS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => choosePreset(m)}
            disabled={running}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              focusMin === m
                ? "bg-fuchsia-500/20 text-fuchsia-200 ring-1 ring-fuchsia-400/30"
                : "bg-white/[0.04] text-slate-400 ring-1 ring-white/[0.07] hover:bg-white/[0.08] hover:text-slate-200"
            }`}
          >
            {m} dk
          </button>
        ))}
      </div>

      {/* Halka */}
      <div className="relative mb-5 h-48 w-48">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <defs>
            <linearGradient id="pomodoroGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d946ef" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
          <circle
            cx="60"
            cy="60"
            r={R}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="9"
          />
          <circle
            cx="60"
            cy="60"
            r={R}
            fill="none"
            stroke="url(#pomodoroGrad)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
            className="transition-[stroke-dashoffset] duration-500 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-4xl font-bold tabular-nums tracking-tight text-slate-50">
            {formatClock(secondsLeft)}
          </span>
          <span className="mt-1 text-xs text-slate-500">{statusText}</span>
        </div>
      </div>

      {/* Kontroller */}
      <div className="flex w-full items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={toggle}
          disabled={saving}
          className={`${btnPrimary} flex-1`}
        >
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {running ? "Duraklat" : secondsLeft === total ? "Başlat" : "Devam Et"}
        </button>
        <button
          type="button"
          onClick={reset}
          disabled={saving}
          className={btnSecondary}
          title="Sıfırla"
        >
          <RotateCcw className="h-4 w-4" />
          Sıfırla
        </button>
      </div>

      <div className="mt-5 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="pomo-subject" className={labelCls}>
            Ders / Konu
          </label>
          <input
            id="pomo-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            maxLength={80}
            placeholder="Örn. Matematik"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="pomo-topic" className={labelCls}>
            Alt Başlık
          </label>
          <input
            id="pomo-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            maxLength={120}
            placeholder="Örn. Türev soruları"
            className={inputCls}
          />
        </div>
      </div>

      {message ? (
        <div
          className={`mt-4 flex w-full items-start gap-2 rounded-xl border px-3.5 py-3 text-xs leading-relaxed ${
            message.tone === "ok"
              ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-200"
              : "border-amber-400/25 bg-amber-500/10 text-amber-200"
          }`}
        >
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{message.text}</span>
        </div>
      ) : (
        <p className="mt-4 text-center text-[11px] leading-relaxed text-slate-500">
          Süre dolduğunda çalışma otomatik olarak kaydedilir. Ders adını girmeyi unutma.
        </p>
      )}
    </div>
  );
}
