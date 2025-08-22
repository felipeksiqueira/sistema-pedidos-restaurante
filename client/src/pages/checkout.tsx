import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, QrCode, CreditCard, Wallet, ScanBarcode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart, CartProvider } from "@/hooks/use-cart";
import { formatCurrency } from "@/lib/currency";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const paymentOptions = [
  {
    id: "pix",
    name: "PIX",
    description: "Pagamento instantâneo",
    icon: QrCode,
    badge: "Grátis",
    badgeColor: "text-green-600",
  },
  {
    id: "card",
    name: "Cartão de Crédito/Débito",
    description: "Visa, Mastercard, Elo",
    icon: CreditCard,
  },
  {
    id: "wallet",
    name: "Carteira Digital",
    description: "PayPal, PicPay, Mercado Pago",
    icon: Wallet,
  },
  {
    id: "cashier",
    name: "Pagar no Caixa",
    description: "Dinheiro ou cartão no local",
    icon: ScanBarcode,
  },
];

function CheckoutContent() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const [paymentMethod, setPaymentMethod] = useState("pix");
  const [observations, setObservations] = useState("");
  const { items, getTotalPrice, clearCart } = useCart();
  const { toast } = useToast();

  const tableNumber = params.tableNumber || "12";

  const { data: table } = useQuery<any>({
    queryKey: ['/api/tables/number', tableNumber],
  });

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const response = await apiRequest('POST', '/api/orders', orderData);
      return response.json();
    },
    onSuccess: (order) => {
      clearCart();
      setLocation(`/confirmation/${order.orderNumber}`);
      toast({
        title: "Pedido confirmado!",
        description: `Seu pedido #${order.orderNumber} foi enviado para a cozinha.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao confirmar pedido",
        description: "Tente novamente em alguns instantes.",
        variant: "destructive",
      });
    },
  });

  const handleBack = () => {
    setLocation(`/menu/${tableNumber}`);
  };

  const handleConfirmOrder = () => {
    if (!table || items.length === 0) return;

    const orderData = {
      tableId: table.id,
      paymentMethod,
      observations: observations.trim() || undefined,
      items: items.map(item => ({
        menuItemId: item.menuItem.id,
        quantity: item.quantity,
      })),
    };

    createOrderMutation.mutate(orderData);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="text-center pt-6">
            <p className="text-gray-600 mb-4">Seu carrinho está vazio</p>
            <Button onClick={() => setLocation(`/menu/${tableNumber}`)}>
              Voltar ao Cardápio
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 bg-white shadow-md z-10">
        <div className="flex items-center justify-between p-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="text-brazilian-green hover:text-green-700"
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-bold text-lg text-gray-800">Finalizar Pedido</h1>
          <div></div>
        </div>
      </div>

      <div className="p-4">
        {/* Order Summary */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Resumo do Pedido</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 mb-4">
              {items.map((item) => (
                <div key={item.menuItem.id} className="flex justify-between items-center">
                  <div>
                    <div className="font-medium text-gray-800">{item.menuItem.name}</div>
                    <div className="text-sm text-gray-600">
                      {item.quantity}x {formatCurrency(parseFloat(item.menuItem.price))}
                    </div>
                  </div>
                  <div className="font-semibold text-brazilian-green">
                    {formatCurrency(parseFloat(item.menuItem.price) * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t pt-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-800">Total:</span>
                <span className="text-2xl font-bold text-brazilian-green" data-testid="text-total">
                  {formatCurrency(getTotalPrice())}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Options */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Forma de Pagamento</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
              <div className="space-y-3">
                {paymentOptions.map((option) => {
                  const Icon = option.icon;
                  return (
                    <div key={option.id} className="flex items-center space-x-2">
                      <RadioGroupItem value={option.id} id={option.id} />
                      <Label
                        htmlFor={option.id}
                        className="flex items-center p-4 border rounded-xl cursor-pointer hover:bg-gray-50 flex-1"
                        data-testid={`radio-payment-${option.id}`}
                      >
                        <Icon className="text-brazilian-green mr-3 h-5 w-5" />
                        <div className="flex-1">
                          <div className="font-semibold">{option.name}</div>
                          <div className="text-sm text-gray-600">{option.description}</div>
                        </div>
                        {option.badge && (
                          <div className={`font-bold ${option.badgeColor}`}>
                            {option.badge}
                          </div>
                        )}
                      </Label>
                    </div>
                  );
                })}
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Special Instructions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Observações (opcional)</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Ex: Sem cebola, ponto da carne, etc."
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              className="resize-none"
              rows={3}
              data-testid="textarea-observations"
            />
          </CardContent>
        </Card>

        {/* Confirm Button */}
        <Button
          onClick={handleConfirmOrder}
          disabled={createOrderMutation.isPending}
          className="w-full bg-brazilian-green text-white hover:bg-green-700 font-bold py-4 px-6 rounded-2xl text-lg mb-6"
          size="lg"
          data-testid="button-confirm-order"
        >
          {createOrderMutation.isPending ? "Enviando pedido ao caixa..." : "Enviar Pedido ao Caixa"}
        </Button>
        
        <div className="text-center text-sm text-gray-600 mb-6">
          <p>✅ Após confirmar, você verá o status do seu pedido</p>
          <p>📱 O pedido será enviado diretamente para a cozinha</p>
        </div>
      </div>
    </div>
  );
}

export default function Checkout() {
  return (
    <CartProvider>
      <CheckoutContent />
    </CartProvider>
  );
}
