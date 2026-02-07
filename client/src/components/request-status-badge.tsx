import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, XCircle, PlayCircle, CalendarCheck } from "lucide-react";

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  switch (status) {
    case "pending":
      return (
        <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-200 hover:bg-yellow-500/20 px-3 py-1 gap-1.5">
          <Clock className="h-3.5 w-3.5" /> Pending
        </Badge>
      );
    case "accepted":
      return (
        <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-200 hover:bg-blue-500/20 px-3 py-1 gap-1.5">
          <CalendarCheck className="h-3.5 w-3.5" /> Accepted
        </Badge>
      );
    case "in_progress":
      return (
        <Badge variant="outline" className="bg-purple-500/10 text-purple-600 border-purple-200 hover:bg-purple-500/20 px-3 py-1 gap-1.5">
          <PlayCircle className="h-3.5 w-3.5" /> In Progress
        </Badge>
      );
    case "completed":
      return (
        <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-200 hover:bg-green-500/20 px-3 py-1 gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5" /> Completed
        </Badge>
      );
    case "cancelled":
      return (
        <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-200 hover:bg-red-500/20 px-3 py-1 gap-1.5">
          <XCircle className="h-3.5 w-3.5" /> Cancelled
        </Badge>
      );
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}
