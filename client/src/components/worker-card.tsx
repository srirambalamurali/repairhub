import { Profile } from "@shared/schema";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Clock } from "lucide-react";
import { Link } from "wouter";

interface WorkerCardProps {
  worker: Profile & { user?: { firstName: string; lastName: string; profileImageUrl: string } };
}

export function WorkerCard({ worker }: WorkerCardProps) {
  return (
    <Card className="card-hover overflow-hidden border-border/50 bg-card h-full flex flex-col">
      <CardHeader className="p-0 h-32 bg-gradient-to-br from-primary/10 to-primary/5 relative">
        <div className="absolute -bottom-10 left-6">
          <Avatar className="h-20 w-20 border-4 border-card shadow-lg">
            <AvatarImage src={worker.user?.profileImageUrl} />
            <AvatarFallback className="text-xl font-bold bg-primary/10 text-primary">
              {worker.user?.firstName?.[0]}{worker.user?.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
        </div>
        <div className="absolute top-4 right-4 bg-background/80 backdrop-blur px-3 py-1 rounded-full flex items-center gap-1 shadow-sm border">
          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
          <span className="font-bold text-sm">{Number(worker.rating).toFixed(1)}</span>
        </div>
      </CardHeader>
      
      <CardContent className="pt-12 px-6 flex-1">
        <h3 className="font-display font-bold text-lg mb-1">
          {worker.user?.firstName} {worker.user?.lastName}
        </h3>
        <div className="flex items-center text-muted-foreground text-sm mb-4">
          <MapPin className="h-3 w-3 mr-1" />
          {worker.location || "Location not set"}
        </div>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {worker.skills?.slice(0, 3).map((skill) => (
            <Badge key={skill} variant="secondary" className="bg-secondary/50 text-secondary-foreground">
              {skill}
            </Badge>
          ))}
          {(worker.skills?.length || 0) > 3 && (
            <Badge variant="outline">+{worker.skills!.length - 3}</Badge>
          )}
        </div>
        
        <p className="text-sm text-muted-foreground line-clamp-2">
          {worker.bio || "No bio available."}
        </p>
      </CardContent>
      
      <CardFooter className="px-6 pb-6 pt-0 flex items-center justify-between border-t border-border/50 mt-4 pt-4">
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Rate</span>
          <span className="font-display font-bold text-lg text-primary">
            ${((worker.hourlyRate || 0) / 100).toFixed(0)}
            <span className="text-sm text-muted-foreground font-normal">/hr</span>
          </span>
        </div>
        
        <Link href={`/workers/${worker.userId}`}>
          <Button>View Profile</Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
