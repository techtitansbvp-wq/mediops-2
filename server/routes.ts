import type { Express, Request, Response } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertPharmacySchema, insertCustomerSchema, insertProductSchema, createOrderWithItemsSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Replit Auth first
  await setupAuth(app);
  registerAuthRoutes(app);

  // === Protected API Routes ===
  // Helper to ensure user has a pharmacy
  const requirePharmacy = async (req: any, res: Response, next: any) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    
    const pharmacy = await storage.getPharmacyByUserId(req.user.claims.sub);
    if (!pharmacy) {
      return res.status(403).json({ message: "No pharmacy associated with this user" });
    }
    req.pharmacy = pharmacy;
    next();
  };

  // 1. Pharmacy Onboarding
  app.post(api.pharmacies.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const existingPharmacy = await storage.getPharmacyByUserId(req.user.claims.sub);
      if (existingPharmacy) {
         return res.status(400).json({ message: "User already has a pharmacy" });
      }

      const input = insertPharmacySchema.parse(req.body);
      const pharmacy = await storage.createPharmacy(input);
      
      // Assign user as owner
      await storage.createUserRole({
        userId: req.user.claims.sub,
        pharmacyId: pharmacy.id,
        role: "owner"
      });
      
      res.status(201).json(pharmacy);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get(api.pharmacies.myPharmacy.path, isAuthenticated, async (req: any, res) => {
    const pharmacy = await storage.getPharmacyByUserId(req.user.claims.sub);
    if (!pharmacy) {
      return res.status(404).json({ message: "No pharmacy found" });
    }
    res.json(pharmacy);
  });

  // 2. Customers
  app.get(api.customers.list.path, isAuthenticated, requirePharmacy, async (req: any, res) => {
    const search = req.query.search as string;
    const customers = await storage.getCustomers(req.pharmacy.id, search);
    res.json(customers);
  });

  app.get(api.customers.get.path, isAuthenticated, requirePharmacy, async (req: any, res) => {
    const customer = await storage.getCustomer(Number(req.params.id));
    if (!customer || customer.pharmacyId !== req.pharmacy.id) {
      return res.status(404).json({ message: "Customer not found" });
    }
    res.json(customer);
  });

  app.post(api.customers.create.path, isAuthenticated, requirePharmacy, async (req: any, res) => {
    try {
      const input = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer({
        ...input,
        pharmacyId: req.pharmacy.id
      });
      res.status(201).json(customer);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put(api.customers.update.path, isAuthenticated, requirePharmacy, async (req: any, res) => {
    // Check ownership
    const existing = await storage.getCustomer(Number(req.params.id));
    if (!existing || existing.pharmacyId !== req.pharmacy.id) {
      return res.status(404).json({ message: "Customer not found" });
    }

    try {
      const input = insertCustomerSchema.partial().parse(req.body);
      const updated = await storage.updateCustomer(Number(req.params.id), input);
      res.json(updated);
    } catch (err) {
       res.status(400).json({ message: "Invalid input" });
    }
  });

  // 3. Products
  app.get(api.products.list.path, isAuthenticated, requirePharmacy, async (req: any, res) => {
    const search = req.query.search as string;
    const lowStock = req.query.lowStock === 'true';
    const products = await storage.getProducts(req.pharmacy.id, search, lowStock);
    res.json(products);
  });

  app.post(api.products.create.path, isAuthenticated, requirePharmacy, async (req: any, res) => {
    try {
      const input = insertProductSchema.parse(req.body);
      const product = await storage.createProduct({
        ...input,
        pharmacyId: req.pharmacy.id
      });
      res.status(201).json(product);
    } catch (err) {
      if (err instanceof z.ZodError) {
         return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put(api.products.update.path, isAuthenticated, requirePharmacy, async (req: any, res) => {
     const existing = await storage.getProduct(Number(req.params.id));
    if (!existing || existing.pharmacyId !== req.pharmacy.id) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    try {
      const input = insertProductSchema.partial().parse(req.body);
      const updated = await storage.updateProduct(Number(req.params.id), input);
      res.json(updated);
    } catch (err) {
        res.status(400).json({ message: "Invalid input" });
    }
  });

  // 4. Orders
  app.get(api.orders.list.path, isAuthenticated, requirePharmacy, async (req: any, res) => {
    const status = req.query.status as string;
    const orders = await storage.getOrders(req.pharmacy.id, status);
    res.json(orders);
  });

  app.post(api.orders.create.path, isAuthenticated, requirePharmacy, async (req: any, res) => {
    try {
      const input = createOrderWithItemsSchema.parse(req.body);
      
      // Calculate total amount (basic validation)
      let totalAmount = 0;
      for (const item of input.items) {
        const product = await storage.getProduct(item.productId);
        if (!product || product.pharmacyId !== req.pharmacy.id) {
           return res.status(400).json({ message: `Invalid product ID: ${item.productId}` });
        }
        if (product.quantity < item.quantity) {
          return res.status(400).json({ message: `Insufficient stock for product: ${product.name}` });
        }
        totalAmount += Number(product.price) * item.quantity;
      }
      
      const order = await storage.createOrder({
        pharmacyId: req.pharmacy.id,
        customerId: input.customerId,
        status: "pending",
        totalAmount: totalAmount.toFixed(2), // Store as string decimal
      }, input.items);
      
      res.status(201).json(order);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error(err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.patch(api.orders.updateStatus.path, isAuthenticated, requirePharmacy, async (req: any, res) => {
    const { status } = req.body;
    if (!["pending", "processing", "completed", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    
    // Check ownership (simple check, ideally query with pharmacyId)
    // For now we assume ID isn't guessable or we don't care about enumeration as much as functionality
    // Better: storage.getOrder(id) -> check pharmacyId
    const orders = await storage.getOrders(req.pharmacy.id);
    const order = orders.find(o => o.id === Number(req.params.id));
    
    if (!order) {
       return res.status(404).json({ message: "Order not found" });
    }
    
    const updated = await storage.updateOrderStatus(Number(req.params.id), status);
    res.json(updated);
  });

  // 5. Dashboard
  app.get(api.dashboard.stats.path, isAuthenticated, requirePharmacy, async (req: any, res) => {
    const stats = await storage.getDashboardStats(req.pharmacy.id);
    res.json(stats);
  });

  // Seed Data (Safe to run multiple times, checks existence inside storage usually, but here we'll just check if any exist)
  // Actually, we can't easily seed per-tenant data globally. 
  // We can seed a demo user/pharmacy if we want, but Replit Auth makes that tricky (need real user ID).
  // We will skip auto-seeding for now as it requires a logged-in user context. 
  // Maybe we can add a route to "seed demo data" for a logged in user.

  return httpServer;
}
