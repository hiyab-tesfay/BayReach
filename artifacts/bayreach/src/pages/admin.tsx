import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, Users, Star, BarChart3, Trash2, Eye, EyeOff,
  Lock, TrendingUp, BookOpen, Bell, MapPin, Tag, RefreshCw,
  LogOut, ChevronRight, Plus, Pencil, X, Check, ExternalLink, Settings, KeyRound, Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";

const API_BASE = "/api";

type Tab = "overview" | "submissions" | "subscribers" | "reviews" | "programs" | "settings";

interface AdminStats {
  totalPrograms: number; totalReviews: number; totalSubscribers: number;
  uniqueUsers: number; freePrograms: number;
  topCities: { city: string; count: number }[];
  byCategory: { category: string; count: number }[];
  byType: { type: string; count: number }[];
}
interface Subscriber {
  id: number; email: string; sessionId: string;
  programId: number | null; programTitle: string | null; createdAt: string;
}
interface Review {
  id: number; rating: number; comment: string; reviewerName: string;
  gradeLevel: number | null; createdAt: string; programId: number;
  programTitle: string | null; programCity: string | null;
}
interface Submission {
  id: number; status: string; orgName: string; contactName: string; contactEmail: string;
  title: string; category: string; type: string; city: string; isFree: boolean;
  cost: string | null; gradeMin: number; gradeMax: number; description: string;
  applicationUrl: string; deadline: string | null; startDate: string | null;
  endDate: string | null; careerPathway: string | null; adminNotes: string | null; createdAt: string;
}

interface Program {
  id: number; title: string; organization: string; category: string;
  type: string; city: string; district: string | null; isFree: boolean;
  cost: string | null; gradeMin: number; gradeMax: number; description: string;
  applicationUrl: string; deadline: string | null; startDate: string | null;
  endDate: string | null; careerPathway: string | null; tags: string[];
  isFeatured: boolean; imageUrl: string | null; createdAt: string;
}

const EMPTY_PROGRAM: Omit<Program, "id" | "createdAt"> = {
  title: "", organization: "", category: "", type: "", city: "",
  district: null, isFree: false, cost: null, gradeMin: 9, gradeMax: 12,
  description: "", applicationUrl: "https://", deadline: null,
  startDate: null, endDate: null, careerPathway: null, tags: [],
  isFeatured: false, imageUrl: null,
};

const TYPES = [
  "internship","summer_program","scholarship","volunteer",
  "college_prep","extracurricular","stem_camp","leadership",
];
const CITIES = [
  "Oakland","San Francisco","San Jose","Berkeley","Fremont",
  "Alameda","Richmond","Hayward","Palo Alto","Sunnyvale",
  "Santa Clara","Daly City","San Mateo","Redwood City",
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`w-3.5 h-3.5 ${i < rating ? "fill-primary text-primary" : "text-muted-foreground/30"}`} />
      ))}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub }: { icon: React.ElementType; label: string; value: number | string; sub?: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
            <p className="text-3xl font-extrabold">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
          </div>
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ProgramForm({
  initial, onSave, onCancel, saving,
}: {
  initial: Omit<Program, "id" | "createdAt">;
  onSave: (data: Omit<Program, "id" | "createdAt">) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState(initial);
  const [tagInput, setTagInput] = useState("");

  const set = (key: keyof typeof form, value: unknown) =>
    setForm((f) => ({ ...f, [key]: value }));

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !form.tags.includes(t)) set("tags", [...form.tags, t]);
    setTagInput("");
  };

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <Label className="mb-1.5 block">Program Title *</Label>
          <Input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. STEM Summer Academy" />
        </div>
        <div>
          <Label className="mb-1.5 block">Organization *</Label>
          <Input value={form.organization} onChange={(e) => set("organization", e.target.value)} placeholder="e.g. Oakland USD" />
        </div>
        <div>
          <Label className="mb-1.5 block">City *</Label>
          <Select value={form.city} onValueChange={(v) => set("city", v)}>
            <SelectTrigger><SelectValue placeholder="Select city" /></SelectTrigger>
            <SelectContent>
              {CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">Category *</Label>
          <Input value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="e.g. STEM, Arts, Business" />
        </div>
        <div>
          <Label className="mb-1.5 block">Type *</Label>
          <Select value={form.type} onValueChange={(v) => set("type", v)}>
            <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
            <SelectContent>
              {TYPES.map((t) => <SelectItem key={t} value={t}>{t.replace("_", " ")}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">Grade Min</Label>
          <Select value={String(form.gradeMin)} onValueChange={(v) => set("gradeMin", parseInt(v))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {[9,10,11,12].map((g) => <SelectItem key={g} value={String(g)}>Grade {g}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">Grade Max</Label>
          <Select value={String(form.gradeMax)} onValueChange={(v) => set("gradeMax", parseInt(v))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {[9,10,11,12].map((g) => <SelectItem key={g} value={String(g)}>Grade {g}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="sm:col-span-2">
          <Label className="mb-1.5 block">Description *</Label>
          <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={4} placeholder="Describe what students will do and learn..." />
        </div>
        <div className="sm:col-span-2">
          <Label className="mb-1.5 block">Application URL *</Label>
          <Input value={form.applicationUrl} onChange={(e) => set("applicationUrl", e.target.value)} placeholder="https://..." />
        </div>
        <div>
          <Label className="mb-1.5 block">Deadline</Label>
          <Input type="date" value={form.deadline ?? ""} onChange={(e) => set("deadline", e.target.value || null)} />
        </div>
        <div>
          <Label className="mb-1.5 block">Career Pathway</Label>
          <Input value={form.careerPathway ?? ""} onChange={(e) => set("careerPathway", e.target.value || null)} placeholder="e.g. Technology, Healthcare" />
        </div>
        <div>
          <Label className="mb-1.5 block">Start Date</Label>
          <Input type="date" value={form.startDate ?? ""} onChange={(e) => set("startDate", e.target.value || null)} />
        </div>
        <div>
          <Label className="mb-1.5 block">End Date</Label>
          <Input type="date" value={form.endDate ?? ""} onChange={(e) => set("endDate", e.target.value || null)} />
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 p-4 rounded-xl bg-muted/40">
        <div className="flex items-center gap-3">
          <Switch id="is-free" checked={form.isFree} onCheckedChange={(v) => set("isFree", v)} />
          <Label htmlFor="is-free" className="cursor-pointer font-medium">Free program</Label>
        </div>
        {!form.isFree && (
          <div>
            <Label className="mb-1.5 block text-xs">Cost</Label>
            <Input value={form.cost ?? ""} onChange={(e) => set("cost", e.target.value || null)} placeholder="e.g. $50/week" className="h-8 text-sm" />
          </div>
        )}
        <div className="flex items-center gap-3">
          <Switch id="is-featured" checked={form.isFeatured} onCheckedChange={(v) => set("isFeatured", v)} />
          <Label htmlFor="is-featured" className="cursor-pointer font-medium">Featured</Label>
        </div>
      </div>

      <div>
        <Label className="mb-1.5 block">Tags</Label>
        <div className="flex gap-2 mb-2">
          <Input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())} placeholder="Add a tag and press Enter" className="flex-1" />
          <Button type="button" variant="outline" size="sm" onClick={addTag}>Add</Button>
        </div>
        {form.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {form.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="gap-1">
                {tag}
                <button onClick={() => set("tags", form.tags.filter((t) => t !== tag))} className="ml-0.5 hover:text-destructive">
                  <X className="w-2.5 h-2.5" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <Button onClick={() => onSave(form)} disabled={saving || !form.title || !form.organization || !form.city || !form.type || !form.description || !form.applicationUrl} className="flex-1">
          <Check className="w-4 h-4 mr-2" />
          {saving ? "Saving..." : "Save Program"}
        </Button>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);
  const [storedPassword, setStoredPassword] = useState("");
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);
  const [addingProgram, setAddingProgram] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pwCurrent, setPwCurrent] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [showPwCurrent, setShowPwCurrent] = useState(false);
  const [showPwNew, setShowPwNew] = useState(false);

  const apiFetch = (path: string, options?: RequestInit) =>
    fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", "x-admin-password": storedPassword, ...(options?.headers ?? {}) },
    });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await fetch(`${API_BASE}/admin/stats`, { headers: { "x-admin-password": password } });
      if (res.ok) {
        setStats(await res.json());
        setStoredPassword(password);
        setAuthenticated(true);
      } else {
        setAuthError("Incorrect password. Please try again.");
      }
    } catch { setAuthError("Could not connect. Please try again."); }
    finally { setAuthLoading(false); }
  };

  const loadTab = async (tab: Tab) => {
    setActiveTab(tab);
    setAddingProgram(false);
    setEditingProgram(null);
    setPwError(""); setPwSuccess(false); setPwCurrent(""); setPwNew(""); setPwConfirm("");
    if (tab === "settings") return;
    setLoading(true);
    try {
      if (tab === "overview") { const r = await apiFetch("/admin/stats"); if (r.ok) setStats(await r.json()); }
      else if (tab === "submissions") { const r = await apiFetch("/admin/submissions"); if (r.ok) setSubmissions(await r.json()); }
      else if (tab === "subscribers") { const r = await apiFetch("/admin/subscribers"); if (r.ok) setSubscribers(await r.json()); }
      else if (tab === "reviews") { const r = await apiFetch("/admin/reviews"); if (r.ok) setReviews(await r.json()); }
      else if (tab === "programs") { const r = await apiFetch("/admin/programs"); if (r.ok) setPrograms(await r.json()); }
    } finally { setLoading(false); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(""); setPwSuccess(false);
    if (pwNew.length < 8) { setPwError("New password must be at least 8 characters."); return; }
    if (pwNew !== pwConfirm) { setPwError("New passwords don't match."); return; }
    setPwSaving(true);
    try {
      const res = await apiFetch("/admin/change-password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword: pwCurrent, newPassword: pwNew }),
      });
      const data = await res.json();
      if (res.ok) {
        setStoredPassword(pwNew);
        setPwSuccess(true);
        setPwCurrent(""); setPwNew(""); setPwConfirm("");
      } else {
        setPwError(data.error ?? "Failed to update password.");
      }
    } catch { setPwError("Connection error. Please try again."); }
    finally { setPwSaving(false); }
  };

  const handleSaveProgram = async (data: Omit<Program, "id" | "createdAt">) => {
    setSaving(true);
    try {
      const isEdit = !!editingProgram;
      const url = isEdit ? `/admin/programs/${editingProgram!.id}` : "/admin/programs";
      const method = isEdit ? "PUT" : "POST";
      const res = await apiFetch(url, { method, body: JSON.stringify(data) });
      if (res.ok) {
        const saved: Program = await res.json();
        if (isEdit) setPrograms((prev) => prev.map((p) => p.id === saved.id ? saved : p));
        else setPrograms((prev) => [saved, ...prev]);
        setEditingProgram(null);
        setAddingProgram(false);
      }
    } finally { setSaving(false); }
  };

  const deleteProgram = async (id: number) => {
    if (!confirm("Delete this program? This will also remove all its bookmarks and reviews.")) return;
    const res = await apiFetch(`/admin/programs/${id}`, { method: "DELETE" });
    if (res.ok) setPrograms((prev) => prev.filter((p) => p.id !== id));
  };

  const deleteSubscriber = async (id: number) => {
    if (!confirm("Remove this subscriber?")) return;
    const res = await apiFetch(`/admin/subscribers/${id}`, { method: "DELETE" });
    if (res.ok) setSubscribers((prev) => prev.filter((s) => s.id !== id));
  };

  const deleteReview = async (id: number) => {
    if (!confirm("Delete this review?")) return;
    const res = await apiFetch(`/admin/reviews/${id}`, { method: "DELETE" });
    if (res.ok) setReviews((prev) => prev.filter((r) => r.id !== id));
  };

  const handleLogout = () => {
    setAuthenticated(false); setPassword(""); setStoredPassword("");
    setStats(null); setSubscribers([]); setReviews([]); setPrograms([]);
    setActiveTab("overview"); setAddingProgram(false); setEditingProgram(null);
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="w-full max-w-sm">
          <Card className="border-2 shadow-xl">
            <CardHeader className="text-center pb-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Shield className="w-7 h-7 text-primary" />
              </div>
              <CardTitle className="text-2xl font-extrabold">Admin Access</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">BayReach Admin Dashboard</p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type={showPassword ? "text" : "password"} placeholder="Enter admin password" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-9 pr-10 h-11" required autoFocus />
                  <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {authError && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-destructive font-medium">{authError}</motion.p>}
                <Button type="submit" className="w-full h-11 font-bold" disabled={authLoading || !password}>
                  {authLoading ? "Verifying..." : "Sign In"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  const pendingCount = submissions.filter((s) => s.status === "pending").length;

  const TABS: { id: Tab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "submissions", label: "Submissions", icon: Plus, badge: pendingCount },
    { id: "programs", label: "Programs", icon: BookOpen },
    { id: "subscribers", label: "Subscribers", icon: Bell },
    { id: "reviews", label: "Reviews", icon: Star },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="bg-background border-b sticky top-0 z-30">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="font-extrabold text-base leading-none">Admin Dashboard</h1>
              <p className="text-xs text-muted-foreground">BayReach</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex gap-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <Button key={tab.id} variant={activeTab === tab.id ? "default" : "ghost"} size="sm" onClick={() => loadTab(tab.id)} className="gap-1.5 relative">
                    <Icon className="w-3.5 h-3.5" />{tab.label}
                    {tab.badge != null && tab.badge > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive text-white text-[10px] font-bold flex items-center justify-center">{tab.badge}</span>
                    )}
                  </Button>
                );
              })}
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => loadTab(activeTab)}>
              <RefreshCw className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2 text-muted-foreground">
              <LogOut className="w-3.5 h-3.5" /><span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
        <div className="sm:hidden flex border-t overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => loadTab(tab.id)} className={`flex-1 flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors relative ${activeTab === tab.id ? "text-primary border-b-2 border-primary" : "text-muted-foreground"}`}>
                <Icon className="w-4 h-4" />{tab.label}
                {tab.badge != null && tab.badge > 0 && (
                  <span className="absolute top-1 right-1/4 w-3.5 h-3.5 rounded-full bg-destructive text-white text-[9px] font-bold flex items-center justify-center">{tab.badge}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <AnimatePresence mode="wait">

          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              {stats ? (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <StatCard icon={BookOpen} label="Total Programs" value={stats.totalPrograms} sub={`${stats.freePrograms} free`} />
                    <StatCard icon={Star} label="Reviews" value={stats.totalReviews} />
                    <StatCard icon={Bell} label="Subscribers" value={stats.totalSubscribers} sub="email alerts" />
                    <StatCard icon={Users} label="Unique Users" value={stats.uniqueUsers} sub="by session" />
                  </div>
                  <div className="grid md:grid-cols-3 gap-6">
                    <Card>
                      <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> Top Cities</CardTitle></CardHeader>
                      <CardContent className="space-y-2">
                        {stats.topCities.map((c, i) => (
                          <div key={c.city} className="flex items-center justify-between">
                            <div className="flex items-center gap-2"><span className="w-5 text-xs font-bold text-muted-foreground">{i + 1}.</span><span className="text-sm font-medium">{c.city}</span></div>
                            <Badge variant="secondary">{c.count}</Badge>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Tag className="w-4 h-4 text-primary" /> By Category</CardTitle></CardHeader>
                      <CardContent className="space-y-2">
                        {stats.byCategory.map((c) => (
                          <div key={c.category} className="flex items-center justify-between">
                            <span className="text-sm font-medium capitalize">{c.category}</span>
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 rounded-full bg-primary/20 w-16 overflow-hidden"><div className="h-full rounded-full bg-primary" style={{ width: `${(c.count / stats.totalPrograms) * 100}%` }} /></div>
                              <Badge variant="secondary" className="text-xs w-7 justify-center">{c.count}</Badge>
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> By Type</CardTitle></CardHeader>
                      <CardContent className="space-y-2">
                        {stats.byType.map((t) => (
                          <div key={t.type} className="flex items-center justify-between">
                            <span className="text-sm font-medium capitalize">{t.type.replace("_", " ")}</span>
                            <Badge variant="secondary">{t.count}</Badge>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
                </div>
              )}
            </motion.div>
          )}

          {/* SUBMISSIONS */}
          {activeTab === "submissions" && (
            <motion.div key="submissions" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6">
                <h2 className="text-xl font-bold">Program Submissions</h2>
                <p className="text-sm text-muted-foreground">Organizations requesting to list their program on BayReach</p>
              </div>
              {loading ? (
                <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-xl" />)}</div>
              ) : submissions.length === 0 ? (
                <Card><CardContent className="py-16 text-center text-muted-foreground"><Plus className="w-10 h-10 mx-auto mb-3 opacity-30" /><p>No submissions yet.</p><p className="text-xs mt-1">Organizations can submit via the "For Orgs" page.</p></CardContent></Card>
              ) : (
                <div className="space-y-4">
                  {submissions.map((sub, i) => (
                    <motion.div key={sub.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                      <Card className={`border-2 ${sub.status === "pending" ? "border-amber-200 dark:border-amber-800" : sub.status === "approved" ? "border-green-200 dark:border-green-800" : "border-muted"}`}>
                        <CardContent className="p-5">
                          <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-bold">{sub.title}</h3>
                                <Badge className={`text-xs ${sub.status === "pending" ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" : sub.status === "approved" ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" : "bg-muted text-muted-foreground"}`}>
                                  {sub.status}
                                </Badge>
                                {sub.isFree && <Badge className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">Free</Badge>}
                              </div>
                              <p className="text-sm text-muted-foreground font-medium">{sub.orgName}</p>
                            </div>
                            <div className="flex gap-2 shrink-0">
                              {sub.status === "pending" && (
                                <>
                                  <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white gap-1.5" onClick={async () => {
                                    const res = await apiFetch(`/admin/submissions/${sub.id}/approve`, { method: "PUT" });
                                    if (res.ok) setSubmissions((prev) => prev.map((s) => s.id === sub.id ? { ...s, status: "approved" } : s));
                                  }}>
                                    <Check className="w-3.5 h-3.5" /> Approve
                                  </Button>
                                  <Button size="sm" variant="outline" className="text-destructive hover:text-destructive gap-1.5" onClick={async () => {
                                    const res = await apiFetch(`/admin/submissions/${sub.id}/reject`, { method: "PUT", body: JSON.stringify({}) });
                                    if (res.ok) setSubmissions((prev) => prev.map((s) => s.id === sub.id ? { ...s, status: "rejected" } : s));
                                  }}>
                                    <X className="w-3.5 h-3.5" /> Reject
                                  </Button>
                                </>
                              )}
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={async () => {
                                if (!confirm("Delete this submission?")) return;
                                const res = await apiFetch(`/admin/submissions/${sub.id}`, { method: "DELETE" });
                                if (res.ok) setSubmissions((prev) => prev.filter((s) => s.id !== sub.id));
                              }}><Trash2 className="w-3.5 h-3.5" /></Button>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{sub.description}</p>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{sub.city}</span>
                            <span className="capitalize">{sub.type.replace("_", " ")}</span>
                            <span>{sub.category}</span>
                            <span>Grades {sub.gradeMin}–{sub.gradeMax}</span>
                            {sub.deadline && <span>Deadline: {sub.deadline}</span>}
                            <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{sub.contactName} · {sub.contactEmail}</span>
                          </div>
                          <div className="mt-3 pt-3 border-t">
                            <a href={sub.applicationUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary flex items-center gap-1 hover:underline">
                              <ExternalLink className="w-3 h-3" /> {sub.applicationUrl}
                            </a>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* PROGRAMS */}
          {activeTab === "programs" && (
            <motion.div key="programs" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              {/* Add / Edit Form */}
              <AnimatePresence>
                {(addingProgram || editingProgram) && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mb-8">
                    <Card className="border-2 border-primary/30">
                      <CardHeader className="pb-4">
                        <CardTitle className="text-lg flex items-center gap-2">
                          {editingProgram ? <><Pencil className="w-4 h-4 text-primary" /> Edit Program</> : <><Plus className="w-4 h-4 text-primary" /> Add New Program</>}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ProgramForm
                          initial={editingProgram ?? EMPTY_PROGRAM}
                          onSave={handleSaveProgram}
                          onCancel={() => { setAddingProgram(false); setEditingProgram(null); }}
                          saving={saving}
                        />
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold">Programs</h2>
                  <p className="text-sm text-muted-foreground">{programs.length} total</p>
                </div>
                {!addingProgram && !editingProgram && (
                  <Button onClick={() => setAddingProgram(true)} className="gap-2">
                    <Plus className="w-4 h-4" /> Add Program
                  </Button>
                )}
              </div>

              {loading ? (
                <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
              ) : programs.length === 0 ? (
                <Card><CardContent className="py-16 text-center text-muted-foreground"><BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" /><p>No programs yet.</p></CardContent></Card>
              ) : (
                <div className="space-y-3">
                  {programs.map((program, i) => (
                    <motion.div key={program.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
                      <Card className={`hover:border-muted-foreground/30 transition-colors ${editingProgram?.id === program.id ? "border-primary/50 bg-primary/5" : ""}`}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                <h3 className="font-bold text-sm leading-tight">{program.title}</h3>
                                {program.isFeatured && <Badge className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Featured</Badge>}
                                {program.isFree && <Badge className="text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Free</Badge>}
                              </div>
                              <p className="text-xs text-muted-foreground mb-1.5">{program.organization}</p>
                              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{program.city}</span>
                                <span>•</span>
                                <span className="capitalize">{program.type.replace("_", " ")}</span>
                                <span>•</span>
                                <span>Grades {program.gradeMin}–{program.gradeMax}</span>
                                {program.deadline && <><span>•</span><span>Deadline: {program.deadline}</span></>}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" asChild>
                                <a href={`/program/${program.id}`} target="_blank" rel="noopener noreferrer"><ExternalLink className="w-3.5 h-3.5" /></a>
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => { setEditingProgram(program); setAddingProgram(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => deleteProgram(program.id)}>
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* SUBSCRIBERS */}
          {activeTab === "subscribers" && (
            <motion.div key="subscribers" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6"><h2 className="text-xl font-bold">Email Subscribers</h2><p className="text-sm text-muted-foreground">{subscribers.length} total</p></div>
              {loading ? (
                <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
              ) : subscribers.length === 0 ? (
                <Card><CardContent className="py-16 text-center text-muted-foreground"><Bell className="w-10 h-10 mx-auto mb-3 opacity-30" /><p>No subscribers yet.</p></CardContent></Card>
              ) : (
                <Card>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead><tr className="border-b"><th className="text-left p-4 font-semibold text-muted-foreground">Email</th><th className="text-left p-4 font-semibold text-muted-foreground hidden md:table-cell">Program</th><th className="text-left p-4 font-semibold text-muted-foreground hidden sm:table-cell">Date</th><th className="text-right p-4 font-semibold text-muted-foreground">Action</th></tr></thead>
                      <tbody>
                        {subscribers.map((sub, i) => (
                          <motion.tr key={sub.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                            <td className="p-4 font-medium">{sub.email}</td>
                            <td className="p-4 text-muted-foreground hidden md:table-cell">{sub.programTitle ? <span className="line-clamp-1">{sub.programTitle}</span> : <Badge variant="outline" className="text-xs">All saved</Badge>}</td>
                            <td className="p-4 text-muted-foreground hidden sm:table-cell">{format(new Date(sub.createdAt), "MMM d, yyyy")}</td>
                            <td className="p-4 text-right"><Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => deleteSubscriber(sub.id)}><Trash2 className="w-3.5 h-3.5" /></Button></td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </motion.div>
          )}

          {/* REVIEWS */}
          {activeTab === "reviews" && (
            <motion.div key="reviews" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-6"><h2 className="text-xl font-bold">Student Reviews</h2><p className="text-sm text-muted-foreground">{reviews.length} total</p></div>
              {loading ? (
                <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
              ) : reviews.length === 0 ? (
                <Card><CardContent className="py-16 text-center text-muted-foreground"><Star className="w-10 h-10 mx-auto mb-3 opacity-30" /><p>No reviews yet.</p></CardContent></Card>
              ) : (
                <div className="space-y-3">
                  {reviews.map((review, i) => (
                    <motion.div key={review.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                      <Card className="hover:border-muted-foreground/30 transition-colors">
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-2">
                                <span className="font-semibold">{review.reviewerName}</span>
                                {review.gradeLevel && <Badge variant="outline" className="text-xs">Grade {review.gradeLevel}</Badge>}
                                <StarRating rating={review.rating} />
                                <span className="text-xs text-muted-foreground ml-auto hidden sm:block">{format(new Date(review.createdAt), "MMM d, yyyy")}</span>
                              </div>
                              <p className="text-sm text-muted-foreground leading-relaxed mb-2">{review.comment}</p>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <ChevronRight className="w-3 h-3" /><span className="font-medium">{review.programTitle}</span>
                                {review.programCity && <span>— {review.programCity}</span>}
                              </div>
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive" onClick={() => deleteReview(review.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* SETTINGS */}
          {activeTab === "settings" && (
            <motion.div key="settings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-lg">
              <div className="mb-6">
                <h2 className="text-xl font-bold">Settings</h2>
                <p className="text-sm text-muted-foreground">Manage your admin account</p>
              </div>

              <Card className="border-2">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-primary" /> Change Admin Password
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <div>
                      <Label className="mb-1.5 block">Current Password</Label>
                      <div className="relative">
                        <Input
                          type={showPwCurrent ? "text" : "password"}
                          value={pwCurrent}
                          onChange={(e) => setPwCurrent(e.target.value)}
                          placeholder="Enter current password"
                          className="pr-10"
                          required
                        />
                        <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPwCurrent(!showPwCurrent)}>
                          {showPwCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <Label className="mb-1.5 block">New Password</Label>
                      <div className="relative">
                        <Input
                          type={showPwNew ? "text" : "password"}
                          value={pwNew}
                          onChange={(e) => setPwNew(e.target.value)}
                          placeholder="At least 8 characters"
                          className="pr-10"
                          required
                        />
                        <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPwNew(!showPwNew)}>
                          {showPwNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <Label className="mb-1.5 block">Confirm New Password</Label>
                      <Input
                        type="password"
                        value={pwConfirm}
                        onChange={(e) => setPwConfirm(e.target.value)}
                        placeholder="Re-enter new password"
                        required
                      />
                    </div>

                    <AnimatePresence>
                      {pwError && (
                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-sm text-destructive font-medium">
                          {pwError}
                        </motion.p>
                      )}
                      {pwSuccess && (
                        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 font-medium p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                          <Check className="w-4 h-4 shrink-0" /> Password updated successfully!
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <Button type="submit" className="w-full" disabled={pwSaving || !pwCurrent || !pwNew || !pwConfirm}>
                      <KeyRound className="w-4 h-4 mr-2" />
                      {pwSaving ? "Updating..." : "Update Password"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
