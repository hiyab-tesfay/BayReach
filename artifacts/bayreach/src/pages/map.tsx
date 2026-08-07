import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { MapPin, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetStatsByCity,
  getGetStatsByCityQueryKey,
  useListPrograms,
  getListProgramsQueryKey,
} from "@workspace/api-client-react";

const BAY_AREA_CITIES: Record<string, { x: number; y: number; label: string }> = {
  "San Francisco": { x: 175, y: 148, label: "San Francisco" },
  "Oakland": { x: 245, y: 155, label: "Oakland" },
  "Berkeley": { x: 238, y: 128, label: "Berkeley" },
  "Richmond": { x: 210, y: 105, label: "Richmond" },
  "Alameda": { x: 252, y: 170, label: "Alameda" },
  "Hayward": { x: 275, y: 210, label: "Hayward" },
  "Fremont": { x: 295, y: 245, label: "Fremont" },
  "Palo Alto": { x: 218, y: 310, label: "Palo Alto" },
  "Sunnyvale": { x: 230, y: 338, label: "Sunnyvale" },
  "Santa Clara": { x: 245, y: 355, label: "Santa Clara" },
  "San Jose": { x: 280, y: 370, label: "San Jose" },
  "Daly City": { x: 155, y: 188, label: "Daly City" },
  "San Mateo": { x: 180, y: 236, label: "San Mateo" },
  "Redwood City": { x: 195, y: 270, label: "Redwood City" },
};

export default function MapPage() {
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  const { data: cityStats, isLoading: statsLoading } = useGetStatsByCity({
    query: { queryKey: getGetStatsByCityQueryKey() },
  });

  const { data: cityPrograms, isLoading: programsLoading } = useListPrograms(
    selectedCity ? { city: selectedCity } : {},
    {
      query: {
        enabled: !!selectedCity,
        queryKey: getListProgramsQueryKey(selectedCity ? { city: selectedCity } : {}),
      },
    }
  );

  const getCountForCity = (city: string) => {
    return cityStats?.find((s) => s.city === city)?.count ?? 0;
  };

  const maxCount = Math.max(...(cityStats?.map((s) => s.count) ?? [1]));

  const getBubbleSize = (count: number) => {
    const base = 20;
    const max = 48;
    return base + ((count / maxCount) * (max - base));
  };

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold mb-2">Bay Area Opportunities Map</h1>
          <p className="text-muted-foreground">
            Click on a city to see programs available there.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Map */}
          <div className="lg:col-span-2">
            <Card className="overflow-hidden border-2">
              <CardContent className="p-0">
                <div className="relative bg-gradient-to-br from-teal-50 via-blue-50 to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-teal-950" style={{ paddingBottom: "75%" }}>
                  <svg
                    viewBox="0 0 500 500"
                    className="absolute inset-0 w-full h-full"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    {/* Bay water */}
                    <path
                      d="M 200 100 Q 215 130 210 160 Q 205 185 215 200 Q 225 215 230 240 Q 240 265 255 280 Q 265 295 270 315 L 310 315 Q 305 285 290 255 Q 275 225 265 200 Q 258 178 265 155 Q 272 132 260 115 Z"
                      fill="hsl(195 70% 75% / 0.4)"
                      stroke="hsl(195 60% 60% / 0.3)"
                      strokeWidth="1"
                    />
                    {/* Bay shore outline */}
                    <path
                      d="M 120 80 Q 150 85 175 100 Q 195 112 200 130 Q 205 150 195 175 Q 185 200 175 220 Q 165 245 165 270 Q 165 295 175 315 Q 185 335 200 355 Q 215 370 230 385 Q 248 395 265 400 Q 290 405 310 395"
                      fill="none"
                      stroke="hsl(210 30% 75% / 0.4)"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />

                    {/* City bubbles */}
                    {statsLoading
                      ? null
                      : Object.entries(BAY_AREA_CITIES).map(([city, pos]) => {
                          const count = getCountForCity(city);
                          const size = count > 0 ? getBubbleSize(count) : 22;
                          const isSelected = selectedCity === city;
                          const hasPrograms = count > 0;

                          return (
                            <g
                              key={city}
                              onClick={() => hasPrograms && setSelectedCity(isSelected ? null : city)}
                              style={{ cursor: hasPrograms ? "pointer" : "default" }}
                            >
                              {/* Pulse ring when selected */}
                              {isSelected && (
                                <circle
                                  cx={pos.x}
                                  cy={pos.y}
                                  r={size / 2 + 8}
                                  fill="none"
                                  stroke="hsl(181 60% 35%)"
                                  strokeWidth="2"
                                  opacity="0.5"
                                />
                              )}
                              <circle
                                cx={pos.x}
                                cy={pos.y}
                                r={size / 2}
                                fill={
                                  isSelected
                                    ? "hsl(181 60% 35%)"
                                    : hasPrograms
                                    ? "hsl(181 60% 35% / 0.75)"
                                    : "hsl(210 15% 75% / 0.5)"
                                }
                                stroke={isSelected ? "hsl(181 60% 25%)" : "hsl(181 60% 35% / 0.4)"}
                                strokeWidth="1.5"
                              />
                              {count > 0 && (
                                <text
                                  x={pos.x}
                                  y={pos.y + 1}
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                  fontSize={count > 9 ? "9" : "10"}
                                  fontWeight="700"
                                  fill="white"
                                >
                                  {count}
                                </text>
                              )}
                              <text
                                x={pos.x}
                                y={pos.y + size / 2 + 12}
                                textAnchor="middle"
                                fontSize="9"
                                fontWeight="600"
                                fill={isSelected ? "hsl(181 60% 30%)" : "hsl(210 25% 30%)"}
                                className="dark:fill-slate-300"
                              >
                                {pos.label}
                              </text>
                            </g>
                          );
                        })}

                    {/* Legend */}
                    <g transform="translate(20, 430)">
                      <circle cx="8" cy="8" r="8" fill="hsl(181 60% 35% / 0.75)" />
                      <text x="20" y="12" fontSize="9" fill="hsl(210 25% 40%)" className="dark:fill-slate-400">Programs available (click to explore)</text>
                    </g>
                  </svg>
                </div>

                <div className="p-4 border-t bg-muted/30 text-center text-xs text-muted-foreground">
                  Bubble size = number of programs. Click a city to see its programs.
                </div>
              </CardContent>
            </Card>
          </div>

          {/* City Programs Panel */}
          <div>
            {!selectedCity ? (
              <Card className="h-full">
                <CardContent className="flex flex-col items-center justify-center h-full py-16 text-center">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <MapPin className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">Select a City</h3>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    Click any bubble on the map to see programs available in that city.
                  </p>

                  {/* City list */}
                  {!statsLoading && cityStats && (
                    <div className="mt-6 w-full space-y-2 text-left">
                      {cityStats.slice(0, 8).map((stat) => (
                        <button
                          key={stat.city}
                          onClick={() => setSelectedCity(stat.city)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-muted transition-colors text-sm"
                        >
                          <span className="font-medium">{stat.city}</span>
                          <Badge variant="secondary" className="text-xs">{stat.count}</Badge>
                        </button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-xl font-bold">{selectedCity}</h2>
                      <p className="text-sm text-muted-foreground">
                        {getCountForCity(selectedCity)} programs
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedCity(null)}>
                      Clear
                    </Button>
                  </div>

                  {programsLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-lg" />)}
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                      {cityPrograms?.slice(0, 8).map((program, i) => (
                        <motion.div
                          key={program.id}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                        >
                          <Link href={`/program/${program.id}`}>
                            <div className="p-3 rounded-lg border bg-card hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer">
                              <div className="flex gap-2 mb-1">
                                <Badge variant="secondary" className="text-xs">{program.category}</Badge>
                                {program.isFree && <Badge className="text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Free</Badge>}
                              </div>
                              <h4 className="font-semibold text-sm line-clamp-2 leading-tight">{program.title}</h4>
                              <p className="text-xs text-muted-foreground mt-1">{program.organization}</p>
                            </div>
                          </Link>
                        </motion.div>
                      ))}
                      {cityPrograms && cityPrograms.length > 8 && (
                        <Button variant="outline" size="sm" className="w-full" asChild>
                          <Link href={`/explore?city=${selectedCity}`}>
                            View all {cityPrograms.length} programs <ArrowRight className="ml-2 w-3 h-3" />
                          </Link>
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
