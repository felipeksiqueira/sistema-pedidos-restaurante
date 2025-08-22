import { X, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCart } from "@/hooks/use-cart";
import { formatCurrency } from "@/lib/currency";

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export default function CartModal({ isOpen, onClose, onCheckout }: CartModalProps) {
  const { items, updateQuantity, removeItem, getTotalPrice } = useCart();

  if (!isOpen) return null;

  const handleQuantityChange = (menuItemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(menuItemId);
    } else {
      updateQuantity(menuItemId, newQuantity);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end justify-center md:items-center">
      <div className="bg-white w-full max-w-md h-full max-h-[90vh] md:h-auto md:rounded-lg flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-bold text-gray-800">Seu Pedido</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            data-testid="button-close-cart"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">Seu carrinho está vazio</p>
              <p className="text-gray-400 text-sm">Adicione itens do cardápio</p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <Card key={item.menuItem.id} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-800">{item.menuItem.name}</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(item.menuItem.id)}
                      className="text-red-500 hover:text-red-700 h-8 w-8 p-0"
                      data-testid={`button-remove-${item.menuItem.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuantityChange(item.menuItem.id, item.quantity - 1)}
                        className="h-8 w-8 p-0"
                        data-testid={`button-decrease-${item.menuItem.id}`}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="font-semibold w-8 text-center" data-testid={`text-quantity-${item.menuItem.id}`}>
                        {item.quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuantityChange(item.menuItem.id, item.quantity + 1)}
                        className="h-8 w-8 p-0 border-brazilian-green text-brazilian-green hover:bg-brazilian-green hover:text-white"
                        data-testid={`button-increase-${item.menuItem.id}`}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <span className="font-bold text-brazilian-green" data-testid={`text-item-total-${item.menuItem.id}`}>
                      {formatCurrency(parseFloat(item.menuItem.price) * item.quantity)}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Cart Footer */}
        {items.length > 0 && (
          <div className="border-t p-4">
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-semibold text-gray-800">Total:</span>
              <span className="text-2xl font-bold text-brazilian-green" data-testid="text-cart-total">
                {formatCurrency(getTotalPrice())}
              </span>
            </div>
            <Button
              onClick={onCheckout}
              className="w-full bg-brazilian-green text-white hover:bg-green-700 font-bold py-4 px-6 rounded-2xl text-lg"
              size="lg"
              data-testid="button-checkout"
            >
              Ir para Pagamento
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
