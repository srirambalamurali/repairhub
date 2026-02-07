import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, ShieldCheck, Star } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <header className="border-b bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="font-display font-bold text-2xl text-primary flex items-center gap-2">
            <ShieldCheck className="h-8 w-8" />
            RepairHub
          </div>
          <div className="flex items-center gap-4">
            <Link href="/api/login">
              <Button variant="ghost" className="hidden sm:flex">Log In</Button>
            </Link>
            <Link href="/api/login">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-32 lg:pt-32 bg-gradient-to-b from-background to-secondary/30">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <Star className="h-4 w-4 fill-primary" />
              Rated #1 Home Service Platform
            </div>
            <h1 className="text-5xl lg:text-7xl font-display font-bold tracking-tight text-foreground mb-8 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
              Professional Home Repair <br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                Made Simple.
              </span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
              Connect with vetted professionals for plumbing, electrical, HVAC, and more. 
              Enterprise-grade reliability for your everyday needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in fade-in slide-in-from-bottom-10 duration-700 delay-300">
              <Link href="/api/login">
                <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all">
                  Find a Professional <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/api/login">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full bg-background/50 backdrop-blur hover:bg-background">
                  Join as a Pro
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -z-10" />
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-card border-y">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Vetted Professionals",
                desc: "Every worker passes strict background checks and skills assessments.",
                icon: ShieldCheck
              },
              {
                title: "Transparent Pricing",
                desc: "Know the estimated cost upfront. No hidden fees or surprises.",
                icon: CheckCircle2
              },
              {
                title: "Satisfaction Guaranteed",
                desc: "If you're not happy with the work, we'll make it right.",
                icon: Star
              }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-2xl bg-background border hover:border-primary/50 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold font-display mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hero Image Section with Unsplash */}
      <section className="py-24 container mx-auto px-4">
        <div className="relative rounded-3xl overflow-hidden shadow-2xl">
           {/* modern kitchen interior renovation */}
          <img 
            src="https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1920&q=80" 
            alt="Home Repair" 
            className="w-full h-[500px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-8 md:p-16">
            <div className="max-w-2xl">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
                Ready to transform your home?
              </h2>
              <p className="text-white/80 text-lg mb-8">
                Join thousands of satisfied homeowners who trust RepairHub for their maintenance needs.
              </p>
              <Link href="/api/login">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90">
                  Get Started Today
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary py-12 border-t mt-auto">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2025 RepairHub Enterprise. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
