import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Truck, MapPin, Calendar, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Deliveries() {
  const { toast } = useToast();
  const { data: deliveries, isLoading } = useQuery({
    queryKey: ["/api/deliveries"],
    refetchInterval: 5000,
  });

  const updateDeliveryMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return await apiRequest("PATCH", `/api/deliveries/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/deliveries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/deliveries/my"] });
      toast({
        title: "Success",
        description: "Delivery status updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update delivery status",
        variant: "destructive",
      });
    },
  });

  const handleUpdateStatus = async (deliveryId: string, status: string) => {
    updateDeliveryMutation.mutate({ id: deliveryId, status });
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center gap-2 border-b px-4 h-16">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <h1 className="text-lg font-semibold">Deliveries</h1>
          </header>
          
          <main className="flex-1 overflow-auto">
            <div className="container max-w-7xl py-6 px-4 space-y-6">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold">Delivery Management</h2>
                <p className="text-muted-foreground mt-1">
                  Track and manage food deliveries in real-time (auto-updating every 5 seconds)
                </p>
              </div>

              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Card key={i} className="animate-pulse">
                      <CardContent className="p-6">
                        <div className="h-6 bg-muted rounded w-1/3 mb-4"></div>
                        <div className="h-4 bg-muted rounded w-2/3"></div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : deliveries && deliveries.length > 0 ? (
                <div className="space-y-4">
                  {deliveries.map((delivery: any) => (
                    <Card key={delivery.id} className="hover-elevate transition-all duration-300" data-testid={`delivery-${delivery.id}`}>
                      <CardHeader>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex-1">
                            <CardTitle className="flex items-center gap-2">
                              <Truck className="h-5 w-5" />
                              Delivery #{delivery.id.slice(0, 8)}
                            </CardTitle>
                            <CardDescription className="mt-1">
                              Request ID: {delivery.requestId.slice(0, 8)}
                            </CardDescription>
                          </div>
                          <Badge
                            variant={
                              delivery.status === "delivered"
                                ? "default"
                                : delivery.status === "in_transit"
                                ? "secondary"
                                : "outline"
                            }
                          >
                            {delivery.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4 text-sm">
                          <div className="space-y-2">
                            {delivery.pickupTime && (
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Calendar className="h-4 w-4" />
                                <span>Pickup: {new Date(delivery.pickupTime).toLocaleString()}</span>
                              </div>
                            )}
                            {delivery.deliveryTime && (
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <CheckCircle2 className="h-4 w-4" />
                                <span>Delivered: {new Date(delivery.deliveryTime).toLocaleString()}</span>
                              </div>
                            )}
                          </div>
                          {delivery.notes && (
                            <div className="md:col-span-2">
                              <p className="text-sm text-muted-foreground">
                                <strong>Notes:</strong> {delivery.notes}
                              </p>
                            </div>
                          )}
                        </div>

                        {delivery.status !== "delivered" && delivery.status !== "cancelled" && (
                          <div className="flex flex-wrap gap-2 pt-2">
                            {delivery.status === "pending" && (
                              <Button
                                size="sm"
                                onClick={() => handleUpdateStatus(delivery.id, "in_transit")}
                                disabled={updateDeliveryMutation.isPending}
                                data-testid={`button-start-${delivery.id}`}
                              >
                                Start Delivery
                              </Button>
                            )}
                            {delivery.status === "in_transit" && (
                              <Button
                                size="sm"
                                onClick={() => handleUpdateStatus(delivery.id, "delivered")}
                                disabled={updateDeliveryMutation.isPending}
                                data-testid={`button-complete-${delivery.id}`}
                              >
                                Mark as Delivered
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleUpdateStatus(delivery.id, "cancelled")}
                              disabled={updateDeliveryMutation.isPending}
                              data-testid={`button-cancel-${delivery.id}`}
                            >
                              Cancel
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-16">
                    <Truck className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Deliveries</h3>
                    <p className="text-muted-foreground">
                      There are currently no deliveries to manage
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
