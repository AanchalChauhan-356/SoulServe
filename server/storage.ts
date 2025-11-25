import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq, and, desc } from "drizzle-orm";
import {
  users,
  foodListings,
  requests,
  deliveries,
  type User,
  type InsertUser,
  type FoodListing,
  type InsertFoodListing,
  type Request,
  type InsertRequest,
  type Delivery,
  type InsertDelivery,
} from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

const queryClient = postgres(process.env.DATABASE_URL);
const db = drizzle(queryClient);

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined>;

  // Food listing methods
  getAllListings(): Promise<FoodListing[]>;
  getListingById(id: string): Promise<FoodListing | undefined>;
  getListingsByDonor(donorId: string): Promise<FoodListing[]>;
  createListing(listing: InsertFoodListing): Promise<FoodListing>;
  updateListing(id: string, data: Partial<InsertFoodListing>): Promise<FoodListing | undefined>;
  deleteListing(id: string): Promise<boolean>;

  // Request methods
  getAllRequests(): Promise<Request[]>;
  getRequestById(id: string): Promise<Request | undefined>;
  getRequestsByRecipient(recipientId: string): Promise<Request[]>;
  getRequestsByListing(listingId: string): Promise<Request[]>;
  createRequest(request: InsertRequest): Promise<Request>;
  updateRequest(id: string, data: Partial<InsertRequest>): Promise<Request | undefined>;

  // Delivery methods
  getAllDeliveries(): Promise<Delivery[]>;
  getDeliveryById(id: string): Promise<Delivery | undefined>;
  getDeliveriesByVolunteer(volunteerId: string): Promise<Delivery[]>;
  getDeliveryByRequest(requestId: string): Promise<Delivery | undefined>;
  createDelivery(delivery: InsertDelivery): Promise<Delivery>;
  updateDelivery(id: string, data: Partial<InsertDelivery>): Promise<Delivery | undefined>;
}

export class PostgresStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const result = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return result[0];
  }

  // Food listing methods
  async getAllListings(): Promise<FoodListing[]> {
    return await db.select().from(foodListings).where(eq(foodListings.status, "available")).orderBy(desc(foodListings.createdAt));
  }

  async getListingById(id: string): Promise<FoodListing | undefined> {
    const result = await db.select().from(foodListings).where(eq(foodListings.id, id)).limit(1);
    return result[0];
  }

  async getListingsByDonor(donorId: string): Promise<FoodListing[]> {
    return await db.select().from(foodListings).where(eq(foodListings.donorId, donorId)).orderBy(desc(foodListings.createdAt));
  }

  async createListing(listing: InsertFoodListing): Promise<FoodListing> {
    const result = await db.insert(foodListings).values(listing).returning();
    return result[0];
  }

  async updateListing(id: string, data: Partial<InsertFoodListing>): Promise<FoodListing | undefined> {
    const result = await db.update(foodListings).set(data).where(eq(foodListings.id, id)).returning();
    return result[0];
  }

  async deleteListing(id: string): Promise<boolean> {
    const result = await db.delete(foodListings).where(eq(foodListings.id, id)).returning();
    return result.length > 0;
  }

  // Request methods
  async getAllRequests(): Promise<Request[]> {
    return await db.select().from(requests).orderBy(desc(requests.createdAt));
  }

  async getRequestById(id: string): Promise<Request | undefined> {
    const result = await db.select().from(requests).where(eq(requests.id, id)).limit(1);
    return result[0];
  }

  async getRequestsByRecipient(recipientId: string): Promise<Request[]> {
    return await db.select().from(requests).where(eq(requests.recipientId, recipientId)).orderBy(desc(requests.createdAt));
  }

  async getRequestsByListing(listingId: string): Promise<Request[]> {
    return await db.select().from(requests).where(eq(requests.listingId, listingId)).orderBy(desc(requests.createdAt));
  }

  async createRequest(request: InsertRequest): Promise<Request> {
    const result = await db.insert(requests).values(request).returning();
    return result[0];
  }

  async updateRequest(id: string, data: Partial<InsertRequest>): Promise<Request | undefined> {
    const result = await db.update(requests).set({ ...data, updatedAt: new Date() }).where(eq(requests.id, id)).returning();
    return result[0];
  }

  // Delivery methods
  async getAllDeliveries(): Promise<Delivery[]> {
    return await db.select().from(deliveries).orderBy(desc(deliveries.createdAt));
  }

  async getDeliveryById(id: string): Promise<Delivery | undefined> {
    const result = await db.select().from(deliveries).where(eq(deliveries.id, id)).limit(1);
    return result[0];
  }

  async getDeliveriesByVolunteer(volunteerId: string): Promise<Delivery[]> {
    return await db.select().from(deliveries).where(eq(deliveries.volunteerId, volunteerId)).orderBy(desc(deliveries.createdAt));
  }

  async getDeliveryByRequest(requestId: string): Promise<Delivery | undefined> {
    const result = await db.select().from(deliveries).where(eq(deliveries.requestId, requestId)).limit(1);
    return result[0];
  }

  async createDelivery(delivery: InsertDelivery): Promise<Delivery> {
    const result = await db.insert(deliveries).values(delivery).returning();
    return result[0];
  }

  async updateDelivery(id: string, data: Partial<InsertDelivery>): Promise<Delivery | undefined> {
    const result = await db.update(deliveries).set({ ...data, updatedAt: new Date() }).where(eq(deliveries.id, id)).returning();
    return result[0];
  }
}

export const storage = new PostgresStorage();
