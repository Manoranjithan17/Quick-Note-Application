import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Toaster, toast } from "sonner";
import { Loader2, Trash2, StickyNote, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Quick Note Application" },
      {
        name: "description",
        content:
          "Jot down quick notes and keep them safe. A fast, modern note-taking app.",
      },
      { property: "og:title", content: "Quick Note Application" },
      {
        property: "og:description",
        content:
          "Jot down quick notes and keep them safe. A fast, modern note-taking app.",
      },
    ],
  }),
  component: Index,
});

type Note = {
  id: string;
  content: string;
  created_at: string;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function Index() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function loadNotes() {
    setLoading(true);
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast.error("Could not load notes");
    } else {
      setNotes(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadNotes();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) {
      toast.error("Note cannot be empty");
      return;
    }
    if (trimmed.length > 5000) {
      toast.error("Note must be 5000 characters or fewer");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("notes").insert({ content: trimmed });
    setSaving(false);
    if (error) {
      toast.error("Failed to save note");
      return;
    }
    toast.success("Note saved");
    setContent("");
    loadNotes();
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    const { error } = await supabase.from("notes").delete().eq("id", id);
    setDeletingId(null);
    if (error) {
      toast.error("Failed to delete note");
      return;
    }
    toast.success("Note deleted");
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <Toaster richColors position="top-center" />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:py-16">
        <header className="mb-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg">
            <StickyNote className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Quick Note Application
            </h1>
            <p className="text-sm text-muted-foreground">
              Capture thoughts instantly. Stored in the cloud.
            </p>
          </div>
        </header>

        <Card className="mb-8 p-5 shadow-sm">
          <form onSubmit={handleSave} className="flex flex-col gap-3">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your note here..."
              rows={4}
              maxLength={5000}
              className="resize-none text-base"
              disabled={saving}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {content.length}/5000
              </span>
              <Button type="submit" disabled={saving || !content.trim()}>
                {saving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                Save Note
              </Button>
            </div>
          </form>
        </Card>

        <section>
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-lg font-semibold text-foreground">Your Notes</h2>
            <span className="text-sm text-muted-foreground">
              {notes.length} {notes.length === 1 ? "note" : "notes"}
            </span>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : notes.length === 0 ? (
            <Card className="p-10 text-center">
              <p className="text-sm text-muted-foreground">
                No notes yet. Write your first one above!
              </p>
            </Card>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {notes.map((note) => (
                <li key={note.id}>
                  <Card className="group flex h-full flex-col gap-3 p-4 transition-shadow hover:shadow-md">
                    <p className="whitespace-pre-wrap break-words text-sm text-foreground">
                      {note.content}
                    </p>
                    <div className="mt-auto flex items-center justify-between border-t pt-3">
                      <time className="text-xs text-muted-foreground">
                        {formatDate(note.created_at)}
                      </time>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(note.id)}
                        disabled={deletingId === note.id}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        {deletingId === note.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
