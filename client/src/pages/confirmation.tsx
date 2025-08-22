import { useParams, useLocation } from "wouter";
import { CheckCircle, Clock, Utensils, Truck, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { formatCurrency } from "@/lib/currency";

const statusSteps = [
  {
    id: "recebido",
    name: "Pedido recebido",
    icon: CheckCircle,
    time: "Agora",
  },
  {
    id: "preparando",
    name: "Preparando",
    icon: Utensils,
    time: "~15 min",
  },
  {
    id: "entregando",
    name: "Entregando na mesa",
    icon: Truck,
    time: "~20 min",
  },
];

export default function Confirmation() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const orderNumber = params.orderNumber || "1247";

  const { data: orders = [] } = useQuery<any[]>({
    queryKey: ['/api/orders'],
  });

  const order = orders.find((o: any) => o.orderNumber.toString() === orderNumber);

  const getPaymentMethodDisplay = (method: string) => {
    const methods: Record<string, { name: string; icon: any }> = {
      pix: { name: "PIX - Pagamento confirmado", icon: QrCode },
      card: { name: "Cartão - Pagamento confirmado", icon: QrCode },
      wallet: { name: "Carteira Digital - Pagamento confirmado", icon: QrCode },
      cashier: { name: "Pagar no Caixa - Pendente", icon: QrCode },
    };
    
    return methods[method] || methods.pix;
  };

  const currentStepIndex = statusSteps.findIndex(step => step.id === order?.status) || 0;

  const handleNewOrder = () => {
    const tableNumber = order?.table?.number || "12";
    setLocation(`/menu/${tableNumber}`);
  };

  const handleBackToStart = () => {
    const tableNumber = order?.table?.number || "12";
    setLocation(`/table/${tableNumber}`);
  };

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-400 to-brazilian-green text-white p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p>Carregando pedido...</p>
        </div>
      </div>
    );
  }

  const paymentMethod = getPaymentMethodDisplay(order.paymentMethod);
  const PaymentIcon = paymentMethod.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 to-brazilian-green text-white p-6 flex flex-col justify-center">
      <div className="text-center max-w-md mx-auto">
        <div className="mb-8">
          <div className="bg-white/20 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center">
            <CheckCircle className="h-12 w-12 text-brazilian-gold" />
          </div>
          <h1 className="text-3xl font-bold mb-2">🎉 Pedido Confirmado!</h1>
          <p className="text-lg opacity-90" data-testid="text-order-info">
            Pedido #{orderNumber} - Mesa #{order.table.number}
          </p>
          <div className="bg-green-500/20 rounded-xl p-4 mt-4">
            <p className="text-lg font-semibold">✅ Seu pedido chegou ao caixa!</p>
            <p className="text-sm opacity-90">A cozinha já está preparando</p>
          </div>
          
          {/* Alerta sobre cancelamento */}
          <div className="bg-red-600/80 rounded-xl p-6 mt-4 border-2 border-red-400">
            <p className="text-lg font-bold text-white">⚠️ Importante sobre cancelamentos:</p>
            <p className="text-base font-bold text-white mt-2">
              {order.status === "recebido" 
                ? "Você ainda pode cancelar este pedido apenas enquanto não estiver em preparação."
                : "Este pedido não pode mais ser cancelado pois já está sendo preparado."}
            </p>
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur rounded-2xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Status do Pedido</h2>
          <div className="space-y-4">
            {statusSteps.map((step, index) => {
              const Icon = step.icon;
              const isCompleted = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;
              
              return (
                <div key={step.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        isCompleted 
                          ? "bg-brazilian-gold text-brazilian-green" 
                          : "border-2 border-white text-white opacity-60"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle className="h-3 w-3" />
                      ) : (
                        <Icon className="h-3 w-3" />
                      )}
                    </div>
                    <span className={isCompleted ? "" : "opacity-60"}>
                      {step.name}
                    </span>
                  </div>
                  <span 
                    className={`text-sm ${
                      isCurrent ? "text-brazilian-gold" : isCompleted ? "text-white" : "opacity-60"
                    }`}
                  >
                    {step.time}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur rounded-2xl p-6 mb-8">
          <h3 className="font-semibold mb-2">Forma de Pagamento</h3>
          <div className="flex items-center space-x-2">
            <PaymentIcon className="h-5 w-5 text-brazilian-gold" />
            <span>{paymentMethod.name}</span>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur rounded-2xl p-6 mb-8">
          <h3 className="font-semibold mb-2">Resumo do Pedido</h3>
          <div className="space-y-2 text-sm">
            {order.items.map((item: any) => (
              <div key={item.id} className="flex justify-between">
                <span>{item.quantity}x {item.menuItem.name}</span>
                <span>{formatCurrency(parseFloat(item.unitPrice) * item.quantity)}</span>
              </div>
            ))}
            <div className="border-t border-white/20 pt-2 mt-2">
              <div className="flex justify-between font-semibold">
                <span>Total:</span>
                <span className="text-brazilian-gold" data-testid="text-order-total">
                  {formatCurrency(parseFloat(order.total))}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <p className="text-center text-lg mb-8">
          Relaxe e aproveite o show!<br />
          <span className="text-brazilian-gold font-semibold">Entregaremos tudo na sua mesa.</span>
        </p>
        
        <div className="space-y-3">
          <Button
            onClick={handleNewOrder}
            variant="outline"
            className="w-full bg-white/20 backdrop-blur text-white border-2 border-white hover:bg-white/30 py-3 px-6 rounded-2xl font-semibold transition-colors"
            data-testid="button-new-order"
          >
            Fazer Novo Pedido
          </Button>
          
          <Button
            onClick={handleBackToStart}
            className="w-full bg-brazilian-gold text-brazilian-green hover:bg-yellow-400 py-3 px-6 rounded-2xl font-semibold transition-colors"
            data-testid="button-back-start"
          >
            Voltar ao Início
          </Button>
        </div>
      </div>
    </div>
  );
}
