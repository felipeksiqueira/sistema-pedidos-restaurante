import { useState } from "react";
import { Clock, CheckCircle, Truck, Package, Home, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/currency";
import { useLocation } from "wouter";
import type { OrderWithItems } from "@shared/schema";

const statusOptions = [
  { id: "recebido", name: "Recebido", icon: Clock, color: "bg-blue-500" },
  { id: "preparando", name: "Preparando", icon: Package, color: "bg-orange-500" },
  { id: "entregando", name: "Entregando", icon: Truck, color: "bg-purple-500" },
  { id: "entregue", name: "Entregue", icon: CheckCircle, color: "bg-green-500" },
];

export default function StaffDashboard() {
  const [filter, setFilter] = useState<string>("all");
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: orders = [], isLoading } = useQuery<OrderWithItems[]>({
    queryKey: ['/api/orders'],
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      const response = await apiRequest('PATCH', `/api/orders/${orderId}/status`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
    },
  });

  const filteredOrders = orders.filter((order: OrderWithItems) => {
    if (filter === "all") return true;
    return order.status === filter;
  });

  const getStatusConfig = (status: string) => {
    return statusOptions.find(s => s.id === status) || statusOptions[0];
  };

  const getNextStatus = (currentStatus: string) => {
    const currentIndex = statusOptions.findIndex(s => s.id === currentStatus);
    if (currentIndex < statusOptions.length - 1) {
      return statusOptions[currentIndex + 1].id;
    }
    return null;
  };

  const handleUpdateStatus = (orderId: string, status: string) => {
    updateStatusMutation.mutate({ orderId, status });
  };

  const handleFinishOrder = (orderId: string) => {
    // Marca como entregue e adiciona à comanda da mesa
    updateStatusMutation.mutate({ orderId, status: "entregue" });
  };

  const handleBackToStart = () => {
    setLocation("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brazilian-green mx-auto mb-4"></div>
          <p>Carregando pedidos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">🍳 Painel da Cozinha/Caixa</h1>
              <p className="text-gray-600">Gerencie os pedidos em tempo real</p>
            </div>
            <Button
              onClick={handleBackToStart}
              variant="outline"
              className="flex items-center gap-2"
              data-testid="button-back-home"
            >
              <Home className="h-4 w-4" />
              Voltar ao Início
            </Button>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex space-x-4 mb-6 overflow-x-auto">
          <Button
            onClick={() => setFilter("all")}
            variant={filter === "all" ? "default" : "outline"}
            className={filter === "all" ? "bg-brazilian-green hover:bg-green-700" : ""}
            data-testid="button-filter-all"
          >
            Todos ({orders.length})
          </Button>
          {statusOptions.map((status) => {
            const count = orders.filter((order: OrderWithItems) => order.status === status.id).length;
            const Icon = status.icon;
            return (
              <Button
                key={status.id}
                onClick={() => setFilter(status.id)}
                variant={filter === status.id ? "default" : "outline"}
                className={filter === status.id ? "bg-brazilian-green hover:bg-green-700" : ""}
                data-testid={`button-filter-${status.id}`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {status.name} ({count})
              </Button>
            );
          })}
        </div>

        {/* Orders Grid */}
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">
              {filter === "all" ? "Nenhum pedido encontrado" : `Nenhum pedido com status "${getStatusConfig(filter).name}"`}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredOrders.map((order: OrderWithItems) => {
              const statusConfig = getStatusConfig(order.status);
              const StatusIcon = statusConfig.icon;
              const nextStatus = getNextStatus(order.status);
              const nextStatusConfig = nextStatus ? getStatusConfig(nextStatus) : null;

              return (
                <Card key={order.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        Pedido #{order.orderNumber}
                      </CardTitle>
                      <Badge className={`${statusConfig.color} text-white`}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {statusConfig.name}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span data-testid={`text-table-${order.id}`}>Mesa #{order.table.number}</span>
                      <span data-testid={`text-time-${order.id}`}>
                        {new Date(order.createdAt).toLocaleTimeString('pt-BR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {/* Order Items */}
                    <div className="space-y-2 mb-4">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span>
                            {item.quantity}x {item.menuItem.name}
                          </span>
                          <span className="text-gray-600">
                            {formatCurrency(parseFloat(item.unitPrice) * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Total */}
                    <div className="flex justify-between font-semibold mb-4 pt-2 border-t">
                      <span>Total:</span>
                      <span className="text-brazilian-green" data-testid={`text-total-${order.id}`}>
                        {formatCurrency(parseFloat(order.total))}
                      </span>
                    </div>

                    {/* Payment Status */}
                    <div className="flex items-center justify-between mb-4 text-sm">
                      <span>Pagamento:</span>
                      <Badge variant={order.paymentStatus === "confirmado" ? "default" : "secondary"}>
                        {order.paymentStatus === "confirmado" ? "Confirmado" : "Pendente"}
                      </Badge>
                    </div>

                    {/* Observations */}
                    {order.observations && (
                      <div className="mb-4 p-3 bg-yellow-50 rounded-lg">
                        <p className="text-sm text-gray-700">
                          <strong>Observações:</strong> {order.observations}
                        </p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      {nextStatusConfig && (
                        <Button
                          onClick={() => handleUpdateStatus(order.id, nextStatus!)}
                          disabled={updateStatusMutation.isPending}
                          className="flex-1 bg-brazilian-green hover:bg-green-700"
                          data-testid={`button-update-${order.id}`}
                        >
                          {updateStatusMutation.isPending ? (
                            "Atualizando..."
                          ) : (
                            <>
                              Marcar como {nextStatusConfig.name}
                              <nextStatusConfig.icon className="h-4 w-4 ml-2" />
                            </>
                          )}
                        </Button>
                      )}
                      
                      {/* Botão de Finalizar Pedido */}
                      {order.status !== "entregue" && (
                        <Button
                          onClick={() => handleFinishOrder(order.id)}
                          disabled={updateStatusMutation.isPending}
                          variant="outline"
                          className="flex-1 border-green-600 text-green-600 hover:bg-green-50"
                          data-testid={`button-finish-${order.id}`}
                        >
                          <DollarSign className="h-4 w-4 mr-2" />
                          Finalizar & Comanda
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
