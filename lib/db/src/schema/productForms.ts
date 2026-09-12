import { pgTable, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

// 1. Products Table
export const productsTable = pgTable("products", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  image: text("image"),
  shortDescription: text("short_description"),
  status: text("status", { enum: ["active", "inactive"] }).notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertProductSchema = createInsertSchema(productsTable);
export type InsertProduct = typeof productsTable.$inferInsert;
export type ProductRecord = typeof productsTable.$inferSelect;

// 2. Product Categories & Subcategories Table
export const productCategoriesTable = pgTable("product_categories", {
  id: text("id").primaryKey(),
  productId: text("product_id").notNull().references(() => productsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  parentId: text("parent_id"), // Self-referencing for hierarchical subcategories
  description: text("description"),
  icon: text("icon"),
  displayOrder: integer("display_order").notNull().default(0),
  status: text("status", { enum: ["active", "inactive"] }).notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertProductCategorySchema = createInsertSchema(productCategoriesTable);
export type InsertProductCategory = typeof productCategoriesTable.$inferInsert;
export type ProductCategoryRecord = typeof productCategoriesTable.$inferSelect;

// 3. Form Definitions Table
export const formDefinitionsTable = pgTable("form_definitions", {
  id: text("id").primaryKey(),
  productId: text("product_id").notNull().references(() => productsTable.id, { onDelete: "cascade" }),
  categoryId: text("category_id").notNull().references(() => productCategoriesTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status", { enum: ["draft", "published"] }).notNull().default("draft"),
  version: integer("version").notNull().default(1),
  fields: jsonb("fields").notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFormDefinitionSchema = createInsertSchema(formDefinitionsTable);
export type InsertFormDefinition = typeof formDefinitionsTable.$inferInsert;
export type FormDefinitionRecord = typeof formDefinitionsTable.$inferSelect;

// 4. Form Submissions Table
export const formSubmissionsTable = pgTable("form_submissions", {
  id: text("id").primaryKey(),
  productId: text("product_id").notNull().references(() => productsTable.id),
  productName: text("product_name").notNull(),
  categoryId: text("category_id").notNull().references(() => productCategoriesTable.id),
  categoryName: text("category_name").notNull(),
  formId: text("form_id").notNull().references(() => formDefinitionsTable.id),
  formVersion: integer("form_version").notNull().default(1),
  userDetails: jsonb("user_details"),
  values: jsonb("values").notNull(),
  fileReferences: jsonb("file_references"),
  fieldsSnapshot: jsonb("fields_snapshot").notNull(), // Preserves exact fields as submitted
  status: text("status", { enum: ["submitted", "under_review", "approved", "rejected"] }).notNull().default("submitted"),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFormSubmissionSchema = createInsertSchema(formSubmissionsTable);
export type InsertFormSubmission = typeof formSubmissionsTable.$inferInsert;
export type FormSubmissionRecord = typeof formSubmissionsTable.$inferSelect;
