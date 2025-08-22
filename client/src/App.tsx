import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/hooks/use-cart";
import NotFound from "@/pages/not-found";
import Welcome from "@/pages/welcome";
import Menu from "@/pages/menu";
import Checkout from "@/pages/checkout";
import Confirmation from "@/pages/confirmation";
import StaffDashboard from "@/pages/staff-dashboard";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Welcome} />
      <Route path="/table/:tableNumber" component={Welcome} />
      <Route path="/menu/:tableNumber" component={Menu} />
      <Route path="/checkout/:tableNumber" component={Checkout} />
      <Route path="/confirmation/:orderNumber" component={Confirmation} />
      <Route path="/staff" component={StaffDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </CartProvider>
    </QueryClientProvider>
  );
}

export default App;
