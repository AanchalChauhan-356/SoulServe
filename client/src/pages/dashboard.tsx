import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Heart, Plus, Package, Truck, Users } from "lucide-react";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export default function Dashboard() {
  const { data: user } = useQuery({
    queryKey: ["/api/user/me"],
  });

  const { data: listings, isLoading: loadingListings } = useQuery({
    queryKey: ["/api/listings/my"],
  });

  const { data: requests, isLoading: loadingRequests } = useQuery({
    queryKey: ["/api/requests/my"],
  });

  const { data: deliveries, isLoading: loadingDeliveries } = useQuery({
    queryKey: ["/api/deliveries/my"],
  });

  const userRole = user?.role || "donor";

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center gap-2 border-b px-4 h-16">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <h1 className="text-lg font-semibold">Dashboard</h1>
          </header>
          
          <main className="flex-1 overflow-auto">
            <div className="container max-w-7xl py-6 px-4 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold">
                    Welcome back, {user?.fullName || "User"}
                  </h2>
                  <p className="text-muted-foreground mt-1">
                    {userRole === "donor" && "Manage your food donations and make a difference"}
                    {userRole === "recipient" && "Browse available food and make requests"}
                    {userRole === "volunteer" && "View and manage delivery assignments"}
                  </p>
                </div>
                {userRole === "donor" && (
                  <Link href="/create-listing" data-testid="button-create-listing">
                    <Button className="w-full sm:w-auto">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Listing
                    </Button>
                  </Link>
                )}
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {userRole === "donor" ? "My Listings" : userRole === "recipient" ? "My Requests" : "Deliveries"}
                    </CardTitle>
                    <Package className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" data-testid="text-stat-1">
                      {loadingListings || loadingRequests || loadingDeliveries ? "..." : 
                       userRole === "donor" ? (listings?.length || 0) : 
                       userRole === "recipient" ? (requests?.length || 0) : 
                       (deliveries?.length || 0)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {userRole === "donor" ? "Active food listings" : userRole === "recipient" ? "Total requests made" : "Total deliveries"}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Impact</CardTitle>
                    <Heart className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" data-testid="text-stat-2">0</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {userRole === "donor" ? "People helped" : userRole === "recipient" ? "Meals received" : "Deliveries completed"}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Community</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold" data-testid="text-stat-3">1,234</div>
                    <p className="text-xs text-muted-foreground mt-1">Active members</p>
                  </CardContent>
                </Card>
              </div>

              <Tabs defaultValue="overview" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
                  <TabsTrigger value="activity" data-testid="tab-activity">Activity</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                  {userRole === "donor" && (
                    <Card>
                      <CardHeader>
                        <CardTitle>My Food Listings</CardTitle>
                        <CardDescription>
                          Manage your active and past food donations
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {loadingListings ? (
                          <div className="text-center py-8 text-muted-foreground">
                            Loading your listings...
                          </div>
                        ) : listings && listings.length > 0 ? (
                          <div className="space-y-3">
                            {listings.map((listing: any) => (
                              <div
                                key={listing.id}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg border hover-elevate"
                                data-testid={`listing-${listing.id}`}
                              >
                                <div className="flex-1">
                                  <h4 className="font-medium">{listing.title}</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {listing.quantity} {listing.unit} • {listing.category}
                                  </p>
                                </div>
                                <Badge variant={listing.status === "available" ? "default" : "secondary"}>
                                  {listing.status}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8 space-y-3">
                            <Package className="h-12 w-12 text-muted-foreground mx-auto" />
                            <p className="text-muted-foreground">No listings yet</p>
                            <Link href="/create-listing" data-testid="button-create-first">
                              <Button>Create Your First Listing</Button>
                            </Link>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  {userRole === "recipient" && (
                    <Card>
                      <CardHeader>
                        <CardTitle>My Requests</CardTitle>
                        <CardDescription>
                          Track your food requests and their status
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {loadingRequests ? (
                          <div className="text-center py-8 text-muted-foreground">
                            Loading your requests...
                          </div>
                        ) : requests && requests.length > 0 ? (
                          <div className="space-y-3">
                            {requests.map((request: any) => (
                              <div
                                key={request.id}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg border hover-elevate"
                                data-testid={`request-${request.id}`}
                              >
                                <div className="flex-1">
                                  <h4 className="font-medium">Request #{request.id.slice(0, 8)}</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {new Date(request.createdAt).toLocaleDateString()}
                                  </p>
                                </div>
                                <Badge variant={request.status === "approved" ? "default" : "secondary"}>
                                  {request.status}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8 space-y-3">
                            <Users className="h-12 w-12 text-muted-foreground mx-auto" />
                            <p className="text-muted-foreground">No requests yet</p>
                            <Link href="/browse" data-testid="button-browse-food">
                              <Button>Browse Available Food</Button>
                            </Link>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  {userRole === "volunteer" && (
                    <Card>
                      <CardHeader>
                        <CardTitle>My Deliveries</CardTitle>
                        <CardDescription>
                          Manage your delivery assignments
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {loadingDeliveries ? (
                          <div className="text-center py-8 text-muted-foreground">
                            Loading your deliveries...
                          </div>
                        ) : deliveries && deliveries.length > 0 ? (
                          <div className="space-y-3">
                            {deliveries.map((delivery: any) => (
                              <div
                                key={delivery.id}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg border hover-elevate"
                                data-testid={`delivery-${delivery.id}`}
                              >
                                <div className="flex-1">
                                  <h4 className="font-medium">Delivery #{delivery.id.slice(0, 8)}</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {delivery.status}
                                  </p>
                                </div>
                                <Badge variant={delivery.status === "delivered" ? "default" : "secondary"}>
                                  {delivery.status}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8 space-y-3">
                            <Truck className="h-12 w-12 text-muted-foreground mx-auto" />
                            <p className="text-muted-foreground">No deliveries yet</p>
                            <Link href="/deliveries" data-testid="button-view-deliveries">
                              <Button>View Available Deliveries</Button>
                            </Link>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="activity" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Recent Activity</CardTitle>
                      <CardDescription>Your latest actions and updates</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-8 text-muted-foreground">
                        No recent activity
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
