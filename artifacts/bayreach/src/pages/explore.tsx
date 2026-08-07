import { useState, useEffect } from "react";
import { useSearch } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ProgramCard } from "@/components/program-card";
import {
  useListPrograms,
  getListProgramsQueryKey,
  useListCategories,
  getListCategoriesQueryKey,
} from "@workspace/api-client-react";

const CITIES = ["Oakland", "San Francisco", "San Jose", "Berkeley", "Fremont", "Alameda", "Richmond", "Hayward", "Palo Alto", "Sunnyvale", "Santa Clara", "Daly City", "San Mateo", "Redwood City"];
const TYPES = [
  { value: "internship", label: "Internship" },
  { value: "summer_program", label: "Summer Program" },
  { value: "scholarship", label: "Scholarship" },
  { value: "volunteer", label: "Volunteer" },
  { value: "college_prep", label: "College Prep" },
  { value: "extracurricular", label: "Extracurricular" },
  { value: "stem_camp", label: "STEM Camp" },
  { value: "leadership", label: "Leadership" },
];
const GRADES = ["9", "10", "11", "12"];

export default function Explore() {
  const search = useSearch();
  const params = new URLSearchParams(search);

  const [searchQuery, setSearchQuery] = useState(params.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
  const [city, setCity] = useState(params.get("city") || "all");
  const [category, setCategory] = useState(params.get("category") || "all");
  const [type, setType] = useState(params.get("type") || "all");
  const [gradeLevel, setGradeLevel] = useState(params.get("gradeLevel") || "all");
  const [isFreeOnly, setIsFreeOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const queryParams = {
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(city && city !== "all" && { city }),
    ...(category && category !== "all" && { category }),
    ...(type && type !== "all" && { type }),
    ...(gradeLevel && gradeLevel !== "all" && { gradeLevel }),
    ...(isFreeOnly && { isFree: true }),
  };

  const { data: programs, isLoading } = useListPrograms(queryParams, {
    query: { queryKey: getListProgramsQueryKey(queryParams) },
  });

  const { data: categories } = useListCategories({
    query: { queryKey: getListCategoriesQueryKey() },
  });

  const activeFilterCount = [
    city !== "all" ? 1 : 0,
    category !== "all" ? 1 : 0,
    type !== "all" ? 1 : 0,
    gradeLevel !== "all" ? 1 : 0,
    isFreeOnly ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const clearFilters = () => {
    setCity("all");
    setCategory("all");
    setType("all");
    setGradeLevel("all");
    setIsFreeOnly(false);
    setSearchQuery("");
  };

  const FilterPanel = () => (
    <div className="space-y-5">
      <div>
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">City</Label>
        <Select value={city} onValueChange={setCity}>
          <SelectTrigger><SelectValue placeholder="All Cities" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Cities</SelectItem>
            {CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Category</Label>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger><SelectValue placeholder="All Categories" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories?.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Opportunity Type</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger><SelectValue placeholder="All Types" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">Grade Level</Label>
        <Select value={gradeLevel} onValueChange={setGradeLevel}>
          <SelectTrigger><SelectValue placeholder="All Grades" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Grades</SelectItem>
            {GRADES.map((g) => <SelectItem key={g} value={g}>Grade {g}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
        <Switch id="free-only" checked={isFreeOnly} onCheckedChange={setIsFreeOnly} />
        <Label htmlFor="free-only" className="font-medium cursor-pointer">Free programs only</Label>
      </div>

      {activeFilterCount > 0 && (
        <Button variant="ghost" size="sm" onClick={clearFilters} className="w-full text-muted-foreground hover:text-destructive">
          <X className="w-4 h-4 mr-2" /> Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Header */}
      <div className="bg-background border-b sticky top-16 z-30">
        <div className="container mx-auto px-4 py-4">
          <div className="flex gap-3 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search programs, organizations, cities..."
                className="pl-9 h-11"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="h-11 gap-2 shrink-0">
                  <SlidersHorizontal className="w-4 h-4" />
                  <span className="hidden sm:inline">Filters</span>
                  {activeFilterCount > 0 && (
                    <Badge className="ml-1 h-5 w-5 p-0 text-xs flex items-center justify-center rounded-full">
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[320px] overflow-y-auto">
                <SheetHeader className="mb-6">
                  <SheetTitle>Filter Programs</SheetTitle>
                </SheetHeader>
                <FilterPanel />
              </SheetContent>
            </Sheet>
          </div>

          {/* Active filter chips */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {city !== "all" && <Badge variant="secondary" className="gap-1">{city} <button onClick={() => setCity("all")}><X className="w-3 h-3" /></button></Badge>}
              {category !== "all" && <Badge variant="secondary" className="gap-1">{category} <button onClick={() => setCategory("all")}><X className="w-3 h-3" /></button></Badge>}
              {type !== "all" && <Badge variant="secondary" className="gap-1">{TYPES.find(t => t.value === type)?.label} <button onClick={() => setType("all")}><X className="w-3 h-3" /></button></Badge>}
              {gradeLevel !== "all" && <Badge variant="secondary" className="gap-1">Grade {gradeLevel} <button onClick={() => setGradeLevel("all")}><X className="w-3 h-3" /></button></Badge>}
              {isFreeOnly && <Badge variant="secondary" className="gap-1">Free Only <button onClick={() => setIsFreeOnly(false)}><X className="w-3 h-3" /></button></Badge>}
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Results count */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {isLoading ? "Loading..." : `${programs?.length ?? 0} programs found`}
          </p>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[380px] rounded-xl" />
            ))}
          </div>
        ) : programs && programs.length > 0 ? (
          <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {programs.map((program, i) => (
                <ProgramCard key={program.id} program={program} index={i} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="text-center py-24">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">No programs found</h3>
            <p className="text-muted-foreground mb-6">Try adjusting your search or filters.</p>
            <Button onClick={clearFilters} variant="outline">Clear all filters</Button>
          </div>
        )}
      </div>
    </div>
  );
}
