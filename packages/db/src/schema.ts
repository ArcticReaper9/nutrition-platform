import {
  pgTable,
  uuid,
  text,
  varchar,
  real,
  integer,
  boolean,
  timestamp,
  jsonb,
  pgEnum,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const dataSourceEnum = pgEnum("data_source", [
  "fdc",
  "foodb",
  "ifct",
  "indb",
  "eurofir",
  "off",
  "manual",
]);

export const fdcDataTypeEnum = pgEnum("fdc_data_type", [
  "foundation_food",
  "sr_legacy_food",
  "branded_food",
  "experimental_food",
  "survey_fndds_food",
]);

export const confidenceEnum = pgEnum("confidence_level", [
  "analytical",
  "calculated",
  "label",
  "imputed",
  "estimated",
]);

export const scoreTypeEnum = pgEnum("score_type", [
  "glycemic_index",
  "glycemic_load",
  "insulin_index",
  "inflammatory",
  "fodmap",
  "histamine",
  "purine",
  "satiety",
  "nutrient_density",
  "nova",
]);

export const foods = pgTable(
  "foods",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: varchar("slug", { length: 512 }).notNull(),
    canonicalName: text("canonical_name").notNull(),
    aliases: jsonb("aliases").$type<string[]>().default([]),
    description: text("description"),
    foodCategory: varchar("food_category", { length: 256 }),
    brandOwner: varchar("brand_owner", { length: 256 }),
    novaGroup: integer("nova_group"),
    processingLevel: varchar("processing_level", { length: 64 }),
    dataTypes: jsonb("data_types").$type<string[]>().default([]),
    primarySource: dataSourceEnum("primary_source").notNull().default("fdc"),
    fdcId: integer("fdc_id"),
    fdcUrl: text("fdc_url"),
    fdcDataType: fdcDataTypeEnum("fdc_data_type"),
    hasAminoAcids: boolean("has_amino_acids").default(false),
    hasFattyAcids: boolean("has_fatty_acids").default(false),
    hasCompounds: boolean("has_compounds").default(false),
    compoundCoveragePct: real("compound_coverage_pct"),
    regionalVariants: jsonb("regional_variants").$type<
      { cultivar?: string; origin?: string; notes?: string }[]
    >().default([]),
    sourceRecords: jsonb("source_records").$type<
      {
        source: string;
        externalId: string;
        dataType?: string;
        version?: string;
      }[]
    >().default([]),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("foods_slug_idx").on(t.slug),
    index("foods_fdc_id_idx").on(t.fdcId),
    index("foods_canonical_name_idx").on(t.canonicalName),
    index("foods_category_idx").on(t.foodCategory),
  ]
);

export const nutrients = pgTable(
  "nutrients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    usdaNutrientId: integer("usda_nutrient_id"),
    nutrientNumber: varchar("nutrient_number", { length: 16 }),
    name: text("name").notNull(),
    unit: varchar("unit", { length: 32 }).notNull(),
    category: varchar("category", { length: 64 }).notNull(),
    subcategory: varchar("subcategory", { length: 64 }),
    dailyValue: real("daily_value"),
    rank: integer("rank").default(9999),
  },
  (t) => [
    uniqueIndex("nutrients_usda_id_idx").on(t.usdaNutrientId),
    index("nutrients_category_idx").on(t.category),
  ]
);

export const nutrientObservations = pgTable(
  "nutrient_observations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    foodId: uuid("food_id")
      .notNull()
      .references(() => foods.id, { onDelete: "cascade" }),
    nutrientId: uuid("nutrient_id")
      .notNull()
      .references(() => nutrients.id),
    amount: real("amount").notNull(),
    unit: varchar("unit", { length: 32 }).notNull(),
    perAmount: real("per_amount").default(100),
    perUnit: varchar("per_unit", { length: 16 }).default("g"),
    minAmount: real("min_amount"),
    maxAmount: real("max_amount"),
    medianAmount: real("median_amount"),
    method: varchar("method", { length: 128 }),
    confidence: confidenceEnum("confidence").default("analytical"),
    dataPoints: integer("data_points"),
    effectiveDate: timestamp("effective_date"),
    derivationCode: varchar("derivation_code", { length: 32 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("obs_food_idx").on(t.foodId),
    index("obs_nutrient_idx").on(t.nutrientId),
    uniqueIndex("obs_food_nutrient_idx").on(t.foodId, t.nutrientId),
  ]
);

export const compounds = pgTable(
  "compounds",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    foodbId: integer("foodb_id"),
    name: text("name").notNull(),
    commonName: text("common_name"),
    casNumber: varchar("cas_number", { length: 64 }),
    inchikey: varchar("inchikey", { length: 64 }),
    compoundClass: varchar("compound_class", { length: 128 }),
    kingdom: varchar("kingdom", { length: 64 }),
    superklass: varchar("superklass", { length: 128 }),
    klass: varchar("klass", { length: 128 }),
    subklass: varchar("subklass", { length: 128 }),
    description: text("description"),
    molecularFormula: varchar("molecular_formula", { length: 128 }),
    molecularWeight: real("molecular_weight"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) [
    uniqueIndex("compounds_foodb_id_idx").on(t.foodbId),
    index("compounds_name_idx").on(t.name),
    index("compounds_class_idx").on(t.compoundClass),
  ]
);

export const foodCompoundLinks = pgTable(
  "food_compound_links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    foodId: uuid("food_id")
      .notNull()
      .references(() => foods.id, { onDelete: "cascade" }),
    compoundId: uuid("compound_id")
      .notNull()
      .references(() => compounds.id, { onDelete: "cascade" }),
    concentrationMin: real("concentration_min"),
    concentrationMax: real("concentration_max"),
    concentrationUnit: varchar("concentration_unit", { length: 32 }),
    plantPart: varchar("plant_part", { length: 64 }),
    source: dataSourceEnum("source").default("foodb"),
    matchScore: real("match_score"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("fcl_food_idx").on(t.foodId),
    index("fcl_compound_idx").on(t.compoundId),
    uniqueIndex("fcl_food_compound_idx").on(t.foodId, t.compoundId),
  ]
);

export const citations = pgTable(
  "citations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title"),
    authors: text("authors"),
    journal: text("journal"),
    year: integer("year"),
    doi: varchar("doi", { length: 128 }),
    pubmedId: varchar("pubmed_id", { length: 32 }),
    url: text("url"),
    sourceType: varchar("source_type", { length: 64 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("citations_doi_idx").on(t.doi),
    index("citations_pubmed_idx").on(t.pubmedId),
  ]
);

export const observationCitations = pgTable(
  "observation_citations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    observationId: uuid("observation_id")
      .notNull()
      .references(() => nutrientObservations.id, { onDelete: "cascade" }),
    citationId: uuid("citation_id")
      .notNull()
      .references(() => citations.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("obs_cit_unique").on(t.observationId, t.citationId)]
);

export const compoundCitations = pgTable(
  "compound_citations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    compoundId: uuid("compound_id")
      .notNull()
      .references(() => compounds.id, { onDelete: "cascade" }),
    citationId: uuid("citation_id")
      .notNull()
      .references(() => citations.id, { onDelete: "cascade" }),
    linkId: uuid("link_id").references(() => foodCompoundLinks.id, {
      onDelete: "cascade",
    }),
  },
  (t) => [uniqueIndex("comp_cit_unique").on(t.compoundId, t.citationId, t.linkId)]
);

export const derivedScores = pgTable(
  "derived_scores",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    foodId: uuid("food_id")
      .notNull()
      .references(() => foods.id, { onDelete: "cascade" }),
    scoreType: scoreTypeEnum("score_type").notNull(),
    value: real("value"),
    valueText: varchar("value_text", { length: 64 }),
    unit: varchar("unit", { length: 32 }),
    methodVersion: varchar("method_version", { length: 64 }),
    inputs: jsonb("inputs").$type<Record<string, unknown>>(),
    available: boolean("available").default(true),
    phase: integer("phase").default(1),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("scores_food_idx").on(t.foodId),
    uniqueIndex("scores_food_type_idx").on(t.foodId, t.scoreType),
  ]
);

export const allergenTags = pgTable(
  "allergen_tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    foodId: uuid("food_id")
      .notNull()
      .references(() => foods.id, { onDelete: "cascade" }),
    allergen: varchar("allergen", { length: 128 }).notNull(),
    source: dataSourceEnum("source").default("fdc"),
    confidence: confidenceEnum("confidence").default("label"),
  },
  (t) => [index("allergen_food_idx").on(t.foodId)]
);

export const foodsRelations = relations(foods, ({ many }) => ({
  observations: many(nutrientObservations),
  compoundLinks: many(foodCompoundLinks),
  scores: many(derivedScores),
  allergens: many(allergenTags),
}));

export const nutrientObservationsRelations = relations(
  nutrientObservations,
  ({ one, many }) => ({
    food: one(foods, {
      fields: [nutrientObservations.foodId],
      references: [foods.id],
    }),
    nutrient: one(nutrients, {
      fields: [nutrientObservations.nutrientId],
      references: [nutrients.id],
    }),
    citations: many(observationCitations),
  })
);

export const compoundsRelations = relations(compounds, ({ many }) => ({
  foodLinks: many(foodCompoundLinks),
}));

export type Food = typeof foods.$inferSelect;
export type Nutrient = typeof nutrients.$inferSelect;
export type NutrientObservation = typeof nutrientObservations.$inferSelect;
export type Compound = typeof compounds.$inferSelect;
export type DerivedScore = typeof derivedScores.$inferSelect;
