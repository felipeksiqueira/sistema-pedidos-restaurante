import { useState } from "react";
import { Plus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/hooks/use-cart";
import { formatCurrency } from "@/lib/currency";
import type { MenuItem as MenuItemType } from "@shared/schema";

interface MenuItemProps {
  item: MenuItemType;
}

export default function MenuItem({ item }: MenuItemProps) {
  const [isAdding, setIsAdding] = useState(false);
  const { addItem } = useCart();

  const handleAddToCart = async () => {
    setIsAdding(true);
    addItem(item);
    
    // Show feedback animation
    setTimeout(() => {
      setIsAdding(false);
    }, 500);
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-0">
        <div className="flex">
          {item.imageUrl && (
            <img 
              src={item.imageUrl} 
              alt={item.name} 
              className="w-20 h-20 object-cover flex-shrink-0"
              loading="lazy"
            />
          )}
          <div className="flex-1 p-4">
            <h3 className="font-semibold text-gray-800 mb-1" data-testid={`text-item-name-${item.id}`}>
              {item.name}
            </h3>
            <p className="text-gray-600 text-sm mb-2" data-testid={`text-item-description-${item.id}`}>
              {item.description}
            </p>
            <p className="text-brazilian-green font-bold text-lg" data-testid={`text-item-price-${item.id}`}>
              {formatCurrency(parseFloat(item.price))}
            </p>
          </div>
          <div className="flex items-center pr-4">
            <Button
              onClick={handleAddToCart}
              disabled={!item.isAvailable}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                isAdding 
                  ? "bg-green-600 hover:bg-green-600" 
                  : "bg-brazilian-green hover:bg-green-700"
              }`}
              size="sm"
              data-testid={`button-add-${item.id}`}
            >
              {isAdding ? (
                <Check className="h-4 w-4 text-white" />
              ) : (
                <Plus className="h-4 w-4 text-white" />
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
