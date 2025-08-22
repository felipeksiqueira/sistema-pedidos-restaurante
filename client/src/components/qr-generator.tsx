import { QrCode } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface QRGeneratorProps {
  tableNumber: number;
  size?: number;
}

export default function QRGenerator({ tableNumber, size = 200 }: QRGeneratorProps) {
  // In a real implementation, you would generate an actual QR code
  // For this demo, we'll show a placeholder with the table URL
  const tableUrl = `${window.location.origin}/table/${tableNumber}`;

  return (
    <Card className="w-fit">
      <CardHeader className="text-center">
        <CardTitle>Mesa {tableNumber}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-4">
        <div 
          className="border-2 border-gray-300 rounded-lg flex items-center justify-center bg-gray-50"
          style={{ width: size, height: size }}
        >
          <div className="text-center p-4">
            <QrCode className="h-16 w-16 mx-auto mb-2 text-brazilian-green" />
            <p className="text-sm text-gray-600 break-all">
              {tableUrl}
            </p>
          </div>
        </div>
        <p className="text-sm text-gray-600 text-center">
          Escaneie para fazer seu pedido
        </p>
      </CardContent>
    </Card>
  );
}
