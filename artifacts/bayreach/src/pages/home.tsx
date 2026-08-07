import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Search, MapPin, Clock, ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  useGetFeaturedPrograms, 
  getGetFeaturedProgramsQueryKey,
  useGetProgramsDeadlineSoon,
  getGetProgramsDeadlineSoonQueryKey,
  useListCategories,
  getListCategoriesQueryKey,
  useGetStatsOverview,
  getGetStatsOverviewQueryKey
} from "@workspace/api-client-react";
import { ProgramCard } from "@/components/program-card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: featuredPrograms, isLoading: isFeaturedLoading } = useGetFeaturedPrograms({
    query: { queryKey: getGetFeaturedProgramsQueryKey() }
  });

  const { data: deadlinePrograms, isLoading: isDeadlineLoading } = useGetProgramsDeadlineSoon({
    query: { queryKey: getGetProgramsDeadlineSoonQueryKey() }
  });

  const { data: categories, isLoading: isCategoriesLoading } = useListCategories({
    query: { queryKey: getListCategoriesQueryKey() }
  });

  const { data: stats } = useGetStatsOverview({
    query: { queryKey: getGetStatsOverviewQueryKey() }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/explore?search=${encodeURIComponent(searchQuery)}`);
    } else {
      setLocation("/explore");
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-primary/10 pt-20 pb-32 lg:pt-32 lg:pb-48">
        <div className="absolute inset-0 z-0 opacity-30 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(0,0,0,0.15) 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge variant="secondary" className="mb-6 py-1.5 px-4 text-sm bg-primary/20 text-primary border-primary/20">
                For Bay Area High School Students
              </Badge>
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-foreground mb-6 leading-tight">
                Find your next <span className="text-primary block md:inline">big opportunity.</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
                Discover free and low-cost internships, summer programs, and volunteer opportunities across the Bay Area.
              </p>

              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input 
                    type="search"
                    placeholder="Search for stem camps, arts, leadership..."
                    className="pl-12 h-14 text-lg rounded-full border-2 focus-visible:ring-primary shadow-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button type="submit" size="lg" className="h-14 rounded-full px-8 text-lg font-bold shadow-sm">
                  Search
                </Button>
              </form>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-sm font-medium text-muted-foreground">
                <span>Popular:</span>
                {["internship", "volunteer", "stem_camp"].map((type) => (
                  <Link key={type} href={`/explore?type=${type}`}>
                    <Badge variant="outline" className="cursor-pointer hover:bg-secondary hover:text-secondary-foreground transition-colors py-1">
                      {type.replace("_", " ")}
                    </Badge>
                  </Link>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-background border-b">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-border/50">
            <div>
              <div className="text-4xl font-black text-primary mb-2">{stats?.totalPrograms || "500+"}</div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Programs</div>
            </div>
            <div>
              <div className="text-4xl font-black text-primary mb-2">{stats?.freePrograms || "300+"}</div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Free Options</div>
            </div>
            <div>
              <div className="text-4xl font-black text-primary mb-2">{stats?.totalCities || "15+"}</div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Bay Area Cities</div>
            </div>
            <div>
              <div className="text-4xl font-black text-primary mb-2">{stats?.deadlineSoon || "50+"}</div>
              <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Deadlines Soon</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold mb-3">Browse by Category</h2>
              <p className="text-muted-foreground">Find opportunities that match your interests.</p>
            </div>
            <Button variant="ghost" asChild className="hidden sm:flex">
              <Link href="/explore">View All <ArrowRight className="ml-2 w-4 h-4" /></Link>
            </Button>
          </div>

          {isCategoriesLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories?.slice(0, 8).map((category, index) => (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link href={`/explore?category=${category.slug}`}>
                    <div className="bg-card hover:bg-primary/5 border hover:border-primary/50 transition-colors p-6 rounded-xl text-center h-full flex flex-col items-center justify-center gap-3 cursor-pointer group">
                      <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl font-black group-hover:scale-110 transition-transform">
                        {category.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-card-foreground group-hover:text-primary transition-colors">{category.name}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{category.count} programs</p>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Programs */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold mb-3">Featured Opportunities</h2>
              <p className="text-muted-foreground">Hand-picked programs you shouldn't miss.</p>
            </div>
          </div>

          {isFeaturedLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-[400px] rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredPrograms?.slice(0, 3).map((program, i) => (
                <ProgramCard key={program.id} program={program} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Deadline Soon Banner */}
      <section className="py-16 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.4) 1px, transparent 0)', backgroundSize: '24px 24px' }} />
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                <Clock className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-bold mb-2">Deadlines Approaching</h2>
                <p className="text-primary-foreground/80 max-w-xl">
                  Don't miss out! {stats?.deadlineSoon || 0} programs have application deadlines in the next 30 days.
                </p>
              </div>
            </div>
            <Button size="lg" variant="secondary" asChild className="shrink-0 font-bold">
              <Link href="/explore">
                View Urgent Deadlines <ArrowUpRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-muted/30 text-center">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto bg-card border rounded-3xl p-10 md:p-16 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
            
            <h2 className="text-3xl md:text-4xl font-bold mb-4 relative z-10">Not sure where to start?</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto relative z-10">
              Take our quick 3-step quiz to get personalized recommendations based on your interests, grade level, and location.
            </p>
            <Button size="lg" asChild className="h-14 px-8 text-lg font-bold rounded-full relative z-10">
              <Link href="/recommendations">
                Get Matched Now
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
