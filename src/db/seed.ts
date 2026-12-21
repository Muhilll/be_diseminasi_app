import { isNotNull, isNull } from "drizzle-orm";
import {
  absensis,
  attendance_leaves,
  attendance_schedules,
  attendance_settings,
  attendances,
  db,
  disseminations,
  disseminations_details,
  grades,
  menus,
  positions,
  role_permissions,
  roles,
  users,
} from "./index";

const gradeSeedData = [
  { level: 1, grade: "Ia", des: "Golongan Ia" },
  { level: 1, grade: "Ib", des: "Golongan Ib" },
  { level: 1, grade: "Ic", des: "Golongan Ic" },
  { level: 2, grade: "IIa", des: "Golongan IIa" },
  { level: 2, grade: "IIb", des: "Golongan IIb" },
  { level: 2, grade: "IIc", des: "Golongan IIc" },
  { level: 3, grade: "IIIa", des: "Golongan IIIa" },
  { level: 3, grade: "IIIb", des: "Golongan IIIb" },
  { level: 4, grade: "IVa", des: "Golongan IVa" },
  { level: 4, grade: "IVb", des: "Golongan IVb" },
];

const positionSeedData = [
  { category: "expertise", des: "Ahli Regulasi" },
  { category: "expertise", des: "Ahli Teknologi Informasi" },
  { category: "expertise", des: "Ahli Komunikasi" },
  { category: "skills", des: "Keterampilan Pimpinan" },
  { category: "skills", des: "Keterampilan Teknis" },
  { category: "skills", des: "Keterampilan Administrasi" },
];

const roleSeedData = [
  { code: "ADMIN", name: "Administrator" },
  { code: "OPERATOR", name: "Operator" },
  { code: "USER", name: "User" },
];

const menuSeedData = [
  // Root menus
  { name: "Dashboard", path: "/dashboard", permissionPath: null, icon: null, parentName: null },
  { name: "Disseminations", path: "/disseminations", permissionPath: "/api/disseminations", icon: null, parentName: null },
  { name: "Attendance Management", path: "/attendance-management", permissionPath: null, icon: null, parentName: null },
  { name: "Master Data", path: "/master-data", permissionPath: null, icon: null, parentName: null },
  { name: "Web Management", path: "/web-management", permissionPath: null, icon: null, parentName: null },
  // Disseminations children
  {
    name: "Dissemination Details",
    path: "/disseminations/details",
    permissionPath: "/api/dissemination-details",
    icon: null,
    parentName: "Disseminations",
  },
  // Attendance Management children
  {
    name: "Attendance",
    path: "/attendance",
    permissionPath: "/api/attendances",
    icon: null,
    parentName: "Attendance Management",
  },
  {
    name: "Settings",
    path: "/attendance/settings",
    permissionPath: "/api/attendance-settings",
    icon: null,
    parentName: "Attendance Management",
  },
  {
    name: "Schedule",
    path: "/attendance/schedules",
    permissionPath: "/api/attendance-schedules",
    icon: null,
    parentName: "Attendance Management",
  },
  // Master Data children
  {
    name: "Grade",
    path: "/master-data/grades",
    permissionPath: "/api/grades",
    icon: null,
    parentName: "Master Data",
  },
  {
    name: "Position",
    path: "/master-data/positions",
    permissionPath: "/api/positions",
    icon: null,
    parentName: "Master Data",
  },
  {
    name: "Role",
    path: "/master-data/roles",
    permissionPath: "/api/roles",
    icon: null,
    parentName: "Master Data",
  },
  {
    name: "User",
    path: "/master-data/users",
    permissionPath: "/api/users",
    icon: null,
    parentName: "Master Data",
  },
  // Web Management children
  {
    name: "Menu",
    path: "/web-management/menus",
    permissionPath: "/api/menus",
    icon: null,
    parentName: "Web Management",
  },
  {
    name: "Role Permission",
    path: "/web-management/role-permissions",
    permissionPath: "/api/role-permissions",
    icon: null,
    parentName: "Web Management",
  },
];

async function clearAllTables() {
  await db.delete(attendance_leaves);
  await db.delete(attendances);
  await db.delete(attendance_schedules);
  await db.delete(attendance_settings);
  await db.delete(absensis);
  await db.delete(disseminations_details);
  await db.delete(disseminations);
  await db.delete(role_permissions);
  await db.delete(menus).where(isNotNull(menus.parent_id));
  await db.delete(menus).where(isNull(menus.parent_id));
  await db.delete(users);
  await db.delete(roles);
  await db.delete(grades);
  await db.delete(positions);
}

async function seed() {
  try {
    console.log("Starting database seeding...");

    await clearAllTables();

    console.log("Seeding positions...");
    const insertedPositions = await db
      .insert(positions)
      .values(positionSeedData)
      .returning({ id: positions.id });

    console.log("Seeding grades...");
    const insertedGrades = await db
      .insert(grades)
      .values(gradeSeedData)
      .returning({ id: grades.id });

    console.log("Seeding roles...");
    const insertedRoles = await db
      .insert(roles)
      .values(roleSeedData)
      .returning({ id: roles.id });

    const roleIdByCode = new Map<string, number>();
    roleSeedData.forEach((role, index) => {
      roleIdByCode.set(role.code, insertedRoles[index].id);
    });

    console.log("Seeding users...");
    await db.insert(users).values([
      {
        email: "admin@diseminasi.com",
        password: "$2b$10$zfTsPNHSUcbiTWXmkxWyIuxBPZzG5WPfp/.ycvXNWrJJ2u1IeXYJm",
        employee_id: "ADM001",
        name: "Admin User",
        grade_id: insertedGrades[0].id,
        position_id: insertedPositions[3].id,
        signature_image: null,
        role_id: roleIdByCode.get("ADMIN")!,
      },
      {
        email: "operator@diseminasi.com",
        password: "$2b$10$/YsMJenSdyljUSnSFYoExuDn3iyscv9vZROUQSUdag0UL3QuqsLqy",
        employee_id: "OPR001",
        name: "Operator User",
        grade_id: insertedGrades[4].id,
        position_id: insertedPositions[5].id,
        signature_image: null,
        role_id: roleIdByCode.get("OPERATOR")!,
      },
    ]);

    console.log("Seeding parent menus...");
    const parentMenus = menuSeedData.filter((menu) => menu.parentName === null);
    const insertedParentMenus = await db
      .insert(menus)
      .values(
        parentMenus.map((menu) => ({
          name: menu.name,
          path: menu.path,
          permission_path: menu.permissionPath,
          icon: menu.icon,
          parent_id: null,
        })),
      )
      .returning({ id: menus.id });

    const menuIdByPath = new Map<string, number>();
    const parentMenuIdByName = new Map<string, number>();
    parentMenus.forEach((menu, index) => {
      parentMenuIdByName.set(menu.name, insertedParentMenus[index].id);
      menuIdByPath.set(menu.path, insertedParentMenus[index].id);
    });

    console.log("Seeding child menus...");
    const childMenus = menuSeedData.filter((menu) => menu.parentName !== null);
    const insertedChildMenus = await db
      .insert(menus)
      .values(
        childMenus.map((menu) => ({
          name: menu.name,
          path: menu.path,
          permission_path: menu.permissionPath,
          icon: menu.icon,
          parent_id: parentMenuIdByName.get(menu.parentName as string) ?? null,
        })),
      )
      .returning({ id: menus.id });

    childMenus.forEach((menu, index) => {
      menuIdByPath.set(menu.path, insertedChildMenus[index].id);
    });

    const allInsertedMenuIds = [...insertedParentMenus, ...insertedChildMenus].map((menu) => menu.id);
    const adminRoleId = roleIdByCode.get("ADMIN")!;
    const operatorRoleId = roleIdByCode.get("OPERATOR")!;
    const userRoleId = roleIdByCode.get("USER")!;

    console.log("Seeding role permissions...");
    await db.insert(role_permissions).values([
      // ADMIN: full access to all menus
      ...allInsertedMenuIds.map((menuId) => ({
        role_id: adminRoleId,
        menu_id: menuId,
        can_read: true,
        can_create: true,
        can_update: true,
        can_delete: true,
        can_report: true,
      })),
      // OPERATOR: Dashboard, Attendance Management (read), Disseminations/Details/Attendance (read/create/update/report)
      ...["/dashboard", "/attendance-management"].map((path) => ({
        role_id: operatorRoleId,
        menu_id: menuIdByPath.get(path)!,
        can_read: true,
        can_create: false,
        can_update: false,
        can_delete: false,
        can_report: false,
      })),
      ...["/disseminations", "/disseminations/details", "/attendance"].map((path) => ({
        role_id: operatorRoleId,
        menu_id: menuIdByPath.get(path)!,
        can_read: true,
        can_create: true,
        can_update: true,
        can_delete: false,
        can_report: true,
      })),
      // USER: Dashboard, Attendance Management (read), Attendance (read/create/update)
      ...["/dashboard", "/attendance-management"].map((path) => ({
        role_id: userRoleId,
        menu_id: menuIdByPath.get(path)!,
        can_read: true,
        can_create: false,
        can_update: false,
        can_delete: false,
        can_report: false,
      })),
      {
        role_id: userRoleId,
        menu_id: menuIdByPath.get("/attendance")!,
        can_read: true,
        can_create: true,
        can_update: true,
        can_delete: false,
        can_report: false,
      },
    ]);

    console.log("Seeding default attendance settings...");
    await db.insert(attendance_settings).values({
      location_name: "Basecamp",
      latitude: -5.147665,
      longitude: 119.432732,
      radius_meters: 100,
      check_in_deadline: "21:00",
      check_out_deadline: "17:00",
    });

    console.log("Database seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seed();
