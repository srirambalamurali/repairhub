import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profiles";
import { useServiceRequests } from "@/hooks/use-service-requests";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/request-status-badge";
import { Loader2, Plus, Calendar, MapPin, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import Onboarding from "./Onboarding";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile();
  
  // Conditionally fetch requests based on role
  const isWorker = profile?.role === "worker";
  const { data: requests, isLoading: requestsLoading } = useServiceRequests(
    isWorker ? { role: "worker", status: "pending" } : { role: "customer" }
  );

  if (profileLoading) return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  
  // If no profile (and not loading), redirect to onboarding
  if (!profile) return <Onboarding />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back, {user?.firstName}. Here's what's happening.
          </p>
        </div>
        {!isWorker && (
            <Link href="/requests/new">
                <Button size="lg" className="shadow-lg shadow-primary/20">
                    <Plus className="mr-2 h-5 w-5" /> Book Service
                </Button>
            </Link>
        )}
      </div>

      {/* Stats Cards - Simplified for MVP */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display">
                {requestsLoading ? "..." : requests?.length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Jobs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display">
              {requestsLoading ? "..." : requests?.filter(r => r.status === 'in_progress' || r.status === 'accepted').length || 0}
            </div>
          </CardContent>
        </Card>
        {isWorker && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Rating</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-display text-primary">
                {profile.rating ? Number(profile.rating).toFixed(1) : "N/A"}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent Requests Table */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold font-display">
            {isWorker ? "New Opportunities" : "Recent Requests"}
        </h2>
        
        {requestsLoading ? (
             <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
        ) : requests?.length === 0 ? (
            <Card className="p-12 text-center border-dashed">
                <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
                    <Calendar className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-1">No requests found</h3>
                <p className="text-muted-foreground mb-4">
                    {isWorker ? "Check back later for new jobs." : "Create your first service request today."}
                </p>
                {!isWorker && (
                    <Link href="/requests/new">
                        <Button>Create Request</Button>
                    </Link>
                )}
            </Card>
        ) : (
            <div className="grid gap-4">
                {requests?.slice(0, 5).map((request) => (
                    <div key={request.id} className="group bg-card rounded-xl border p-4 hover:border-primary/50 transition-all hover:shadow-md flex flex-col md:flex-row gap-4 items-start md:items-center">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-1">
                                <h3 className="font-semibold text-lg">{request.title}</h3>
                                <StatusBadge status={request.status} />
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                    <Calendar className="h-3.5 w-3.5" /> 
                                    {format(new Date(request.scheduledDate), "MMM d, yyyy")}
                                </span>
                                <span className="flex items-center gap-1">
                                    <MapPin className="h-3.5 w-3.5" /> 
                                    {request.location}
                                </span>
                            </div>
                        </div>
                        <Link href={`/requests/${request.id}`}>
                            <Button variant="outline" className="group-hover:bg-primary group-hover:text-primary-foreground">
                                View Details <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
}
