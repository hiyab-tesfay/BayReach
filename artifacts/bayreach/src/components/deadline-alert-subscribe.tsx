import { useState } from "react";
import { Bell, BellRing, Check, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion, AnimatePresence } from "framer-motion";
import { useSessionId } from "@/hooks/use-session-id";

interface Props {
  programId?: number;
  programTitle?: string;
  compact?: boolean;
}

export function DeadlineAlertSubscribe({ programId, programTitle, compact = false }: Props) {
  const sessionId = useSessionId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error" | "already">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [open, setOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !sessionId) return;
    setStatus("loading");
    setErrorMsg("");

    try {
      const body: Record<string, unknown> = { email: email.trim(), sessionId };
      if (programId) body["programId"] = programId;

      const res = await fetch("/api/notifications/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (res.status === 200) {
        setStatus("already");
      } else if (res.status === 201) {
        setStatus("success");
      } else {
        setErrorMsg(data.error ?? "Something went wrong.");
        setStatus("error");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
      setStatus("error");
    }
  };

  if (compact) {
    return (
      <div>
        <AnimatePresence mode="wait">
          {!open && status !== "success" && status !== "already" ? (
            <motion.div key="trigger" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 border-dashed"
                onClick={() => setOpen(true)}
              >
                <Bell className="w-3.5 h-3.5 text-primary" />
                Get deadline alerts
              </Button>
            </motion.div>
          ) : status === "success" || status === "already" ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 font-medium"
            >
              <Check className="w-4 h-4" />
              {status === "already" ? "Already subscribed!" : "Alerts set!"}
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              onSubmit={handleSubmit}
              className="flex gap-2"
            >
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-8 text-sm max-w-[200px]"
                required
                autoFocus
              />
              <Button type="submit" size="sm" className="h-8" disabled={status === "loading"}>
                {status === "loading" ? "..." : "Alert me"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-2"
                onClick={() => setOpen(false)}
              >
                ✕
              </Button>
            </motion.form>
          )}
        </AnimatePresence>
        {status === "error" && (
          <p className="text-xs text-destructive mt-1">{errorMsg}</p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 p-5">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center shrink-0 mt-0.5">
          <BellRing className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h3 className="font-bold text-sm mb-1">
            {programId ? "Get deadline reminders" : "Get alerts for all saved programs"}
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {programId
              ? `Enter your email and we'll remind you before ${programTitle ? `"${programTitle}"` : "this program"}'s deadline closes.`
              : "Enter your email to get deadline reminders for all your saved programs."}
          </p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {status === "success" || status === "already" ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
          >
            <div className="w-7 h-7 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center shrink-0">
              <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-green-800 dark:text-green-300">
                {status === "already" ? "You're already subscribed!" : "You're subscribed!"}
              </p>
              <p className="text-xs text-green-600 dark:text-green-400">
                We'll send reminders to <strong>{email}</strong> before deadlines.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label htmlFor="notif-email" className="sr-only">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="notif-email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                  required
                  maxLength={254}
                />
              </div>
            </div>
            {status === "error" && (
              <p className="text-xs text-destructive">{errorMsg}</p>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={status === "loading" || !email.trim()}
            >
              <Bell className="w-4 h-4 mr-2" />
              {status === "loading" ? "Subscribing..." : "Remind me before deadlines"}
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
