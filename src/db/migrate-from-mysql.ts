import "dotenv/config";
import mysql from "mysql2/promise";
import postgres from "postgres";

const MYSQL_SOURCE_URL = process.env.MYSQL_SOURCE_URL;
const PG_TARGET_URL = process.env.DIRECT_URL || process.env.DATABASE_URL;

if (!MYSQL_SOURCE_URL || !MYSQL_SOURCE_URL.startsWith("mysql://")) {
  console.error("Missing or invalid MYSQL_SOURCE_URL (must start with mysql://)");
  process.exit(1);
}

if (
  !PG_TARGET_URL ||
  (!PG_TARGET_URL.startsWith("postgres://") &&
    !PG_TARGET_URL.startsWith("postgresql://"))
) {
  console.error(
    "Missing or invalid DIRECT_URL/DATABASE_URL (must start with postgres:// or postgresql://)",
  );
  process.exit(1);
}

type TableSpec = {
  name: string;
  booleanColumns?: string[];
  selfRefColumn?: string;
};

// Strict FK-safe insertion order
const TABLES: TableSpec[] = [
  { name: "menus", selfRefColumn: "parent_id" },
  { name: "roles" },
  { name: "grades" },
  { name: "positions" },
  { name: "users" },
  {
    name: "role_permissions",
    booleanColumns: [
      "can_read",
      "can_create",
      "can_update",
      "can_delete",
      "can_report",
    ],
  },
  { name: "absensis" },
  { name: "disseminations" },
  { name: "disseminations_details" },
  { name: "attendance_settings" },
  { name: "attendance_schedules", booleanColumns: ["is_active"] },
  { name: "attendances" },
  { name: "attendance_leaves" },
];

function normalizeRow(
  row: Record<string, unknown>,
  booleanColumns: Set<string>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (value === undefined) {
      out[key] = null;
    } else if (booleanColumns.has(key) && value !== null) {
      out[key] = Boolean(Number(value));
    } else {
      out[key] = value;
    }
  }
  return out;
}

function orderSelfRefRows(
  rows: Record<string, unknown>[],
  selfRefColumn: string,
): Record<string, unknown>[] {
  const remaining = [...rows];
  const insertedIds = new Set<unknown>();
  const ordered: Record<string, unknown>[] = [];

  while (remaining.length > 0) {
    const nextRemaining: Record<string, unknown>[] = [];
    let progressed = false;

    for (const row of remaining) {
      const parentId = row[selfRefColumn];
      if (parentId === null || parentId === undefined || insertedIds.has(parentId)) {
        ordered.push(row);
        insertedIds.add(row.id);
        progressed = true;
      } else {
        nextRemaining.push(row);
      }
    }

    if (!progressed) {
      throw new Error(
        `Unable to resolve self-referencing rows on column "${selfRefColumn}" (cycle or missing parent)`,
      );
    }

    remaining.length = 0;
    remaining.push(...nextRemaining);
  }

  return ordered;
}

async function run() {
  const mysqlConn = await mysql.createConnection(MYSQL_SOURCE_URL!);
  const pgSql = postgres(PG_TARGET_URL!, { max: 1 });

  try {
    console.log("Reading rows from MySQL source...");
    const sourceData = new Map<string, Record<string, unknown>[]>();

    for (const spec of TABLES) {
      const [rows] = await mysqlConn.query(`SELECT * FROM \`${spec.name}\` ORDER BY id ASC`);
      const boolSet = new Set(spec.booleanColumns ?? []);
      let normalized = (rows as Record<string, unknown>[]).map((r) =>
        normalizeRow(r, boolSet),
      );
      if (spec.selfRefColumn) {
        normalized = orderSelfRefRows(normalized, spec.selfRefColumn);
      }
      sourceData.set(spec.name, normalized);
      console.log(`  MySQL ${spec.name}: ${normalized.length} rows`);
    }

    console.log("\nInserting rows into PostgreSQL target...");
    await pgSql.begin(async (tx) => {
      for (const spec of TABLES) {
        const rows = sourceData.get(spec.name) ?? [];
        if (rows.length === 0) continue;

        const columns = Object.keys(rows[0]);
        const chunkSize = 200;
        for (let i = 0; i < rows.length; i += chunkSize) {
          const chunk = rows.slice(i, i + chunkSize);
          await tx`
            INSERT INTO public.${tx(spec.name)} ${tx(chunk, ...columns)}
            ON CONFLICT (id) DO NOTHING
          `;
        }
      }

      console.log("Resetting identity sequences...");
      for (const spec of TABLES) {
        const tableQualified = `public.${spec.name}`;
        await tx`
          SELECT setval(
            pg_get_serial_sequence(${tableQualified}, 'id'),
            COALESCE((SELECT MAX(id) FROM public.${tx(spec.name)}), 1),
            (SELECT MAX(id) IS NOT NULL FROM public.${tx(spec.name)})
          )
        `;
      }
    });

    console.log("\nVerification (MySQL vs PostgreSQL):");
    let hasMismatch = false;
    for (const spec of TABLES) {
      const mysqlCount = sourceData.get(spec.name)?.length ?? 0;
      const [{ cnt }] = await pgSql<{ cnt: string }[]>`
        SELECT COUNT(*)::text AS cnt FROM public.${pgSql(spec.name)}
      `;
      const pgCount = Number(cnt);
      const ok = mysqlCount === pgCount;
      if (!ok) hasMismatch = true;
      console.log(
        `  ${ok ? "OK" : "MISMATCH"}  ${spec.name.padEnd(24)} mysql=${mysqlCount} pg=${pgCount}`,
      );
    }

    if (hasMismatch) {
      console.error("\nMigration verification FAILED: row count mismatch detected.");
      process.exitCode = 1;
    } else {
      console.log("\nMigration completed and verified successfully!");
    }
  } finally {
    await mysqlConn.end();
    await pgSql.end();
  }
}

run().catch((err) => {
  console.error("Migration error:", err);
  process.exit(1);
});
