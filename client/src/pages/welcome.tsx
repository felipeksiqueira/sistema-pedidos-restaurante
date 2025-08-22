import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { QrCode, Utensils, CheckCircle, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

export default function Welcome() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const [tableNumber, setTableNumber] = useState<string>("");

  useEffect(() => {
    if (params.tableNumber) {
      setTableNumber(params.tableNumber);
    } else {
      // Extract table number from URL or QR scan
      const urlParams = new URLSearchParams(window.location.search);
      const tableFromQuery = urlParams.get('table');
      if (tableFromQuery) {
        setTableNumber(tableFromQuery);
      } else {
        setTableNumber("12"); // Default for demo
      }
    }
  }, [params.tableNumber]);

  const { data: table, isLoading } = useQuery({
    queryKey: ['/api/tables/number', tableNumber],
    enabled: !!tableNumber,
  });

  const handleStartOrder = () => {
    if (tableNumber) {
      setLocation(`/menu/${tableNumber}`);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-brazilian-green to-green-600 text-white p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-500 to-red-700 text-white p-6 flex flex-col justify-center items-center">
      <div className="text-center max-w-md">
        <div className="mb-8">
          <div className="bg-white rounded-2xl p-6 mb-6 shadow-lg">
            <div className="bg-orange-200/30 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
              <QrCode className="h-12 w-12 text-red-600" />
            </div>
            <p className="text-red-600 font-semibold text-center">QR Code Escaneado!</p>
          </div>
          <h1 className="text-3xl font-bold mb-2">Bem-vindo ao PediFácil!</h1>
          <p className="text-lg opacity-90" data-testid="text-table-info">
            Mesa #{tableNumber} - Show de Stand-Up Comedy
          </p>
        </div>
        
        <div className="bg-white/10 backdrop-blur rounded-2xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Como funciona:</h2>
          <div className="space-y-3 text-left">
            <div className="flex items-center space-x-3">
              <span className="bg-orange-300 text-red-700 w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold">
                1
              </span>
              <span>Escolha seus pratos e bebidas</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="bg-orange-300 text-red-700 w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold">
                2
              </span>
              <span>Confirme seu pedido</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="bg-orange-300 text-red-700 w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold">
                3
              </span>
              <span>Relaxe! Entregamos na sua mesa</span>
            </div>
          </div>
        </div>
        
        <Button 
          onClick={handleStartOrder}
          className="w-full bg-orange-300 text-red-700 hover:bg-orange-400 font-bold py-4 px-8 rounded-2xl text-lg shadow-lg transition-colors mb-4"
          size="lg"
          data-testid="button-view-menu"
        >
          Ver Cardápio
        </Button>
        
        {/* Link para Staff - só para teste */}
        <Button 
          onClick={() => setLocation("/staff")}
          variant="outline"
          className="w-full border-2 border-white text-white hover:bg-white hover:text-red-700 font-semibold py-3 px-6 rounded-2xl transition-colors"
          size="lg"
        >
          🍳 Painel da Cozinha (Staff)
        </Button>
      </div>
    </div>
  );
}
