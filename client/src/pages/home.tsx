import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Users, Truck, Leaf } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <Link href="/" data-testid="link-home">
            <div className="flex items-center gap-2">
              <Heart className="h-6 w-6 text-primary" />
              <span className="text-xl font-semibold">SoulServe</span>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/browse" data-testid="link-browse">
              <span className="text-sm font-medium hover-elevate px-3 py-2 rounded-md transition-colors">
                Browse Food
              </span>
            </Link>
            <Link href="/login" data-testid="link-login">
              <Button variant="outline" size="sm">Login</Button>
            </Link>
            <Link href="/signup" data-testid="link-signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </nav>
          <div className="md:hidden flex items-center gap-2">
            <Link href="/login" data-testid="link-login-mobile">
              <Button variant="outline" size="sm">Login</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
        <div className="container relative px-4">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
              Connecting Hearts,{" "}
              <span className="text-primary">Sharing Meals</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Join our community to donate surplus food, request meals, or volunteer for deliveries. 
              Together, we can reduce food waste and fight hunger.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Link href="/signup" data-testid="button-get-started">
                <Button size="lg" className="w-full sm:w-auto">
                  Get Started Today
                </Button>
              </Link>
              <Link href="/browse" data-testid="button-browse">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Browse Available Food
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-card/30">
        <div className="container px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Simple steps to make a difference in your community
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            <Card className="hover-elevate transition-all duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Heart className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Donate Food</CardTitle>
                <CardDescription>
                  Have surplus food? List it on SoulServe and connect with those who need it most.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="hover-elevate transition-all duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Request Meals</CardTitle>
                <CardDescription>
                  Browse available food listings and request what you need. It's free and easy.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="hover-elevate transition-all duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Truck className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Volunteer Delivery</CardTitle>
                <CardDescription>
                  Help deliver food from donors to recipients and make a direct impact in your community.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container px-4">
          <div className="max-w-3xl mx-auto bg-primary/5 rounded-lg p-8 md:p-12 text-center border">
            <Leaf className="h-12 w-12 text-primary mx-auto mb-6" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Together We Can End Food Waste
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Every meal shared is a step toward a more sustainable and compassionate world.
              Join thousands of donors, recipients, and volunteers making a difference.
            </p>
            <Link href="/signup" data-testid="button-join">
              <Button size="lg">Join the Movement</Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t py-8 bg-card/30">
        <div className="container px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-primary" />
              <span className="font-semibold">SoulServe</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2025 SoulServe. Connecting hearts, sharing meals.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
