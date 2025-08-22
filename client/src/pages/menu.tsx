import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, ShoppingCart, Plus, Utensils, Coffee, IceCream } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useCart, CartProvider } from "@/hooks/use-cart";
import { formatCurrency } from "@/lib/currency";
import CartModal from "@/components/cart-modal";
import MenuItem from "@/components/menu-item";
import type { MenuItem as MenuItemType } from "@shared/schema";

const categories = [
  { id: "pratos", name: "Pratos", icon: Utensils },
  { id: "bebidas", name: "Bebidas", icon: Coffee },
  { id: "sobremesas", name: "Sobremesas", icon: IceCream },
];

function MenuContent() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const [activeCategory, setActiveCategory] = useState("pratos");
  const [showCart, setShowCart] = useState(false);
  const { getTotalItems } = useCart();

  const tableNumber = params.tableNumber || "12";

  const { data: menuItems = [], isLoading } = useQuery<MenuItemType[]>({
    queryKey: ['/api/menu'],
  });

  const filteredItems = menuItems.filter((item: MenuItemType) => item.category === activeCategory);

  const handleBack = () => {
    setLocation(`/table/${tableNumber}`);
  };

  const handleCheckout = () => {
    setShowCart(false);
    setLocation(`/checkout/${tableNumber}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brazilian-green mx-auto mb-4"></div>
          <p>Carregando cardápio...</p>
        </div>
      </div>
    );
  }

  return (
    <>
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
            <div className="text-center">
              <h1 className="font-bold text-lg text-gray-800">Cardápio</h1>
              <p className="text-sm text-gray-600" data-testid="text-table-number">Mesa #{tableNumber}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCart(true)}
              className="relative text-brazilian-green hover:text-green-700"
              data-testid="button-cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {getTotalItems() > 0 && (
                <Badge className="absolute -top-2 -right-2 bg-warm-orange text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {getTotalItems()}
                </Badge>
              )}
            </Button>
          </div>
        </div>

        {/* Categories */}
        <div className="sticky top-16 bg-white border-b z-9">
          <div className="flex overflow-x-auto p-4 space-x-4" style={{ scrollbarWidth: 'none' }}>
            {categories.map((category) => {
              const Icon = category.icon;
              const isActive = activeCategory === category.id;
              return (
                <Button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  variant={isActive ? "default" : "outline"}
                  className={`whitespace-nowrap px-6 py-3 rounded-full font-medium transition-colors ${
                    isActive 
                      ? "bg-brazilian-green text-white hover:bg-green-700" 
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                  data-testid={`button-category-${category.id}`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {category.name}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Menu Items */}
        <div className="p-4 pb-20">
          <h2 className="text-xl font-bold text-gray-800 mb-4 capitalize">
            {categories.find(c => c.id === activeCategory)?.name}
          </h2>
          
          {filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Nenhum item encontrado nesta categoria</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map((item: MenuItemType) => (
                <MenuItem key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>

      <CartModal 
        isOpen={showCart} 
        onClose={() => setShowCart(false)}
        onCheckout={handleCheckout}
      />
    </>
  );
}

export default function Menu() {
  return (
    <CartProvider>
      <MenuContent />
    </CartProvider>
  );
}
