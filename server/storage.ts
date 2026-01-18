import { 
  users, pharmacies, customers, products, orders, orderItems, userRoles,
  type User, type InsertUser, type UpsertUser,
  type Pharmacy, type InsertPharmacy,
  type Customer, type InsertCustomer,
  type Product, type InsertProduct,
  type Order, type InsertOrder,
  type OrderItem, type InsertOrderItem,
  type UserRole, type InsertUserRole,
  type CreateOrderRequest
} from "@shared/schema";
import { db } from "./db";
import { eq, ilike, and, count, sum, lt, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Auth & User Roles
  getUser(id: string): Promise<User | undefined>;
  getUserRole(userId: string): Promise<UserRole | undefined>;
  createUserRole(role: InsertUserRole): Promise<UserRole>;
  
  // Pharmacy
  createPharmacy(pharmacy: InsertPharmacy): Promise<Pharmacy>;
  getPharmacy(id: number): Promise<Pharmacy | undefined>;
  getPharmacyByUserId(userId: string): Promise<Pharmacy | undefined>;
  
  // Customers
  getCustomers(pharmacyId: number, search?: string): Promise<Customer[]>;
  getCustomer(id: number): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: number, updates: Partial<InsertCustomer>): Promise<Customer>;
  
  // Products / Inventory
  getProducts(pharmacyId: number, search?: string, lowStock?: boolean): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, updates: Partial<InsertProduct>): Promise<Product>;
  
  // Orders
  getOrders(pharmacyId: number, status?: string): Promise<Order[]>;
  createOrder(order: InsertOrder, items: {productId: number, quantity: number}[]): Promise<Order>;
  updateOrderStatus(id: number, status: string): Promise<Order>;
  
  // Stats
  getDashboardStats(pharmacyId: number): Promise<{
    totalCustomers: number;
    activeOrders: number;
    lowStockItems: number;
    monthlyRevenue: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User & Roles
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  
  async getUserRole(userId: string): Promise<UserRole | undefined> {
    const [role] = await db.select().from(userRoles).where(eq(userRoles.userId, userId));
    return role;
  }

  async createUserRole(role: InsertUserRole): Promise<UserRole> {
    const [newRole] = await db.insert(userRoles).values(role).returning();
    return newRole;
  }

  // Pharmacy
  async createPharmacy(pharmacy: InsertPharmacy): Promise<Pharmacy> {
    const [newPharmacy] = await db.insert(pharmacies).values(pharmacy).returning();
    return newPharmacy;
  }

  async getPharmacy(id: number): Promise<Pharmacy | undefined> {
    const [pharmacy] = await db.select().from(pharmacies).where(eq(pharmacies.id, id));
    return pharmacy;
  }
  
  async getPharmacyByUserId(userId: string): Promise<Pharmacy | undefined> {
    // Join userRoles to find the pharmacy
    const [role] = await db.select().from(userRoles).where(eq(userRoles.userId, userId));
    if (!role) return undefined;
    
    return this.getPharmacy(role.pharmacyId);
  }

  // Customers
  async getCustomers(pharmacyId: number, search?: string): Promise<Customer[]> {
    let query = db.select().from(customers).where(eq(customers.pharmacyId, pharmacyId));
    
    if (search) {
      query = db.select().from(customers).where(
        and(
          eq(customers.pharmacyId, pharmacyId),
          sql`(${customers.firstName} || ' ' || ${customers.lastName}) ILIKE ${`%${search}%`}`
        )
      );
    }
    
    return await query;
  }

  async getCustomer(id: number): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer;
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }

  async updateCustomer(id: number, updates: Partial<InsertCustomer>): Promise<Customer> {
    const [updated] = await db.update(customers).set(updates).where(eq(customers.id, id)).returning();
    return updated;
  }

  // Products
  async getProducts(pharmacyId: number, search?: string, lowStock?: boolean): Promise<Product[]> {
    const conditions = [eq(products.pharmacyId, pharmacyId)];
    
    if (search) {
      conditions.push(ilike(products.name, `%${search}%`));
    }
    
    if (lowStock) {
      conditions.push(sql`${products.quantity} <= ${products.lowStockThreshold}`);
    }
    
    return await db.select().from(products).where(and(...conditions));
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: number, updates: Partial<InsertProduct>): Promise<Product> {
    const [updated] = await db.update(products).set(updates).where(eq(products.id, id)).returning();
    return updated;
  }

  // Orders
  async getOrders(pharmacyId: number, status?: string): Promise<Order[]> {
    const conditions = [eq(orders.pharmacyId, pharmacyId)];
    if (status) {
      conditions.push(eq(orders.status, status as any));
    }
    
    // We need to fetch customer info too, normally we'd do a join but for now let's just fetch orders
    // The shared schema route type says it returns order & { customer }.
    // Let's do a join.
    const results = await db
      .select({
        order: orders,
        customer: customers
      })
      .from(orders)
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .where(and(...conditions))
      .orderBy(desc(orders.createdAt));
      
    return results.map(r => ({ ...r.order, customer: r.customer }));
  }

  async createOrder(order: InsertOrder, items: {productId: number, quantity: number}[]): Promise<Order> {
    // Transaction to ensure order and items are created together
    return await db.transaction(async (tx) => {
      // 1. Create Order
      const [newOrder] = await tx.insert(orders).values(order).returning();
      
      // 2. Create Order Items & Update Inventory
      for (const item of items) {
        const [product] = await tx.select().from(products).where(eq(products.id, item.productId));
        
        await tx.insert(orderItems).values({
          orderId: newOrder.id,
          productId: item.productId,
          quantity: item.quantity,
          priceAtTime: product.price, // Use current price
        });
        
        // Decrease inventory
        await tx.update(products)
          .set({ quantity: sql`${products.quantity} - ${item.quantity}` })
          .where(eq(products.id, item.productId));
      }
      
      return newOrder;
    });
  }

  async updateOrderStatus(id: number, status: string): Promise<Order> {
    const [updated] = await db.update(orders)
      .set({ status: status as any })
      .where(eq(orders.id, id))
      .returning();
    return updated;
  }
  
  async getDashboardStats(pharmacyId: number): Promise<{
    totalCustomers: number;
    activeOrders: number;
    lowStockItems: number;
    monthlyRevenue: number;
  }> {
    const [customerCount] = await db
      .select({ count: count() })
      .from(customers)
      .where(eq(customers.pharmacyId, pharmacyId));

    const [activeOrderCount] = await db
      .select({ count: count() })
      .from(orders)
      .where(and(
        eq(orders.pharmacyId, pharmacyId),
        sql`${orders.status} IN ('pending', 'processing')`
      ));
      
    const [lowStockCount] = await db
      .select({ count: count() })
      .from(products)
      .where(and(
        eq(products.pharmacyId, pharmacyId),
        sql`${products.quantity} <= ${products.lowStockThreshold}`
      ));
      
    // Simplified monthly revenue (total of completed orders)
    const [revenue] = await db
      .select({ total: sum(orders.totalAmount) })
      .from(orders)
      .where(and(
        eq(orders.pharmacyId, pharmacyId),
        eq(orders.status, 'completed')
      ));

    return {
      totalCustomers: Number(customerCount?.count || 0),
      activeOrders: Number(activeOrderCount?.count || 0),
      lowStockItems: Number(lowStockCount?.count || 0),
      monthlyRevenue: Number(revenue?.total || 0),
    };
  }
}

export const storage = new DatabaseStorage();
