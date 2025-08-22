import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOrderSchema, insertOrderItemSchema } from "@shared/schema";
import { z } from "zod";

const createOrderRequestSchema = z.object({
  tableId: z.string(),
  paymentMethod: z.string(),
  observations: z.string().optional(),
  items: z.array(z.object({
    menuItemId: z.string(),
    quantity: z.number().min(1),
  })),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all tables
  app.get("/api/tables", async (req, res) => {
    try {
      const tables = await storage.getTables();
      res.json(tables);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar mesas" });
    }
  });

  // Get table by number
  app.get("/api/tables/number/:number", async (req, res) => {
    try {
      const number = parseInt(req.params.number);
      const table = await storage.getTableByNumber(number);
      if (!table) {
        return res.status(404).json({ message: "Mesa não encontrada" });
      }
      res.json(table);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar mesa" });
    }
  });

  // Get all menu items
  app.get("/api/menu", async (req, res) => {
    try {
      const items = await storage.getMenuItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar cardápio" });
    }
  });

  // Get menu items by category
  app.get("/api/menu/category/:category", async (req, res) => {
    try {
      const category = req.params.category;
      const items = await storage.getMenuItemsByCategory(category);
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar itens da categoria" });
    }
  });

  // Create order
  app.post("/api/orders", async (req, res) => {
    try {
      const validatedData = createOrderRequestSchema.parse(req.body);
      
      // Calculate total
      let total = 0;
      const orderItems = [];
      
      for (const item of validatedData.items) {
        const menuItem = await storage.getMenuItem(item.menuItemId);
        if (!menuItem) {
          return res.status(400).json({ message: `Item não encontrado: ${item.menuItemId}` });
        }
        
        const unitPrice = parseFloat(menuItem.price);
        total += unitPrice * item.quantity;
        
        orderItems.push({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          unitPrice: menuItem.price,
          orderId: "", // Will be set by storage
        });
      }

      const orderData = {
        tableId: validatedData.tableId,
        paymentMethod: validatedData.paymentMethod,
        observations: validatedData.observations,
        total: total.toFixed(2),
        status: "recebido",
        paymentStatus: validatedData.paymentMethod === "cashier" ? "pendente" : "confirmado",
      };

      const order = await storage.createOrder(orderData, orderItems);
      res.json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Dados inválidos", errors: error.errors });
      }
      res.status(500).json({ message: "Erro ao criar pedido" });
    }
  });

  // Get all orders (for staff dashboard)
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await storage.getOrders();
      // Sort by creation date, newest first
      orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar pedidos" });
    }
  });

  // Get order by ID
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Pedido não encontrado" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar pedido" });
    }
  });

  // Update order status
  app.patch("/api/orders/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ message: "Status é obrigatório" });
      }
      
      const order = await storage.updateOrderStatus(req.params.id, status);
      if (!order) {
        return res.status(404).json({ message: "Pedido não encontrado" });
      }
      
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Erro ao atualizar status do pedido" });
    }
  });

  // Update payment status
  app.patch("/api/orders/:id/payment", async (req, res) => {
    try {
      const { paymentStatus } = req.body;
      if (!paymentStatus) {
        return res.status(400).json({ message: "Status de pagamento é obrigatório" });
      }
      
      const order = await storage.updatePaymentStatus(req.params.id, paymentStatus);
      if (!order) {
        return res.status(404).json({ message: "Pedido não encontrado" });
      }
      
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Erro ao atualizar status de pagamento" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
