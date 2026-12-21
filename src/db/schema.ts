import {
  integer,
  doublePrecision,
  varchar,
  text,
  timestamp,
  boolean,
  pgTable,
  foreignKey,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const menus = pgTable(
  "menus",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    name: varchar({ length: 100 }).notNull(),
    path: varchar({ length: 255 }).notNull(),
    permission_path: varchar({ length: 255 }),
    icon: varchar({ length: 255 }),
    parent_id: integer(),
    created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.parent_id],
      foreignColumns: [table.id],
      name: "menus_parent_id_fkey",
    }),
    index("menus_parent_id_idx").on(table.parent_id),
  ],
);

// Roles Table
export const roles = pgTable("roles", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  code: varchar({ length: 50 }).notNull().unique(),
  name: varchar({ length: 100 }).notNull(),
  created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
  updated_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
});

// Grades Table
export const grades = pgTable("grades", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  level: integer().notNull(),
  grade: varchar({ length: 50 }).notNull(),
  des: text(),
  created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
  updated_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
});

// Positions Table
export const positions = pgTable("positions", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  category: varchar({ length: 50 }).notNull(), // 'expertise' or 'skills'
  des: text(),
  created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
  updated_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
});

// Users Table
export const users = pgTable(
  "users",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    email: varchar({ length: 100 }).notNull().unique(),
    password: varchar({ length: 255 }).notNull(),
    employee_id: varchar({ length: 50 }),
    name: varchar({ length: 100 }).notNull(),
    grade_id: integer().notNull(),
    position_id: integer().notNull(),
    signature_image: varchar({ length: 255 }),
    role_id: integer().notNull(),
    created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.grade_id],
      foreignColumns: [grades.id],
      name: "users_grade_id_fkey",
    }),
    foreignKey({
      columns: [table.position_id],
      foreignColumns: [positions.id],
      name: "users_position_id_fkey",
    }),
    foreignKey({
      columns: [table.role_id],
      foreignColumns: [roles.id],
      name: "users_role_id_fkey",
    }),
    index("users_grade_id_idx").on(table.grade_id),
    index("users_position_id_idx").on(table.position_id),
    index("users_role_id_idx").on(table.role_id),
  ],
);

// Absensis Table (legacy backup)
export const absensis = pgTable(
  "absensis",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    gambar: varchar({ length: 255 }),
    gambar_public_id: varchar({ length: 255 }).notNull(),
    des: text(),
    user_id: integer().notNull(),
    created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.user_id],
      foreignColumns: [users.id],
      name: "absensis_user_id_fkey",
    }),
    index("absensis_user_id_idx").on(table.user_id),
  ],
);

// Role Permissions Table
export const role_permissions = pgTable(
  "role_permissions",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    role_id: integer().notNull(),
    menu_id: integer().notNull(),
    can_read: boolean().default(false),
    can_create: boolean().default(false),
    can_update: boolean().default(false),
    can_delete: boolean().default(false),
    can_report: boolean().default(false),
    created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.role_id],
      foreignColumns: [roles.id],
      name: "role_permissions_role_id_fkey",
    }),
    foreignKey({
      columns: [table.menu_id],
      foreignColumns: [menus.id],
      name: "role_permissions_menu_id_fkey",
    }),
    index("role_permissions_role_id_idx").on(table.role_id),
    index("role_permissions_menu_id_idx").on(table.menu_id),
  ],
);

// Disseminations Table
export const disseminations = pgTable(
  "disseminations",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    title: varchar({ length: 255 }).notNull(),
    province: varchar({ length: 100 }).notNull(),
    city: varchar({ length: 100 }).notNull(),
    district: varchar({ length: 100 }).notNull(),
    village: varchar({ length: 100 }).notNull(),
    date: timestamp({ withTimezone: true }).notNull(),
    user_id: integer().notNull(),
    created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.user_id],
      foreignColumns: [users.id],
      name: "disseminations_user_id_fkey",
    }),
    index("disseminations_user_id_idx").on(table.user_id),
  ],
);

// Disseminations Details Table
export const disseminations_details = pgTable(
  "disseminations_details",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    disseminations_id: integer().notNull(),
    basis: text(),
    material: text(),
    date: timestamp({ withTimezone: true }),
    location: varchar({ length: 255 }),
    methode: varchar({ length: 100 }),
    participants: varchar({ length: 255 }),
    result: text(),
    image: varchar({ length: 255 }),
    image_public_id: varchar({ length: 255 }).notNull(),
    created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.disseminations_id],
      foreignColumns: [disseminations.id],
      name: "disseminations_details_disseminations_id_fkey",
    }),
    index("disseminations_details_disseminations_id_idx").on(
      table.disseminations_id,
    ),
  ],
);

// Attendance Settings Table (singleton global config)
export const attendance_settings = pgTable("attendance_settings", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  location_name: varchar({ length: 150 }).notNull(),
  latitude: doublePrecision().notNull(),
  longitude: doublePrecision().notNull(),
  radius_meters: integer().notNull().default(100),
  check_in_deadline: varchar({ length: 5 }).notNull(),
  check_out_deadline: varchar({ length: 5 }).notNull(),
  created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
  updated_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
});

// Attendance Schedules Table (weekly schedule per user)
export const attendance_schedules = pgTable(
  "attendance_schedules",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    user_id: integer().notNull(),
    day_of_week: integer().notNull(), // 0 = Sunday .. 6 = Saturday
    is_active: boolean().notNull().default(true),
    created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.user_id],
      foreignColumns: [users.id],
      name: "attendance_schedules_user_id_fkey",
    }),
    uniqueIndex("attendance_schedules_user_day_unique").on(
      table.user_id,
      table.day_of_week,
    ),
  ],
);

// Attendances Table (check-in / check-out daily records)
export const attendances = pgTable(
  "attendances",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    user_id: integer().notNull(),
    attendance_date: varchar({ length: 10 }).notNull(), // YYYY-MM-DD in APP_TIMEZONE
    check_in_time: timestamp({ withTimezone: true }).notNull(),
    check_in_lat: doublePrecision(),
    check_in_lng: doublePrecision(),
    check_in_image: varchar({ length: 255 }).notNull(),
    check_in_image_public_id: varchar({ length: 255 }).notNull(),
    check_in_note: text(),
    check_in_status: varchar({ length: 30 }).notNull(), // 'on_time' | 'late' | 'outside_radius' | 'late_outside_radius' | 'izin' | 'legacy'
    check_out_time: timestamp({ withTimezone: true }),
    check_out_lat: doublePrecision(),
    check_out_lng: doublePrecision(),
    check_out_image: varchar({ length: 255 }),
    check_out_image_public_id: varchar({ length: 255 }),
    check_out_note: text(),
    check_out_status: varchar({ length: 30 }), // 'on_time' | 'late_checkout' | 'outside_radius' | 'late_outside_radius'
    created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.user_id],
      foreignColumns: [users.id],
      name: "attendances_user_id_fkey",
    }),
    index("attendances_user_date_idx").on(
      table.user_id,
      table.attendance_date,
    ),
  ],
);

// Attendance Leaves Table (Izin requests with Approve/Reject workflow)
export const attendance_leaves = pgTable(
  "attendance_leaves",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    user_id: integer().notNull(),
    leave_date: varchar({ length: 10 }).notNull(), // YYYY-MM-DD in APP_TIMEZONE
    reason: text().notNull(),
    attachment: varchar({ length: 255 }),
    attachment_public_id: varchar({ length: 255 }),
    status: varchar({ length: 20 }).notNull().default("pending"), // 'pending' | 'approved' | 'rejected'
    reviewed_by: integer(),
    reviewed_at: timestamp({ withTimezone: true }),
    review_note: text(),
    created_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.user_id],
      foreignColumns: [users.id],
      name: "attendance_leaves_user_id_fkey",
    }),
    foreignKey({
      columns: [table.reviewed_by],
      foreignColumns: [users.id],
      name: "attendance_leaves_reviewed_by_fkey",
    }),
    index("attendance_leaves_user_date_idx").on(
      table.user_id,
      table.leave_date,
    ),
    index("attendance_leaves_reviewed_by_idx").on(table.reviewed_by),
  ],
);
