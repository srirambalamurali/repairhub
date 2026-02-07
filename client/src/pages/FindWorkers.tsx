import { useWorkers } from "@/hooks/use-profiles";
import { WorkerCard } from "@/components/worker-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Search, MapPin } from "lucide-react";
import { useState } from "react";

export default function FindWorkers() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  
  const { data: workers, isLoading } = useWorkers(
    activeSearch ? { search: activeSearch, location } : undefined
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(search);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b pb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Find Professionals</h1>
          <p className="text-muted-foreground mt-2">
            Browse our directory of vetted home repair experts.
          </p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 p-6 bg-card rounded-xl border shadow-sm">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
          <Input 
            className="pl-10 h-11" 
            placeholder="Search by skill (e.g. Plumber, Electrician)..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex-1 relative">
          <MapPin className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
          <Input 
            className="pl-10 h-11" 
            placeholder="Location (e.g. New York)..." 
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>
        <Button size="lg" className="h-11 px-8">Search</Button>
      </form>

      {isLoading ? (
        <div className="flex justify-center p-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      ) : workers?.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed">
            <h3 className="text-xl font-bold mb-2">No professionals found</h3>
            <p className="text-muted-foreground">Try adjusting your search terms.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {workers?.map((worker) => (
            <WorkerCard key={worker.id} worker={worker} />
          ))}
        </div>
      )}
    </div>
  );
}
