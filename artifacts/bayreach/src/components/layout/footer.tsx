import { Link } from "wouter";
import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-background mt-auto">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link href="/" className="font-bold text-xl text-primary tracking-tight">
              BayReach
            </Link>
            <p className="mt-4 text-sm text-muted-foreground max-w-sm">
              Discover free and low-cost opportunities for high school students across the Bay Area. Connect, grow, and build your future.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-4">Explore</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/explore" className="text-muted-foreground hover:text-primary transition-colors">Search Programs</Link>
              </li>
              <li>
                <Link href="/map" className="text-muted-foreground hover:text-primary transition-colors">Interactive Map</Link>
              </li>
              <li>
                <Link href="/recommendations" className="text-muted-foreground hover:text-primary transition-colors">Get Recommendations</Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4">Resources</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/saved" className="text-muted-foreground hover:text-primary transition-colors">Saved Programs</Link>
              </li>
              <li>
                <Link href="/explore?type=scholarship" className="text-muted-foreground hover:text-primary transition-colors">Scholarships</Link>
              </li>
              <li>
                <Link href="/explore?type=internship" className="text-muted-foreground hover:text-primary transition-colors">Internships</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>Built for Bay Area Students.</p>
          <p className="font-semibold text-foreground">Designed &amp; developed by Sahil Verma</p>
        </div>
      </div>
    </footer>
  );
}
