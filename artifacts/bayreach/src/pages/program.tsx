import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Calendar, GraduationCap, ExternalLink, Star, Bookmark, User } from "lucide-react";
import { DeadlineAlertSubscribe } from "@/components/deadline-alert-subscribe";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  useGetProgram,
  getGetProgramQueryKey,
  useListReviews,
  getListReviewsQueryKey,
  useCreateReview,
  useListBookmarks,
  getListBookmarksQueryKey,
  useCreateBookmark,
  useDeleteBookmark,
} from "@workspace/api-client-react";
import { useSessionId } from "@/hooks/use-session-id";
import { useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";

interface Props {
  id: number;
}

const TYPE_LABELS: Record<string, string> = {
  internship: "Internship",
  summer_program: "Summer Program",
  scholarship: "Scholarship",
  volunteer: "Volunteer",
  college_prep: "College Prep",
  extracurricular: "Extracurricular",
  stem_camp: "STEM Camp",
  leadership: "Leadership",
};

export default function ProgramDetail({ id }: Props) {
  const sessionId = useSessionId();
  const queryClient = useQueryClient();

  const { data: program, isLoading } = useGetProgram(id, {
    query: { enabled: !!id, queryKey: getGetProgramQueryKey(id) },
  });

  const { data: reviews = [], isLoading: reviewsLoading } = useListReviews(
    { programId: id },
    { query: { enabled: !!id, queryKey: getListReviewsQueryKey({ programId: id }) } }
  );

  const { data: bookmarks = [] } = useListBookmarks(
    { sessionId },
    { query: { enabled: !!sessionId, queryKey: getListBookmarksQueryKey({ sessionId }) } }
  );

  const createBookmark = useCreateBookmark();
  const deleteBookmark = useDeleteBookmark();
  const createReview = useCreateReview();

  const bookmark = bookmarks.find((b) => b.programId === id);
  const isBookmarked = !!bookmark;

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewerName, setReviewerName] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const toggleBookmark = () => {
    if (isBookmarked) {
      deleteBookmark.mutate(
        { id: bookmark.id },
        { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListBookmarksQueryKey({ sessionId }) }) }
      );
    } else {
      createBookmark.mutate(
        { data: { programId: id, sessionId } },
        { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListBookmarksQueryKey({ sessionId }) }) }
      );
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating || !comment.trim() || !reviewerName.trim()) return;
    setSubmitting(true);
    createReview.mutate(
      {
        data: {
          programId: id,
          rating,
          comment: comment.trim(),
          reviewerName: reviewerName.trim(),
          gradeLevel: gradeLevel ? parseInt(gradeLevel) : null,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListReviewsQueryKey({ programId: id }) });
          queryClient.invalidateQueries({ queryKey: getGetProgramQueryKey(id) });
          setSubmitted(true);
          setComment("");
          setReviewerName("");
          setRating(0);
          setGradeLevel("");
          setSubmitting(false);
        },
        onError: () => setSubmitting(false),
      }
    );
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-10 max-w-4xl">
        <Skeleton className="h-8 w-32 mb-8" />
        <Skeleton className="h-64 rounded-2xl mb-6" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }

  if (!program) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Program not found</h2>
        <Button asChild><Link href="/explore">Browse Programs</Link></Button>
      </div>
    );
  }

  const avgRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-muted/20"
    >
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back */}
        <Link href="/explore">
          <Button variant="ghost" size="sm" className="mb-6 -ml-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Explore
          </Button>
        </Link>

        {/* Main Card */}
        <Card className="mb-6 overflow-hidden border-2">
          <div className="bg-gradient-to-br from-primary/15 via-primary/5 to-transparent p-8">
            <div className="flex flex-wrap gap-2 mb-4">
              <Badge className="bg-primary/15 text-primary border-primary/30 font-medium">
                {program.category}
              </Badge>
              <Badge variant="outline">
                {TYPE_LABELS[program.type] || program.type}
              </Badge>
              {program.isFree ? (
                <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                  Free
                </Badge>
              ) : (
                program.cost && <Badge variant="secondary">{program.cost}</Badge>
              )}
              {program.isFeatured && (
                <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                  Featured
                </Badge>
              )}
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold mb-2 leading-tight">{program.title}</h1>
            <p className="text-lg font-medium text-muted-foreground mb-6">{program.organization}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary shrink-0" />
                <span>{program.city}{program.district ? `, ${program.district}` : ""}</span>
              </div>
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-primary shrink-0" />
                <span>Grades {program.gradeMin}–{program.gradeMax}</span>
              </div>
              {program.deadline && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary shrink-0" />
                  <span>Deadline: {format(parseISO(program.deadline), "MMM d, yyyy")}</span>
                </div>
              )}
              {avgRating && (
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 fill-primary text-primary shrink-0" />
                  <span>{avgRating.toFixed(1)} ({reviews.length} reviews)</span>
                </div>
              )}
            </div>
          </div>

          <CardContent className="p-8 pt-6">
            <div className="flex flex-col sm:flex-row gap-3 mb-5">
              <Button size="lg" className="flex-1 h-12 font-bold text-base" asChild>
                <a href={program.applicationUrl} target="_blank" rel="noopener noreferrer">
                  Apply Now <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </Button>
              <Button
                size="lg"
                variant={isBookmarked ? "default" : "outline"}
                className="h-12 gap-2"
                onClick={toggleBookmark}
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-current" : ""}`} />
                {isBookmarked ? "Saved" : "Save"}
              </Button>
            </div>

            {program.deadline && (
              <div className="mb-6">
                <DeadlineAlertSubscribe
                  programId={program.id}
                  programTitle={program.title}
                />
              </div>
            )}

            <Separator className="mb-8" />

            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold mb-3">About this program</h2>
                <p className="text-muted-foreground leading-relaxed">{program.description}</p>
              </div>

              {program.startDate && (
                <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl bg-muted/50">
                  {program.startDate && (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Start Date</div>
                      <div className="font-medium">{program.startDate}</div>
                    </div>
                  )}
                  {program.endDate && (
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">End Date</div>
                      <div className="font-medium">{program.endDate}</div>
                    </div>
                  )}
                </div>
              )}

              {program.careerPathway && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Career Pathway</div>
                  <Badge variant="secondary" className="text-sm">{program.careerPathway}</Badge>
                </div>
              )}

              {program.tags && (program.tags as string[]).length > 0 && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Tags</div>
                  <div className="flex flex-wrap gap-2">
                    {(program.tags as string[]).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Reviews */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Student Reviews
              {reviews.length > 0 && (
                <Badge variant="secondary">{reviews.length}</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {reviewsLoading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
              </div>
            ) : reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-xl bg-muted/40 border"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <div className="font-semibold text-sm">{review.reviewerName}</div>
                          {review.gradeLevel && (
                            <div className="text-xs text-muted-foreground">Grade {review.gradeLevel}</div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${i < review.rating ? "fill-primary text-primary" : "text-muted-foreground"}`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{review.comment}</p>
                    <div className="text-xs text-muted-foreground mt-2">
                      {format(new Date(review.createdAt), "MMM d, yyyy")}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No reviews yet. Be the first to share your experience!</p>
            )}
          </CardContent>
        </Card>

        {/* Write Review */}
        <Card>
          <CardHeader>
            <CardTitle>Share Your Experience</CardTitle>
          </CardHeader>
          <CardContent>
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-6"
              >
                <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-3">
                  <Star className="w-6 h-6 text-green-600 dark:text-green-400 fill-current" />
                </div>
                <h3 className="font-bold mb-1">Review submitted!</h3>
                <p className="text-sm text-muted-foreground">Thanks for helping other students discover this program.</p>
                <Button variant="ghost" size="sm" className="mt-4" onClick={() => setSubmitted(false)}>
                  Write another review
                </Button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <Label className="mb-2 block">Rating</Label>
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        className="p-1 transition-transform hover:scale-110"
                        onMouseEnter={() => setHoverRating(i + 1)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(i + 1)}
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            i < (hoverRating || rating) ? "fill-primary text-primary" : "text-muted-foreground"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="reviewer-name" className="mb-1.5 block">Your name (first name is fine)</Label>
                    <Input
                      id="reviewer-name"
                      placeholder="e.g. Marcus T."
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="grade" className="mb-1.5 block">Grade level (optional)</Label>
                    <Select value={gradeLevel} onValueChange={setGradeLevel}>
                      <SelectTrigger id="grade"><SelectValue placeholder="Select grade" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="9">9th Grade</SelectItem>
                        <SelectItem value="10">10th Grade</SelectItem>
                        <SelectItem value="11">11th Grade</SelectItem>
                        <SelectItem value="12">12th Grade</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="comment" className="mb-1.5 block">Your review</Label>
                  <Textarea
                    id="comment"
                    placeholder="What was your experience like? Would you recommend it to other students?"
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  disabled={!rating || !comment.trim() || !reviewerName.trim() || submitting}
                  className="w-full"
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
