import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Onboarding from "@/pages/Onboarding";
import { LayoutShell } from "@/components/layout-shell";
import FindWorkers from "@/pages/FindWorkers";
import CreateRequest from "@/pages/CreateRequest";
import RequestDetails from "@/pages/RequestDetails";

function AuthenticatedApp() {
    return (
        <LayoutShell>
            <Switch>
                <Route path="/dashboard" component={Dashboard} />
                <Route path="/" component={Dashboard} />
                <Route path="/profile" component={Onboarding} /> {/* Reusing onboarding form for profile editing */}
                <Route path="/find-workers" component={FindWorkers} />
                <Route path="/requests/new" component={CreateRequest} />
                <Route path="/requests/:id" component={RequestDetails} />
                <Route path="/requests" component={Dashboard} /> {/* Reuse dashboard for list view */}
                <Route component={NotFound} />
            </Switch>
        </LayoutShell>
    );
}

function Router() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!user) {
        return (
             <Switch>
                 <Route path="/" component={Landing} />
                 <Route component={Landing} /> {/* Redirect unauth to landing */}
             </Switch>
        );
    }

    return <AuthenticatedApp />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
