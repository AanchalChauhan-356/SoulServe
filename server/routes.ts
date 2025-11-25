import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertFoodListingSchema, insertRequestSchema, insertDeliverySchema } from "@shared/schema";
import bcrypt from "bcrypt";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";

const SALT_ROUNDS = 10;

declare module "express-session" {
  interface SessionData {
    passport?: {
      user?: string;
    };
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Session configuration
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "soulserve-secret-key-change-in-production",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  // Passport configuration
  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) {
          return done(null, false, { message: "Invalid credentials" });
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
          return done(null, false, { message: "Invalid credentials" });
        }

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    })
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  // Middleware to check authentication
  const requireAuth = (req: any, res: any, next: any) => {
    if (req.isAuthenticated()) {
      return next();
    }
    res.status(401).json({ error: "Unauthorized" });
  };

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(data.username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(data.email);
      if (existingEmail) {
        return res.status(400).json({ error: "Email already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);
      const user = await storage.createUser({
        ...data,
        password: hashedPassword,
      });

      // Remove password from response
      const { password, ...userWithoutPassword } = user;
      
      // Log user in after registration
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ error: "Failed to log in after registration" });
        }
        res.status(201).json(userWithoutPassword);
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) {
        return res.status(500).json({ error: "Internal server error" });
      }
      if (!user) {
        return res.status(401).json({ error: info?.message || "Invalid credentials" });
      }
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ error: "Failed to log in" });
        }
        const { password, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to log out" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/user/me", requireAuth, async (req, res) => {
    const user: any = req.user;
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  app.patch("/api/user/me", requireAuth, async (req, res) => {
    try {
      const user: any = req.user;
      const updates = req.body;
      
      // Don't allow updating password through this endpoint
      delete updates.password;
      delete updates.id;
      
      const updatedUser = await storage.updateUser(user.id, updates);
      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const { password, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Food listing routes
  app.get("/api/listings", async (req, res) => {
    try {
      const listings = await storage.getAllListings();
      res.json(listings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/listings/my", requireAuth, async (req, res) => {
    try {
      const user: any = req.user;
      const listings = await storage.getListingsByDonor(user.id);
      res.json(listings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/listings/:id", async (req, res) => {
    try {
      const listing = await storage.getListingById(req.params.id);
      if (!listing) {
        return res.status(404).json({ error: "Listing not found" });
      }
      res.json(listing);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/listings", requireAuth, async (req, res) => {
    try {
      const user: any = req.user;
      const data = insertFoodListingSchema.parse(req.body);
      
      const listing = await storage.createListing({
        ...data,
        donorId: user.id,
      });
      
      res.status(201).json(listing);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/listings/:id", requireAuth, async (req, res) => {
    try {
      const user: any = req.user;
      const listing = await storage.getListingById(req.params.id);
      
      if (!listing) {
        return res.status(404).json({ error: "Listing not found" });
      }
      
      if (listing.donorId !== user.id) {
        return res.status(403).json({ error: "Forbidden" });
      }
      
      const updatedListing = await storage.updateListing(req.params.id, req.body);
      res.json(updatedListing);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/listings/:id", requireAuth, async (req, res) => {
    try {
      const user: any = req.user;
      const listing = await storage.getListingById(req.params.id);
      
      if (!listing) {
        return res.status(404).json({ error: "Listing not found" });
      }
      
      if (listing.donorId !== user.id) {
        return res.status(403).json({ error: "Forbidden" });
      }
      
      await storage.deleteListing(req.params.id);
      res.json({ message: "Listing deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Request routes
  app.get("/api/requests/my", requireAuth, async (req, res) => {
    try {
      const user: any = req.user;
      const requests = await storage.getRequestsByRecipient(user.id);
      res.json(requests);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/requests/:id", requireAuth, async (req, res) => {
    try {
      const request = await storage.getRequestById(req.params.id);
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }
      res.json(request);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/requests", requireAuth, async (req, res) => {
    try {
      const user: any = req.user;
      const data = insertRequestSchema.parse(req.body);
      
      const request = await storage.createRequest({
        ...data,
        recipientId: user.id,
      });
      
      res.status(201).json(request);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/requests/:id", requireAuth, async (req, res) => {
    try {
      const request = await storage.getRequestById(req.params.id);
      
      if (!request) {
        return res.status(404).json({ error: "Request not found" });
      }
      
      const updatedRequest = await storage.updateRequest(req.params.id, req.body);
      res.json(updatedRequest);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Delivery routes
  app.get("/api/deliveries", requireAuth, async (req, res) => {
    try {
      const deliveries = await storage.getAllDeliveries();
      res.json(deliveries);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/deliveries/my", requireAuth, async (req, res) => {
    try {
      const user: any = req.user;
      const deliveries = await storage.getDeliveriesByVolunteer(user.id);
      res.json(deliveries);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/deliveries/:id", requireAuth, async (req, res) => {
    try {
      const delivery = await storage.getDeliveryById(req.params.id);
      if (!delivery) {
        return res.status(404).json({ error: "Delivery not found" });
      }
      res.json(delivery);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/deliveries", requireAuth, async (req, res) => {
    try {
      const user: any = req.user;
      const data = insertDeliverySchema.parse(req.body);
      
      // If the logged-in user is a volunteer and no volunteerId is provided, use their ID
      const delivery = await storage.createDelivery({
        ...data,
        volunteerId: user.role === "volunteer" ? user.id : data.volunteerId,
      });
      
      res.status(201).json(delivery);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/deliveries/:id", requireAuth, async (req, res) => {
    try {
      const user: any = req.user;
      const delivery = await storage.getDeliveryById(req.params.id);
      
      if (!delivery) {
        return res.status(404).json({ error: "Delivery not found" });
      }
      
      // If the request includes 'claim: true' and user is a volunteer, set their ID
      let updateData = { ...req.body };
      if (req.body.claim && user.role === "volunteer") {
        updateData.volunteerId = user.id;
        delete updateData.claim;
      }
      
      const updatedDelivery = await storage.updateDelivery(req.params.id, updateData);
      res.json(updatedDelivery);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
