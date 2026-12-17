import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
import { d as isMonday, f as isRealIso, h as weekdayUtc, n as SLOTS, o as bookingKey, t as CARS } from "./fleet-BX46NSZT.mjs";
// node_modules/.nitro/vite/services/ssr/assets/bookings.functions-CuDsN4Rc.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var _0002_bookings_default = "create table if not exists bookings (\n  id text primary key,\n  car text not null,\n  day date not null,\n  slot text not null,\n  borrower text not null,\n  destination text not null,\n  note text not null default '',\n  updated_at timestamptz not null default now(),\n  constraint bookings_car_chk check (car in ('GC', 'YX', 'ZA')),\n  constraint bookings_slot_chk check (slot in ('am', 'pm')),\n  constraint bookings_natural unique (car, day, slot)\n);\n\ncreate index if not exists bookings_day_idx on bookings (day);\n";
/**
* Migration bookkeeping shared by the two appliers — `scripts/migrate.mjs`
* (deploy, `readdir`) and `src/lib/db.ts` (PGLite preview, `import.meta.glob`).
*
* Applied files are keyed by BASENAME, so the same file applies once no matter
* which directory it is globbed from. That is what makes the auth schema safe to
* copy from `migrations/auth/` into `migrations/` when an app turns sign-in on:
* a database that already has `0001_auth.sql` will not re-run it.
*
* Neither applier descends into subdirectories, so `migrations/auth/*.sql` is
* out of scope for both until it is copied up.
*/
/**
* The `_migrations` key for a migration path (or bare filename).
* @param {string} path
* @returns {string}
*/
function migrationName(path) {
	return path.split("/").pop() ?? path;
}
/**
* @param {string} path
* @returns {boolean}
*/
function isMigrationFile(path) {
	return path.endsWith(".sql");
}
/**
* Migrations in `paths` that are not yet in `applied`, in apply order.
* Non-`.sql` entries (a `readdir` also yields `migrations/auth/`) are dropped.
* @param {Iterable<string>} paths
* @param {Iterable<string>} applied
* @returns {Array<{ name: string, path: string }>}
*/
function pendingMigrations(paths, applied) {
	const done = new Set(applied);
	return [...paths].filter(isMigrationFile).map((path) => ({
		name: migrationName(path),
		path
	})).sort((a, b) => a.name.localeCompare(b.name)).filter(({ name }) => !done.has(name));
}
var rawDatabaseUrl = typeof process !== "undefined" ? process.env.DATABASE_URL : void 0;
var databaseUrl = rawDatabaseUrl && rawDatabaseUrl.trim() ? rawDatabaseUrl : void 0;
/**
* Active backend: real **Neon** when `DATABASE_URL` is set (deployed / configured
* sandbox), otherwise a local embedded **PGLite** (Postgres compiled to WASM) so
* the app has a working database even with nothing configured — the live preview
* included. Swap in Neon later by just setting `DATABASE_URL`; no code changes.
*/
var dbSource = databaseUrl ? "neon" : "pglite";
/**
* Init state lives on globalThis as promises: dev HMR creates new instances of
* this module, and two instances racing module-level state would open a second
* pool or run two concurrent PGLite migration passes (whose duplicate
* `_migrations` insert rejects — and would get memoized, poisoning every later
* `getSql()`). A failed init clears its slot so the next call retries.
*/
var globalRef = globalThis;
/**
* Result-type parity: Postgres sends every value as text plus a type OID — the
* JS value is the DRIVER's parsing choice, and pg and PGLite disagree (pg:
* int8 -> string, date -> local-midnight Date; PGLite: int8 -> BigInt, which
* JSON.stringify rejects, date -> UTC Date). Normalize both so preview and
* production return identical, JSON-safe shapes:
*   int8/bigint (incl. count(*)) -> number (past 2^53 loses precision — cast
*                                   `::text` if you ever need huge integers)
*   date                         -> 'YYYY-MM-DD' string
*   interval                     -> Postgres interval text
* numeric already comes back as a string on both (arbitrary precision).
*/
var OID_INT8 = 20;
var OID_DATE = 1082;
var OID_INTERVAL = 1186;
var identity = (v) => v;
/** Wrap a query runner in the tagged-template + `.query()` `Sql` surface. */
function toSql(run) {
	const sql = (async (strings, ...values) => {
		let text = strings[0];
		for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
		return run(text, values);
	});
	sql.query = (text, params = []) => run(text, params);
	return sql;
}
function createNeonSql() {
	globalRef.__pgSqlPromise__ ??= (async () => {
		const { Pool, types } = await import("../_libs/pg.mjs");
		types.setTypeParser(OID_INT8, Number);
		types.setTypeParser(OID_DATE, identity);
		types.setTypeParser(OID_INTERVAL, identity);
		const pool = new Pool({ connectionString: databaseUrl });
		return toSql(async (text, params) => {
			return (await pool.query(text, params)).rows;
		});
	})().catch((err) => {
		globalRef.__pgSqlPromise__ = void 0;
		throw err;
	});
	return globalRef.__pgSqlPromise__;
}
async function createPgliteSql() {
	globalRef.__pgliteInstance__ ??= (async () => {
		const { PGlite } = await import("../_libs/electric-sql__pglite.mjs").then((n) => n.t);
		const pg = new PGlite({ parsers: {
			[OID_INT8]: Number,
			[OID_DATE]: identity,
			[OID_INTERVAL]: identity
		} });
		await pg.waitReady;
		await pg.exec("create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())");
		return pg;
	})().catch((err) => {
		globalRef.__pgliteInstance__ = void 0;
		throw err;
	});
	const pg = await globalRef.__pgliteInstance__;
	const migrate = async () => {
		const migrations = /* #__PURE__ */ Object.assign({ "/migrations/0002_bookings.sql": _0002_bookings_default });
		const done = (await pg.query("select name from _migrations")).rows.map((r) => r.name);
		for (const { name, path } of pendingMigrations(Object.keys(migrations), done)) await pg.transaction(async (tx) => {
			await tx.exec(migrations[path]);
			await tx.query("insert into _migrations (name) values ($1)", [name]);
		});
	};
	const pass = (globalRef.__pgliteMigrateChain__ ?? Promise.resolve()).catch(() => void 0).then(migrate);
	globalRef.__pgliteMigrateChain__ = pass;
	await pass;
	return toSql(async (text, params) => {
		return (await pg.query(text, params)).rows;
	});
}
var sqlPromise = null;
async function createSql() {
	if (typeof window !== "undefined") throw new Error("@/lib/db is server-only — call getSql() from a createServerFn handler or a server route loader, never from client code.");
	return dbSource === "neon" ? createNeonSql() : createPgliteSql();
}
/**
* Get the shared, **server-only** SQL client. Neon when `DATABASE_URL` is set,
* otherwise the local PGLite fallback. Memoized — safe to call per request.
*
* Schema comes from `migrations/*.sql`, auto-applied before the first query on
* both backends — define tables there, never inline in server functions.
*/
function getSql() {
	sqlPromise ??= createSql().catch((err) => {
		sqlPromise = null;
		throw err;
	});
	return sqlPromise;
}
/**
* Finish DB bootstrap before the server handles traffic.
*
* - **PGLite** (preview / no `DATABASE_URL`): open the in-memory DB and apply
*   `migrations/*.sql`. Idempotent — concurrent callers share one promise.
* - **Neon**: no-op (pool is created lazily on first query).
*
* Vite `configureServer` awaits this at dev startup; production imports of this
* module kick it off immediately (see bottom of file).
*/
function ensureDbReady() {
	if (dbSource !== "pglite") return Promise.resolve();
	return getSql().then(() => void 0);
}
var globalBoot = globalThis;
if (typeof window === "undefined" && dbSource === "pglite") globalBoot.__pgBootstrapPromise__ ??= ensureDbReady().catch((err) => {
	globalBoot.__pgBootstrapPromise__ = void 0;
	console.error("[db] PGLite bootstrap failed:", err);
	throw err;
});
var CAR_CODES = new Set(CARS.map((car) => car.code));
var SLOT_IDS = new Set(SLOTS.map((slot) => slot.id));
function asBooking(row) {
	return {
		id: row.id,
		car: row.car,
		day: row.day,
		slot: row.slot,
		borrower: row.borrower,
		destination: row.destination,
		note: row.note ?? ""
	};
}
function readString(value) {
	return typeof value === "string" ? value : "";
}
var listWeek_createServerFn_handler = createServerRpc({
	id: "f6ae3e6040900e9d1719fa0d906e4dda412178cc3d8286a5b98f9e2c428b9b72",
	name: "listWeek",
	filename: "src/lib/bookings.functions.ts"
}, (opts) => listWeek.__executeServer(opts));
var listWeek = createServerFn({ method: "GET" }).validator((input) => {
	const start = readString(input && typeof input === "object" ? input.start : "");
	if (!isMonday(start)) throw new Error("請選擇由星期一起計的一週");
	return { start };
}).handler(listWeek_createServerFn_handler, async ({ data }) => {
	return (await (await getSql())`
      select id, car, to_char(day, 'YYYY-MM-DD') as day, slot, borrower, destination, note
      from bookings
      where day >= ${data.start}::date
        and day <= (${data.start}::date + 4)
      order by day, car, slot
    `).map(asBooking);
});
function readSave(input) {
	const obj = input && typeof input === "object" ? input : {};
	const car = readString(obj.car);
	const day = readString(obj.day);
	const slot = readString(obj.slot);
	const borrower = readString(obj.borrower).trim();
	const destination = readString(obj.destination).trim();
	const note = readString(obj.note).trim();
	if (!CAR_CODES.has(car)) throw new Error("車號不正確");
	if (!SLOT_IDS.has(slot)) throw new Error("時段不正確");
	if (!isRealIso(day)) throw new Error("日期不正確");
	const dow = weekdayUtc(day);
	if (dow === 0 || dow === 6) throw new Error("只可以借用星期一至五");
	if (!borrower || borrower.length > 40) throw new Error("請填借車人（40字以內）");
	if (!destination || destination.length > 80) throw new Error("請填目的地（80字以內）");
	if (note.length > 60) throw new Error("備註請保持 60 字以內");
	return {
		car,
		day,
		slot,
		borrower,
		destination,
		note
	};
}
var saveBooking_createServerFn_handler = createServerRpc({
	id: "66ad3033e37eb35d2d555fff9b129582040f6c8929c3efcc33163ef2f2567958",
	name: "saveBooking",
	filename: "src/lib/bookings.functions.ts"
}, (opts) => saveBooking.__executeServer(opts));
var saveBooking = createServerFn({ method: "POST" }).validator(readSave).handler(saveBooking_createServerFn_handler, async ({ data }) => {
	const row = (await (await getSql())`
      insert into bookings (id, car, day, slot, borrower, destination, note)
      values (${bookingKey(data.car, data.day, data.slot)}, ${data.car}, ${data.day}::date, ${data.slot}, ${data.borrower}, ${data.destination}, ${data.note})
      on conflict (car, day, slot) do update set
        borrower = excluded.borrower,
        destination = excluded.destination,
        note = excluded.note,
        updated_at = now()
      returning id, car, to_char(day, 'YYYY-MM-DD') as day, slot, borrower, destination, note
    `)[0];
	if (!row) throw new Error("儲存失敗，請再試");
	return asBooking(row);
});
function readRelease(input) {
	const obj = input && typeof input === "object" ? input : {};
	const car = readString(obj.car);
	const day = readString(obj.day);
	const slot = readString(obj.slot);
	if (!CAR_CODES.has(car) || !SLOT_IDS.has(slot) || !isRealIso(day)) throw new Error("找不到呢段借用");
	return {
		car,
		day,
		slot
	};
}
var releaseBooking_createServerFn_handler = createServerRpc({
	id: "8b57da48370ced2a92024401c0a2f76b3520dc31bbfa9e4fff68eada7d14c31e",
	name: "releaseBooking",
	filename: "src/lib/bookings.functions.ts"
}, (opts) => releaseBooking.__executeServer(opts));
var releaseBooking = createServerFn({ method: "POST" }).validator(readRelease).handler(releaseBooking_createServerFn_handler, async ({ data }) => {
	if (!(await (await getSql())`
      delete from bookings
      where id = ${bookingKey(data.car, data.day, data.slot)}
        and car = ${data.car}
        and day = ${data.day}::date
        and slot = ${data.slot}
      returning id
    `)[0]) throw new Error("呢段已經冇人借");
	return { ok: true };
});
export { listWeek_createServerFn_handler, releaseBooking_createServerFn_handler, saveBooking_createServerFn_handler };
