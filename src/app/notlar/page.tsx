import type { Metadata } from "next";
import Link from "next/link";
import { NotebookPen, Pencil, Pin, PinOff, Plus, X } from "lucide-react";
import { createNote, deleteNote, toggleNotePin, updateNote } from "@/actions/notes";
import { DeleteButton } from "@/components/DeleteButton";
import { SubmitButton } from "@/components/SubmitButton";
import {
  Card,
  EmptyState,
  PageHeader,
  btnPrimary,
  inputCls,
  labelCls,
} from "@/components/ui";
import { NOTE_COLORS, noteColorHex } from "@/lib/constants";
import { formatShort } from "@/lib/dates";
import { getNotes } from "@/lib/queries";
import type { Note } from "@/lib/types";

export const metadata: Metadata = { title: "Notlar" };
export const dynamic = "force-dynamic";

function ColorPicker({ defaultValue }: { defaultValue: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {NOTE_COLORS.map((c) => (
        <label key={c.value} className="cursor-pointer">
          <input
            type="radio"
            name="color"
            value={c.value}
            defaultChecked={c.value === defaultValue}
            className="peer sr-only"
          />
          <span
            title={c.label}
            className="block h-7 w-7 rounded-lg ring-2 ring-transparent ring-offset-2 ring-offset-card transition peer-checked:ring-ink/60 peer-focus-visible:ring-primary"
            style={{ backgroundColor: c.hex }}
          />
        </label>
      ))}
    </div>
  );
}

function NoteCard({ note }: { note: Note }) {
  const hex = noteColorHex(note.color);
  const pinned = note.pinned === 1;
  const updated = note.updated_at.slice(0, 10);
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-2xl border border-line/60 bg-card/90 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-line hover:bg-elevated/40 hover:shadow-[0_20px_44px_-26px_rgba(0,0,0,0.95)]">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-0.5"
        style={{ backgroundColor: hex }}
      />
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="min-w-0 flex-1 break-words text-[15px] font-semibold text-ink">
          {note.title}
        </h3>
        <div className="flex shrink-0 items-center gap-0.5">
          <form action={toggleNotePin}>
            <input type="hidden" name="id" value={note.id} />
            <button
              type="submit"
              title={pinned ? "Sabitlemeyi kaldır" : "Sabitle"}
              aria-label={pinned ? "Sabitlemeyi kaldır" : "Sabitle"}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                pinned
                  ? "bg-primary/15 text-primary-soft"
                  : "text-muted/70 hover:bg-elevated hover:text-ink"
              }`}
            >
              {pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
            </button>
          </form>
          <Link
            href={`/notlar?duzenle=${note.id}`}
            title="Düzenle"
            aria-label="Düzenle"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted/70 transition hover:bg-elevated hover:text-ink"
          >
            <Pencil className="h-4 w-4" />
          </Link>
          <DeleteButton
            action={deleteNote}
            fields={{ id: note.id }}
            confirmText={`"${note.title}" notunu silmek istediğine emin misin?`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted/70 transition hover:bg-negative/10 hover:text-negative"
          />
        </div>
      </div>
      {note.content ? (
        <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed text-muted line-clamp-6">
          {note.content}
        </p>
      ) : (
        <p className="text-xs italic text-muted/50">İçerik yok</p>
      )}
      <div className="mt-4 flex items-center justify-between border-t border-line/40 pt-3 text-[11px] text-muted/70">
        <span>{pinned ? "Sabitlenmiş" : "Not"}</span>
        <span>{formatShort(updated)}</span>
      </div>
    </li>
  );
}

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ duzenle?: string }>;
}) {
  const sp = await searchParams;
  const notes = getNotes();
  const editId = sp.duzenle ? Number(sp.duzenle) : null;
  const editing = editId ? notes.find((n) => n.id === editId) : undefined;
  const pinnedNotes = notes.filter((n) => n.pinned === 1);
  const otherNotes = notes.filter((n) => n.pinned !== 1);

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Notlar"
        description="Fikirlerini, hatırlatmalarını ve önemli detayları tek yerde tut."
        icon={<NotebookPen className="h-6 w-6" />}
        accent="amber"
      />

      <Card className="mb-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-ink">
            {editing ? "Notu Düzenle" : "Yeni Not Ekle"}
          </h2>
          {editing ? (
            <Link
              href="/notlar"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-muted transition hover:bg-elevated hover:text-ink"
            >
              <X className="h-3.5 w-3.5" /> Düzenlemeyi iptal et
            </Link>
          ) : null}
        </div>

        <form
          key={editing ? `edit-${editing.id}` : "create"}
          action={editing ? updateNote : createNote}
          className="grid grid-cols-1 gap-4 lg:grid-cols-12"
        >
          {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
          <div className="lg:col-span-4">
            <label htmlFor="note-title" className={labelCls}>
              Başlık
            </label>
            <input
              id="note-title"
              name="title"
              required
              maxLength={120}
              defaultValue={editing?.title ?? ""}
              placeholder="Örn. Haftalık fikirler"
              className={inputCls}
            />
          </div>
          <div className="lg:col-span-5">
            <label htmlFor="note-content" className={labelCls}>
              İçerik <span className="normal-case text-muted/60">(opsiyonel)</span>
            </label>
            <textarea
              id="note-content"
              name="content"
              rows={3}
              maxLength={4000}
              defaultValue={editing?.content ?? ""}
              placeholder="Aklındakileri yaz…"
              className={`${inputCls} resize-y`}
            />
          </div>
          <div className="lg:col-span-3">
            <span className={labelCls}>Renk</span>
            <ColorPicker defaultValue={editing?.color ?? "violet"} />
            <div className="mt-4 flex">
              <SubmitButton
                className={`${btnPrimary} w-full`}
                pendingText={editing ? "Güncelleniyor..." : "Ekleniyor..."}
              >
                {editing ? (
                  <>
                    <Pencil className="h-4 w-4" /> Notu Güncelle
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" /> Not Ekle
                  </>
                )}
              </SubmitButton>
            </div>
          </div>
        </form>
      </Card>

      {notes.length === 0 ? (
        <Card>
          <EmptyState
            icon={<NotebookPen className="h-5 w-5" />}
            title="Henüz not yok"
            description="Yukarıdaki formdan ilk notunu ekle. Sabitlediğin notlar en üstte görünür."
          />
        </Card>
      ) : (
        <div className="space-y-7">
          {pinnedNotes.length > 0 ? (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <Pin className="h-4 w-4 text-primary-soft" />
                <h2 className="text-sm font-semibold text-ink">Sabitlenenler</h2>
                <span className="rounded-md bg-elevated px-1.5 py-0.5 text-[11px] font-medium text-muted">
                  {pinnedNotes.length}
                </span>
              </div>
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {pinnedNotes.map((n) => (
                  <NoteCard key={n.id} note={n} />
                ))}
              </ul>
            </section>
          ) : null}

          {otherNotes.length > 0 ? (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-sm font-semibold text-ink">
                  {pinnedNotes.length > 0 ? "Diğer Notlar" : "Tüm Notlar"}
                </h2>
                <span className="rounded-md bg-elevated px-1.5 py-0.5 text-[11px] font-medium text-muted">
                  {otherNotes.length}
                </span>
              </div>
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {otherNotes.map((n) => (
                  <NoteCard key={n.id} note={n} />
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
