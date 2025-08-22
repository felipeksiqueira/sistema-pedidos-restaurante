import { type Table, type InsertTable, type MenuItem, type InsertMenuItem, type Order, type InsertOrder, type OrderItem, type InsertOrderItem, type OrderWithItems } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Tables
  getTables(): Promise<Table[]>;
  getTable(id: string): Promise<Table | undefined>;
  getTableByNumber(number: number): Promise<Table | undefined>;
  createTable(table: InsertTable): Promise<Table>;

  // Menu Items
  getMenuItems(): Promise<MenuItem[]>;
  getMenuItemsByCategory(category: string): Promise<MenuItem[]>;
  getMenuItem(id: string): Promise<MenuItem | undefined>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;

  // Orders
  getOrders(): Promise<OrderWithItems[]>;
  getOrder(id: string): Promise<OrderWithItems | undefined>;
  getOrdersByTable(tableId: string): Promise<OrderWithItems[]>;
  createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<OrderWithItems>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  updatePaymentStatus(id: string, status: string): Promise<Order | undefined>;
}

export class MemStorage implements IStorage {
  private tables: Map<string, Table>;
  private menuItems: Map<string, MenuItem>;
  private orders: Map<string, Order>;
  private orderItems: Map<string, OrderItem>;
  private orderNumberCounter: number;

  constructor() {
    this.tables = new Map();
    this.menuItems = new Map();
    this.orders = new Map();
    this.orderItems = new Map();
    this.orderNumberCounter = 1000;
    this.initializeData();
  }

  private initializeData() {
    // Create sample tables
    for (let i = 1; i <= 20; i++) {
      const table: Table = {
        id: randomUUID(),
        number: i,
        qrCode: `table-${i}-${Date.now()}`,
        isActive: true,
      };
      this.tables.set(table.id, table);
    }

    // Create sample menu items
    const menuData = [
      // Pratos
      { name: "Hambúrguer Artesanal", description: "Pão brioche, carne 180g, queijo, alface, tomate", price: "28.90", category: "pratos", imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=150" },
      { name: "Frango Grelhado", description: "Peito de frango, temperos especiais, arroz e salada", price: "24.90", category: "pratos", imageUrl: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=150" },
      { name: "Coxinha (6 unidades)", description: "Coxinha tradicional de frango com catupiry", price: "18.90", category: "pratos", imageUrl: "https://images.unsplash.com/photo-1615477226675-b91db8e4b7d4?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=150" },
      { name: "Pastel de Queijo", description: "Pastel frito com queijo derretido", price: "12.90", category: "pratos", imageUrl: "https://images.unsplash.com/photo-1619197579937-bf7c3c9e75d0?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=150" },
      { name: "Sanduíche Natural", description: "Pão integral, peito de peru, queijo branco, alface", price: "16.90", category: "pratos", imageUrl: "https://images.unsplash.com/photo-1550507992-eb63ffee0847?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=150" },
      { name: "Pão de Açúcar", description: "Sanduíche com linguiça, vinagrete e queijo", price: "22.90", category: "pratos", imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=150" },
      
      // Bebidas
      { name: "Cerveja Gelada", description: "Lager nacional, 350ml, bem gelada", price: "8.90", category: "bebidas", imageUrl: "https://images.unsplash.com/photo-1608270586620-248524c67de9?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=150" },
      { name: "Caipirinha", description: "Cachaça, limão, açúcar e gelo", price: "15.90", category: "bebidas", imageUrl: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=150" },
      { name: "Suco de Laranja Natural", description: "Suco natural de laranja, 400ml", price: "12.90", category: "bebidas", imageUrl: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=150" },
      { name: "Refrigerante", description: "Coca-Cola, Guaraná, Sprite - 350ml", price: "6.90", category: "bebidas", imageUrl: "https://images.unsplash.com/photo-1581098365987-6fdc18ce9e3b?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=150" },
      
      // Sobremesas
      { name: "Brigadeiro Gourmet", description: "4 brigadeiros gourmet variados", price: "14.90", category: "sobremesas", imageUrl: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=150" },
      { name: "Açaí na Tigela", description: "Açaí com granola, banana e mel", price: "16.90", category: "sobremesas", imageUrl: "https://images.unsplash.com/photo-1590736969955-71cc94901144?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=150" },
    ];

    menuData.forEach(item => {
      const menuItem: MenuItem = {
        id: randomUUID(),
        name: item.name,
        description: item.description,
        price: item.price,
        category: item.category,
        imageUrl: item.imageUrl,
        isAvailable: true,
      };
      this.menuItems.set(menuItem.id, menuItem);
    });
  }

  async getTables(): Promise<Table[]> {
    return Array.from(this.tables.values());
  }

  async getTable(id: string): Promise<Table | undefined> {
    return this.tables.get(id);
  }

  async getTableByNumber(number: number): Promise<Table | undefined> {
    return Array.from(this.tables.values()).find(table => table.number === number);
  }

  async createTable(insertTable: InsertTable): Promise<Table> {
    const id = randomUUID();
    const table: Table = { 
      ...insertTable, 
      id,
      isActive: insertTable.isActive ?? true
    };
    this.tables.set(id, table);
    return table;
  }

  async getMenuItems(): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values()).filter(item => item.isAvailable);
  }

  async getMenuItemsByCategory(category: string): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values()).filter(item => 
      item.category === category && item.isAvailable
    );
  }

  async getMenuItem(id: string): Promise<MenuItem | undefined> {
    return this.menuItems.get(id);
  }

  async createMenuItem(insertMenuItem: InsertMenuItem): Promise<MenuItem> {
    const id = randomUUID();
    const menuItem: MenuItem = { 
      ...insertMenuItem, 
      id,
      imageUrl: insertMenuItem.imageUrl ?? null,
      isAvailable: insertMenuItem.isAvailable ?? true
    };
    this.menuItems.set(id, menuItem);
    return menuItem;
  }

  async getOrders(): Promise<OrderWithItems[]> {
    const orders = Array.from(this.orders.values());
    return Promise.all(orders.map(order => this.enrichOrder(order)));
  }

  async getOrder(id: string): Promise<OrderWithItems | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;
    return this.enrichOrder(order);
  }

  async getOrdersByTable(tableId: string): Promise<OrderWithItems[]> {
    const orders = Array.from(this.orders.values()).filter(order => order.tableId === tableId);
    return Promise.all(orders.map(order => this.enrichOrder(order)));
  }

  async createOrder(insertOrder: InsertOrder, items: InsertOrderItem[]): Promise<OrderWithItems> {
    const orderId = randomUUID();
    const orderNumber = this.orderNumberCounter++;
    
    const order: Order = {
      ...insertOrder,
      id: orderId,
      orderNumber,
      createdAt: new Date(),
      status: insertOrder.status ?? "recebido",
      paymentStatus: insertOrder.paymentStatus ?? "pendente",
      observations: insertOrder.observations ?? null,
    };
    
    this.orders.set(orderId, order);

    // Create order items
    items.forEach(item => {
      const orderItem: OrderItem = {
        ...item,
        id: randomUUID(),
        orderId,
      };
      this.orderItems.set(orderItem.id, orderItem);
    });

    return this.enrichOrder(order);
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;

    const updatedOrder = { ...order, status };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  async updatePaymentStatus(id: string, status: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;

    const updatedOrder = { ...order, paymentStatus: status };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  private async enrichOrder(order: Order): Promise<OrderWithItems> {
    const orderItemsArray = Array.from(this.orderItems.values())
      .filter(item => item.orderId === order.id);
    
    const items = orderItemsArray.map(orderItem => {
      const menuItem = this.menuItems.get(orderItem.menuItemId);
      return {
        ...orderItem,
        menuItem: menuItem!,
      };
    });

    const table = this.tables.get(order.tableId);

    return {
      ...order,
      items,
      table: table!,
    };
  }
}

export const storage = new MemStorage();
