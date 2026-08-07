import { motion } from "framer-motion";
import { Link } from "wouter";
import { Bookmark, MapPin, Calendar, DollarSign, Star, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCreateBookmark, useDeleteBookmark, useListBookmarks, getListBookmarksQueryKey } from "@workspace/api-client-react";
import { useSessionId } from "@/hooks/use-session-id";
import type { Program } from "@workspace/api-client-react/src/generated/api.schemas";
import { useQueryClient } from "@tanstack/react-query";
import { format, isPast, parseISO } from "date-fns";

interface ProgramCardProps {
  program: Program;
  index?: number;
}

export function ProgramCard({ program, index = 0 }: ProgramCardProps) {
  const sessionId = useSessionId();
  const queryClient = useQueryClient();
  
  const { data: bookmarks = [] } = useListBookmarks(
    { sessionId },
    { query: { enabled: !!sessionId, queryKey: getListBookmarksQueryKey({ sessionId }) } }
  );

  const createBookmark = useCreateBookmark();
  const deleteBookmark = useDeleteBookmark();

  const bookmark = bookmarks.find((b) => b.programId === program.id);
  const isBookmarked = !!bookmark;

  const toggleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isBookmarked) {
      deleteBookmark.mutate(
        { id: bookmark.id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListBookmarksQueryKey({ sessionId }) });
          }
        }
      );
    } else {
      createBookmark.mutate(
        { data: { programId: program.id, sessionId } },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListBookmarksQueryKey({ sessionId }) });
          }
        }
      );
    }
  };

  const isDeadlineSoon = program.deadline && !isPast(parseISO(program.deadline)) && 
    (parseISO(program.deadline).getTime() - new Date().getTime()) < 30 * 24 * 60 * 60 * 1000;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Link href={`/program/${program.id}`}>
        <Card className="h-full flex flex-col hover-elevate transition-all group cursor-pointer overflow-hidden border-2 hover:border-primary/50">
          <CardHeader className="p-5 pb-4 relative">
            <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
              <Button
                variant={isBookmarked ? "default" : "secondary"}
                size="icon"
                className={`rounded-full shadow-sm transition-transform ${isBookmarked ? "scale-110" : "hover:scale-110"}`}
                onClick={toggleBookmark}
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-current" : ""}`} />
              </Button>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-3 pr-10">
              <Badge variant="secondary" className="bg-secondary/50 text-secondary-foreground font-medium">
                {program.category}
              </Badge>
              {program.isFree && (
                <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400">
                  Free
                </Badge>
              )}
              {isDeadlineSoon && (
                <Badge variant="destructive" className="animate-pulse">
                  Deadline Soon
                </Badge>
              )}
            </div>

            <h3 className="font-bold text-xl line-clamp-2 leading-tight group-hover:text-primary transition-colors">
              {program.title}
            </h3>
            <p className="text-sm font-medium text-muted-foreground mt-1">
              {program.organization}
            </p>
          </CardHeader>

          <CardContent className="p-5 pt-0 flex-1 flex flex-col gap-3">
            <p className="text-sm text-muted-foreground line-clamp-3 mb-2 flex-1">
              {program.description}
            </p>

            <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 shrink-0 text-primary" />
                <span className="truncate">{program.city}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 shrink-0 text-primary" />
                <span className="truncate">Grades {program.gradeMin}-{program.gradeMax}</span>
              </div>
              {program.deadline && (
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 shrink-0 text-primary" />
                  <span className="truncate">
                    {format(parseISO(program.deadline), "MMM d, yyyy")}
                  </span>
                </div>
              )}
              {!program.isFree && program.cost && (
                <div className="flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 shrink-0 text-primary" />
                  <span className="truncate">{program.cost}</span>
                </div>
              )}
            </div>
          </CardContent>

          <CardFooter className="p-5 pt-0 border-t mt-auto">
            <div className="w-full flex items-center justify-between pt-4">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-primary text-primary" />
                <span className="text-sm font-medium">
                  {program.averageRating ? program.averageRating.toFixed(1) : "New"}
                </span>
                <span className="text-xs text-muted-foreground">
                  ({program.reviewCount || 0})
                </span>
              </div>
              <span className="text-sm font-bold text-primary flex items-center gap-1">
                View Details
              </span>
            </div>
          </CardFooter>
        </Card>
      </Link>
    </motion.div>
  );
}
