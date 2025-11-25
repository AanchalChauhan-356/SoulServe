-- ==========================================
-- SUPABASE DATABASE SCHEMA
-- Food Donation/Sharing Platform
-- ==========================================

-- Create ENUM types first
CREATE TYPE "public"."delivery_status" AS ENUM('pending', 'in_transit', 'delivered', 'cancelled');
CREATE TYPE "public"."listing_status" AS ENUM('available', 'reserved', 'completed', 'cancelled');
CREATE TYPE "public"."request_status" AS ENUM('pending', 'approved', 'rejected', 'completed');
CREATE TYPE "public"."user_role" AS ENUM('donor', 'recipient', 'volunteer', 'admin');

-- Create tables
CREATE TABLE "public"."users" (
  "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "username" text NOT NULL,
  "password" text NOT NULL,
  "email" text NOT NULL,
  "full_name" text NOT NULL,
  "role" "user_role" DEFAULT 'donor' NOT NULL,
  "phone" text,
  "address" text,
  "created_at" timestamp DEFAULT now() NOT NULL,
  CONSTRAINT "users_username_unique" UNIQUE("username"),
  CONSTRAINT "users_email_unique" UNIQUE("email")
);

CREATE TABLE "public"."food_listings" (
  "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "donor_id" varchar NOT NULL,
  "title" text NOT NULL,
  "description" text NOT NULL,
  "category" text NOT NULL,
  "quantity" integer NOT NULL,
  "unit" text NOT NULL,
  "expiry_date" timestamp NOT NULL,
  "pickup_location" text NOT NULL,
  "image_url" text,
  "status" "listing_status" DEFAULT 'available' NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "public"."requests" (
  "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "listing_id" varchar NOT NULL,
  "recipient_id" varchar NOT NULL,
  "message" text,
  "status" "request_status" DEFAULT 'pending' NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "public"."deliveries" (
  "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "request_id" varchar NOT NULL,
  "volunteer_id" varchar,
  "status" "delivery_status" DEFAULT 'pending' NOT NULL,
  "pickup_time" timestamp,
  "delivery_time" timestamp,
  "notes" text,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Add foreign key constraints
ALTER TABLE "public"."food_listings" 
  ADD CONSTRAINT "food_listings_donor_id_users_id_fk" 
  FOREIGN KEY ("donor_id") 
  REFERENCES "public"."users"("id") 
  ON DELETE cascade 
  ON UPDATE no action;

ALTER TABLE "public"."requests" 
  ADD CONSTRAINT "requests_listing_id_food_listings_id_fk" 
  FOREIGN KEY ("listing_id") 
  REFERENCES "public"."food_listings"("id") 
  ON DELETE cascade 
  ON UPDATE no action;

ALTER TABLE "public"."requests" 
  ADD CONSTRAINT "requests_recipient_id_users_id_fk" 
  FOREIGN KEY ("recipient_id") 
  REFERENCES "public"."users"("id") 
  ON DELETE cascade 
  ON UPDATE no action;

ALTER TABLE "public"."deliveries" 
  ADD CONSTRAINT "deliveries_request_id_requests_id_fk" 
  FOREIGN KEY ("request_id") 
  REFERENCES "public"."requests"("id") 
  ON DELETE cascade 
  ON UPDATE no action;

ALTER TABLE "public"."deliveries" 
  ADD CONSTRAINT "deliveries_volunteer_id_users_id_fk" 
  FOREIGN KEY ("volunteer_id") 
  REFERENCES "public"."users"("id") 
  ON DELETE set null 
  ON UPDATE no action;
