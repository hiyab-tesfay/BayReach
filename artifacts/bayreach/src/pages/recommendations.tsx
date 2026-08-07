import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Sparkles, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ProgramCard } from "@/components/program-card";
import {
  useGetRecommendations,
  getGetRecommendationsQueryKey,
} from "@workspace/api-client-react";

const INTERESTS = [
  { label: "STEM", value: "stem" },
  { label: "Arts", value: "arts" },
  { label: "Sports", value: "sports" },
  { label: "Business", value: "business" },
  { label: "Leadership", value: "leadership" },
  { label: "Community Service", value: "community_service" },
  { label: "College Prep", value: "college_prep" },
  { label: "Internships", value: "internships" },
];

const CITIES = [
  "Oakland", "San Francisco", "San Jose", "Berkeley", "Fremont",
  "Alameda", "Richmond", "Hayward", "Palo Alto", "Sunnyvale",
  "Santa Clara", "Daly City", "San Mateo", "Redwood City",
];

const GRADES = ["9", "10", "11", "12"];

type Step = "interests" | "grade" | "city" | "results";

export default function Recommendations() {
  const [step, setStep] = useState<Step>("interests");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [gradeLevel, setGradeLevel] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [showResults, setShowResults] = useState(false);

  const queryParams = showResults
    ? {
        interests: selectedInterests.join(","),
        ...(gradeLevel && { gradeLevel }),
        ...(city && { city }),
      }
    : undefined;

  const { data: recommendations, isLoading } = useGetRecommendations(
    queryParams,
    {
      query: {
        enabled: showResults,
        queryKey: getGetRecommendationsQueryKey(queryParams),
      },
    }
  );

  const toggleInterest = (value: string) => {
    setSelectedInterests((prev) =>
      prev.includes(value) ? prev.filter((i) => i !== value) : [...prev, value]
    );
  };

  const handleGetMatches = () => {
    setShowResults(true);
    setStep("results");
  };

  const handleReset = () => {
    setSelectedInterests([]);
    setGradeLevel("");
    setCity("");
    setShowResults(false);
    setStep("interests");
  };

  const STEPS: Step[] = ["interests", "grade", "city"];
  const stepIndex = STEPS.indexOf(step);

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-10 max-w-3xl">

        {step !== "results" && (
          <div className="mb-10 text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-semibold mb-4">
              <Sparkles className="w-4 h-4" /> Personalized for you
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold mb-3">Find your perfect match</h1>
            <p className="text-muted-foreground">
              Answer 3 quick questions and we'll show you the best programs for you.
            </p>

            {/* Step indicator */}
            <div className="flex items-center justify-center gap-2 mt-6">
              {STEPS.map((s, i) => (
                <div
                  key={s}
                  className={`h-2 rounded-full transition-all ${
                    i <= stepIndex ? "w-8 bg-primary" : "w-2 bg-muted-foreground/30"
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* Step 1: Interests */}
          {step === "interests" && (
            <motion.div
              key="interests"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="bg-card border-2 rounded-2xl p-8">
                <h2 className="text-2xl font-bold mb-2">What are you into?</h2>
                <p className="text-muted-foreground mb-6">Pick all that apply — the more you choose, the better we can match.</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
                  {INTERESTS.map((interest) => {
                    const isSelected = selectedInterests.includes(interest.value);
                    return (
                      <motion.button
                        key={interest.value}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => toggleInterest(interest.value)}
                        className={`p-4 rounded-xl border-2 text-sm font-semibold transition-all ${
                          isSelected
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-background hover:border-primary/50 hover:bg-muted/50"
                        }`}
                      >
                        {interest.label}
                        {isSelected && (
                          <span className="block text-xs font-normal mt-0.5 text-primary/70">Selected</span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                <Button
                  onClick={() => setStep("grade")}
                  disabled={selectedInterests.length === 0}
                  size="lg"
                  className="w-full rounded-xl"
                >
                  Continue <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Grade */}
          {step === "grade" && (
            <motion.div
              key="grade"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="bg-card border-2 rounded-2xl p-8">
                <h2 className="text-2xl font-bold mb-2">What grade are you in?</h2>
                <p className="text-muted-foreground mb-6">We'll make sure programs match your grade level.</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                  {GRADES.map((grade) => (
                    <motion.button
                      key={grade}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setGradeLevel(grade)}
                      className={`p-5 rounded-xl border-2 text-lg font-bold transition-all ${
                        gradeLevel === grade
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background hover:border-primary/50 hover:bg-muted/50"
                      }`}
                    >
                      {grade}th
                    </motion.button>
                  ))}
                </div>

                <p className="text-xs text-muted-foreground text-center mb-4">Or skip to see all grade levels</p>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep("interests")} className="rounded-xl">
                    <ArrowLeft className="mr-2 w-4 h-4" /> Back
                  </Button>
                  <Button onClick={() => setStep("city")} size="lg" className="flex-1 rounded-xl">
                    {gradeLevel ? "Continue" : "Skip"} <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3: City */}
          {step === "city" && (
            <motion.div
              key="city"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="bg-card border-2 rounded-2xl p-8">
                <h2 className="text-2xl font-bold mb-2">Where are you located?</h2>
                <p className="text-muted-foreground mb-6">We'll prioritize opportunities near you.</p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-8">
                  {CITIES.map((c) => (
                    <motion.button
                      key={c}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setCity(c === city ? "" : c)}
                      className={`px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                        city === c
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background hover:border-primary/50 hover:bg-muted/50"
                      }`}
                    >
                      {c}
                    </motion.button>
                  ))}
                </div>

                <p className="text-xs text-muted-foreground text-center mb-4">Or skip to see all Bay Area programs</p>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep("grade")} className="rounded-xl">
                    <ArrowLeft className="mr-2 w-4 h-4" /> Back
                  </Button>
                  <Button onClick={handleGetMatches} size="lg" className="flex-1 rounded-xl font-bold">
                    <Sparkles className="mr-2 w-4 h-4" />
                    Get My Matches
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Results */}
          {step === "results" && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="mb-8 flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-extrabold mb-2">Your Matches</h1>
                  <div className="flex flex-wrap gap-2">
                    {selectedInterests.map((i) => (
                      <Badge key={i} variant="secondary">{i}</Badge>
                    ))}
                    {gradeLevel && <Badge variant="secondary">Grade {gradeLevel}</Badge>}
                    {city && <Badge variant="secondary">{city}</Badge>}
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={handleReset} className="shrink-0">
                  <RefreshCw className="w-3.5 h-3.5 mr-2" /> Retake Quiz
                </Button>
              </div>

              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-[380px] rounded-xl" />
                  ))}
                </div>
              ) : recommendations && recommendations.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {recommendations.map((program, i) => (
                    <ProgramCard key={program.id} program={program} index={i} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-card border-2 rounded-2xl">
                  <h3 className="text-xl font-bold mb-2">No exact matches found</h3>
                  <p className="text-muted-foreground mb-6">Try different interests or a different city.</p>
                  <Button onClick={handleReset}>Retake Quiz</Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
