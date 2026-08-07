import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Explore from "@/pages/explore";
import MapPage from "@/pages/map";
import ProgramDetail from "@/pages/program";
import Saved from "@/pages/saved";
import Recommendations from "@/pages/recommendations";
import Admin from "@/pages/admin";
import Submit from "@/pages/submit";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,
      retry: 1,
    },
  },
});

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <Layout><Home /></Layout>} />
      <Route path="/explore" component={() => <Layout><Explore /></Layout>} />
      <Route path="/map" component={() => <Layout><MapPage /></Layout>} />
      <Route path="/program/:id" component={({ params }) => <Layout><ProgramDetail id={Number(params.id)} /></Layout>} />
      <Route path="/saved" component={() => <Layout><Saved /></Layout>} />
      <Route path="/recommendations" component={() => <Layout><Recommendations /></Layout>} />
      <Route path="/submit" component={() => <Layout><Submit /></Layout>} />
      <Route path="/admin" component={() => <Admin />} />
      <Route component={() => <Layout><NotFound /></Layout>} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
