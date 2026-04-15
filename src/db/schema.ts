import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const reactionTypeEnum = pgEnum('reaction_type', ['like', 'pickup']);

export const ideas = pgTable(
  'ideas',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    summary: text('summary'),
    details: text('details'),
    discardReason: text('discard_reason'),
    displayName: text('display_name'),
    isAnonymous: boolean('is_anonymous').notNull().default(true),
    likeCount: integer('like_count').notNull().default(0),
    pickupCount: integer('pickup_count').notNull().default(0),
    commentCount: integer('comment_count').notNull().default(0),
    viewCount: integer('view_count').notNull().default(0),
    reportCount: integer('report_count').notNull().default(0),
    ownerTokenHash: text('owner_token_hash').notNull(),
    editableUntil: timestamp('editable_until', {
      withTimezone: true,
      mode: 'date',
    }).notNull(),
    hiddenAt: timestamp('hidden_at', {
      withTimezone: true,
      mode: 'date',
    }),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', {
      withTimezone: true,
      mode: 'date',
    }).notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (table) => [
    index('ideas_created_at_idx').on(table.createdAt),
    index('ideas_hidden_at_idx').on(table.hiddenAt),
  ],
);

export const reactions = pgTable(
  'reactions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    ideaId: uuid('idea_id').notNull().references(() => ideas.id, {
      onDelete: 'cascade',
    }),
    clientTokenHash: text('client_token_hash').notNull(),
    type: reactionTypeEnum('type').notNull(),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('reactions_idea_client_type_unique').on(
      table.ideaId,
      table.clientTokenHash,
      table.type,
    ),
    index('reactions_client_idx').on(table.clientTokenHash),
  ],
);

export const comments = pgTable(
  'comments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    ideaId: uuid('idea_id').notNull().references(() => ideas.id, {
      onDelete: 'cascade',
    }),
    body: text('body').notNull(),
    displayName: text('display_name'),
    isAnonymous: boolean('is_anonymous').notNull().default(true),
    hiddenAt: timestamp('hidden_at', {
      withTimezone: true,
      mode: 'date',
    }),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    }).notNull().defaultNow(),
  },
  (table) => [
    index('comments_idea_created_at_idx').on(table.ideaId, table.createdAt),
  ],
);

export const reports = pgTable(
  'reports',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    ideaId: uuid('idea_id').notNull().references(() => ideas.id, {
      onDelete: 'cascade',
    }),
    reason: text('reason').notNull(),
    clientTokenHash: text('client_token_hash').notNull(),
    createdAt: timestamp('created_at', {
      withTimezone: true,
      mode: 'date',
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('reports_idea_client_unique').on(
      table.ideaId,
      table.clientTokenHash,
    ),
    index('reports_idea_idx').on(table.ideaId),
  ],
);
