import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Building2, Mail, User, MapPin, BookOpen, CheckCircle2, ChevronRight, ExternalLink, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "") + "/api";

const TYPES = [
  { value: "internship", label: "Internship" },
  { value: "summer_program", label: "Summer Program" },
  { value: "scholarship", label: "Scholarship" },
  { value: "volunteer", label: "Volunteer Opportunity" },
  { value: "college_prep", label: "College Prep" },
  { value: "extracurricular", label: "Extracurricular" },
  { value: "stem_camp", label: "STEM Camp" },
  { value: "leadership", label: "Leadership Program" },
];

const CATEGORIES = [
  "STEM", "Arts", "Business", "Healthcare", "Law", "Environment",
  "Social Justice", "Technology", "Engineering", "Math", "Science",
  "Humanities", "Community Service", "Sports", "Music", "Other",
];

const CITIES = [
  "Oakland", "San Francisco", "San Jose", "Berkeley", "Fremont",
  "Alameda", "Richmond", "Hayward", "Palo Alto", "Sunnyvale",
  "Santa Clara", "Daly City", "San Mateo", "Redwood City", "Other",
];

const EMPTY = {
  orgName: "", contactName: "", contactEmail: "",
  title: "", category: "", type: "", city: "",
  isFree: false, cost: "", gradeMin: 9, gradeMax: 12,
  description: "", applicationUrl: "https://",
  deadline: "", startDate: "", endDate: "", careerPathway: "",
};

export default function SubmitPage() {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const set = (key: keyof typeof form, value: unknown) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        cost: form.cost || null,
        deadline: form.deadline || null,
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        careerPathway: form.careerPathway || null,
        gradeMin: Number(form.gradeMin),
        gradeMax: Number(form.gradeMax),
      };
      const res = await fetch(`${API_BASE}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) setSuccess(true);
      else setError(data.error ?? "Submission failed. Please try again.");
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl font-extrabold mb-3">Submission Received!</h2>
          <p className="text-muted-foreground mb-6">
            Thank you for submitting <strong>{form.title}</strong>. Our team will review it and add it to BayReach if it meets our guidelines. We'll be in touch at <strong>{form.contactEmail}</strong>.
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => { setSuccess(false); setForm(EMPTY); }}>
              Submit Another
            </Button>
            <Button asChild>
              <a href="/explore">Browse Programs</a>
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

        {/* Header */}
        <div className="text-center mb-10">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">For Organizations</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-4">List Your Program on BayReach</h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Reach thousands of Bay Area high school students looking for internships, camps, scholarships, and more. Submissions are reviewed and approved by our team.
          </p>
        </div>

        {/* Benefits */}
        <div className="grid sm:grid-cols-3 gap-4 mb-10">
          {[
            { icon: "🎯", title: "Targeted Reach", desc: "Connect directly with motivated Bay Area students" },
            { icon: "✅", title: "Free to List", desc: "No cost to submit — we review all programs for quality" },
            { icon: "⚡", title: "Quick Review", desc: "Most submissions are reviewed within 48 hours" },
          ].map((b) => (
            <Card key={b.title} className="bg-muted/30">
              <CardContent className="p-4 text-center">
                <div className="text-2xl mb-2">{b.icon}</div>
                <p className="font-semibold text-sm mb-1">{b.title}</p>
                <p className="text-xs text-muted-foreground">{b.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Form */}
        <Card className="border-2">
          <CardContent className="p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-8">

              {/* Contact Info */}
              <div>
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary" /> Organization & Contact
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <Label className="mb-1.5 block">Organization Name *</Label>
                    <Input value={form.orgName} onChange={(e) => set("orgName", e.target.value)} placeholder="e.g. Oakland STEM Alliance" required />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">Your Name *</Label>
                    <Input value={form.contactName} onChange={(e) => set("contactName", e.target.value)} placeholder="First and last name" required />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">Contact Email *</Label>
                    <Input type="email" value={form.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} placeholder="you@organization.org" required />
                  </div>
                </div>
              </div>

              <div className="border-t" />

              {/* Program Info */}
              <div>
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" /> Program Details
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <Label className="mb-1.5 block">Program Title *</Label>
                    <Input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Summer STEM Bootcamp 2025" required />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">Category *</Label>
                    <Select value={form.category} onValueChange={(v) => set("category", v)} required>
                      <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="mb-1.5 block">Program Type *</Label>
                    <Select value={form.type} onValueChange={(v) => set("type", v)} required>
                      <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                      <SelectContent>
                        {TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="mb-1.5 block">City *</Label>
                    <Select value={form.city} onValueChange={(v) => set("city", v)} required>
                      <SelectTrigger><SelectValue placeholder="Select city" /></SelectTrigger>
                      <SelectContent>
                        {CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="mb-1.5 block">Career Pathway</Label>
                    <Input value={form.careerPathway} onChange={(e) => set("careerPathway", e.target.value)} placeholder="e.g. Technology, Healthcare" />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="mb-1.5 block">Description *</Label>
                    <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={5} placeholder="Describe your program — what students will do, learn, and gain. Be specific!" required minLength={10} />
                    <p className="text-xs text-muted-foreground mt-1">{form.description.length}/5000 characters</p>
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="mb-1.5 block">Application / Program URL *</Label>
                    <Input value={form.applicationUrl} onChange={(e) => set("applicationUrl", e.target.value)} placeholder="https://yourorganization.org/apply" required />
                  </div>
                </div>
              </div>

              <div className="border-t" />

              {/* Logistics */}
              <div>
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" /> Logistics
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="mb-1.5 block">Grade Min</Label>
                    <Select value={String(form.gradeMin)} onValueChange={(v) => set("gradeMin", parseInt(v))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{[9,10,11,12].map((g) => <SelectItem key={g} value={String(g)}>Grade {g}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="mb-1.5 block">Grade Max</Label>
                    <Select value={String(form.gradeMax)} onValueChange={(v) => set("gradeMax", parseInt(v))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{[9,10,11,12].map((g) => <SelectItem key={g} value={String(g)}>Grade {g}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="mb-1.5 block">Application Deadline</Label>
                    <Input type="date" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} />
                  </div>
                  <div className="flex flex-col gap-3 justify-end pb-1">
                    <div className="flex items-center gap-3">
                      <Switch id="is-free" checked={form.isFree} onCheckedChange={(v) => set("isFree", v)} />
                      <Label htmlFor="is-free" className="cursor-pointer font-medium">This program is free</Label>
                    </div>
                    {!form.isFree && (
                      <Input value={form.cost} onChange={(e) => set("cost", e.target.value)} placeholder="Cost (e.g. $200, free with aid)" className="h-8 text-sm" />
                    )}
                  </div>
                  <div>
                    <Label className="mb-1.5 block">Start Date</Label>
                    <Input type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">End Date</Label>
                    <Input type="date" value={form.endDate} onChange={(e) => set("endDate", e.target.value)} />
                  </div>
                </div>
              </div>

              {/* Guidelines note */}
              <div className="flex gap-3 p-4 rounded-xl bg-muted/40 text-sm text-muted-foreground">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-primary" />
                <p>By submitting, you confirm this program is legitimate, free or low-cost for Bay Area high school students, and that all information is accurate. Programs promoting paid services over $500 without financial aid will not be approved.</p>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-destructive font-medium">{error}</motion.p>
                )}
              </AnimatePresence>

              <Button type="submit" size="lg" className="w-full font-bold text-base" disabled={submitting || !form.orgName || !form.contactName || !form.contactEmail || !form.title || !form.category || !form.type || !form.city || !form.description || !form.applicationUrl}>
                <ChevronRight className="w-5 h-5 mr-2" />
                {submitting ? "Submitting..." : "Submit for Review"}
              </Button>
            </form>
          </CardContent>
        </Card>

      </motion.div>
    </div>
  );
}
