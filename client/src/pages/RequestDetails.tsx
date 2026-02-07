import { useRoute } from "wouter";
import { useServiceRequest, useUpdateServiceRequest } from "@/hooks/use-service-requests";
import { useProfile } from "@/hooks/use-profiles";
import { StatusBadge } from "@/components/request-status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Loader2, MapPin, Calendar, CheckCircle2, XCircle, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";

export default function RequestDetails() {
  const [, params] = useRoute("/requests/:id");
  const id = parseInt(params?.id || "0");
  
  const { data: request, isLoading } = useServiceRequest(id);
  const { data: profile } = useProfile();
  const updateRequest = useUpdateServiceRequest();
  
  const isWorker = profile?.role === "worker";

  if (isLoading) return <div className="flex justify-center p-20"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  if (!request) return <div>Request not found</div>;

  const handleStatusChange = (status: "accepted" | "in_progress" | "completed" | "cancelled") => {
    updateRequest.mutate({ id, status });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Link href="/dashboard" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold mb-2">{request.title}</h1>
          <div className="flex items-center gap-3">
             <StatusBadge status={request.status} />
             <span className="text-muted-foreground">•</span>
             <span className="capitalize text-muted-foreground">{request.serviceType}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
            {isWorker && request.status === 'pending' && (
                <Button onClick={() => handleStatusChange("accepted")}>Accept Job</Button>
            )}
            {isWorker && request.status === 'accepted' && (
                <Button onClick={() => handleStatusChange("in_progress")}>Start Job</Button>
            )}
            {isWorker && request.status === 'in_progress' && (
                <Button onClick={() => handleStatusChange("completed")} className="bg-green-600 hover:bg-green-700">
                    <CheckCircle2 className="mr-2 h-4 w-4" /> Mark Complete
                </Button>
            )}
             {!isWorker && request.status === 'pending' && (
                <Button variant="destructive" onClick={() => handleStatusChange("cancelled")}>
                    <XCircle className="mr-2 h-4 w-4" /> Cancel Request
                </Button>
            )}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            <span>{format(new Date(request.scheduledDate), "PPP")}</span>
                        </div>
                         <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            <span>{request.location}</span>
                        </div>
                    </div>
                    <Separator />
                    <div>
                        <h4 className="font-semibold mb-2">Description</h4>
                        <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                            {request.description}
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>

        <div className="space-y-6">
            {/* Customer/Worker Info Card */}
            <Card>
                <CardHeader>
                    <CardTitle>{isWorker ? "Customer" : "Assigned Pro"}</CardTitle>
                </CardHeader>
                <CardContent>
                    {request.workerId || isWorker ? (
                        <div className="flex items-center gap-4">
                            <Avatar className="h-12 w-12">
                                <AvatarFallback>U</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-medium">User ID: {isWorker ? request.customerId : request.workerId || "Pending..."}</p>
                                <p className="text-sm text-muted-foreground">
                                    {isWorker ? "Homeowner" : (request.workerId ? "Professional" : "Waiting for assignment")}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-4 text-muted-foreground text-sm">
                            Waiting for a professional to accept your request.
                        </div>
                    )}
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Pricing</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold font-display text-primary">
                        ${request.price ? (request.price / 100).toFixed(2) : "TBD"}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Estimated cost based on hourly rate.</p>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
