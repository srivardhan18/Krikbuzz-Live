"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bell, LogOut, Save, Trophy } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, logout, updatePreferences } = useAuth();
  const [favoriteTeams, setFavoriteTeams] = useState("");
  const [matchUpdates, setMatchUpdates] = useState(true);
  const [chatMessages, setChatMessages] = useState(true);
  const [predictions, setPredictions] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace("/auth/login");
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (!user?.preferences) return;
    setFavoriteTeams(user.preferences.favoriteTeams?.join(", ") || "");
    setMatchUpdates(user.preferences.notificationPreferences?.matchUpdates ?? true);
    setChatMessages(user.preferences.notificationPreferences?.chatMessages ?? true);
    setPredictions(user.preferences.notificationPreferences?.predictions ?? true);
  }, [user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await updatePreferences({
        favoriteTeams: favoriteTeams.split(",").map((team) => team.trim()).filter(Boolean),
        notificationPreferences: { matchUpdates, chatMessages, predictions },
      });
      setSuccess("Your preferences have been saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save your preferences");
    } finally {
      setSaving(false);
    }
  }

  const notificationOptions: Array<{
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
  }> = [
    { label: "Match updates", checked: matchUpdates, onChange: setMatchUpdates },
    { label: "Chat messages", checked: chatMessages, onChange: setChatMessages },
    { label: "Prediction highlights", checked: predictions, onChange: setPredictions },
  ];

  async function handleLogout() {
    try {
      await logout();
    } catch (logoutError) {
      setError(logoutError instanceof Error ? logoutError.message : "Signed out locally; unable to contact the server.");
    } finally {
      router.replace("/auth/login");
    }
  }

  if (isLoading || !isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f8f5]">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-700/20 border-t-emerald-700" aria-label="Loading profile" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f8f5] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-emerald-800">
          <ArrowLeft className="h-4 w-4" /> Back to live matches
        </Link>
        <section className="overflow-hidden rounded-3xl border border-white bg-white shadow-[0_24px_70px_-35px_rgba(15,81,50,0.3)]">
          <div className="bg-gradient-to-r from-[#073c2b] to-[#128253] px-6 py-8 text-white sm:px-9">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                <Trophy className="h-6 w-6" />
              </span>
              <div>
                <p className="text-sm text-emerald-100">Your Krikbuzz account</p>
                <h1 className="mt-1 text-2xl font-semibold">{user?.name}</h1>
                <p className="mt-1 text-sm text-emerald-100/80">{user?.email}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8 p-6 sm:p-9">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Match preferences</h2>
              <p className="mt-1 text-sm text-slate-500">Personalize the updates you see around the game.</p>
              <label htmlFor="favorite-teams" className="mb-1.5 mt-5 block text-sm font-medium text-slate-700">Favorite teams</label>
              <input id="favorite-teams" value={favoriteTeams} onChange={(event) => setFavoriteTeams(event.target.value)} placeholder="India, Mumbai Indians" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10" />
              <p className="mt-1.5 text-xs text-slate-400">Separate teams with commas.</p>
            </div>

            <div className="border-t border-slate-100 pt-7">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900"><Bell className="h-5 w-5 text-emerald-700" /> Notifications</h2>
              <div className="mt-4 space-y-3">
                {notificationOptions.map(({ label, checked, onChange }) => (
                  <label key={label} className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    {label}
                    <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 accent-emerald-700" />
                  </label>
                ))}
              </div>
            </div>

            {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
            {success && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{success}</p>}

            <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-6 sm:flex-row">
              <button type="button" onClick={handleLogout} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
              <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/10 transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60">
                {saving ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Save className="h-4 w-4" />}
                {saving ? "Saving…" : "Save preferences"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
