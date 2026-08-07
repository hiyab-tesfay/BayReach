import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Bookmark, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProgramCard } from "@/components/program-card";
import { DeadlineAlertSubscribe } from "@/components/deadline-alert-subscribe";
import { useListBookmarks, getListBookmarksQueryKey } from "@workspace/api-client-react";
import { useSessionId } from "@/hooks/use-session-id";

export default function Saved() {
  const sessionId = useSessionId();

  const { data: bookmarks = [], isLoading } = useListBookmarks(
    { sessionId },
    { query: { enabled: !!sessionId, queryKey: getListBookmarksQueryKey({ sessionId }) } }
  );

  const programs = bookmarks.map((b) => b.program).filter(Boolean);

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-10 max-w-5xl">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold mb-2">Saved Programs</h1>
            <p className="text-muted-foreground">
              {programs.length > 0
                ? `You have ${programs.length} saved program${programs.length !== 1 ? "s" : ""}.`
                : "Programs you bookmark will appear here."}
            </p>
          </div>
        </div>

        {/* Deadline alert banner — shows when user has saved programs */}
        {!isLoading && programs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <DeadlineAlertSubscribe />
          </motion.div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-[380px] rounded-xl" />
            ))}
          </div>
        ) : programs.length > 0 ? (
          <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {programs.map((program, i) => (
                program && <ProgramCard key={program.id} program={program} index={i} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24"
          >
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Bookmark className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-3">No saved programs yet</h2>
            <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
              Browse opportunities and tap the bookmark icon on any program to save it here for later.
            </p>
            <Button size="lg" asChild className="rounded-full px-8">
              <Link href="/explore">
                Browse Opportunities <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
