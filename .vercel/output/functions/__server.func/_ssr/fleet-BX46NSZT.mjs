// node_modules/.nitro/vite/services/ssr/assets/fleet-BX46NSZT.js
var CARS = [
	{
		code: "GC",
		keeper: "Alfred Wong"
	},
	{
		code: "YX",
		keeper: "Christopher Ho"
	},
	{
		code: "ZA",
		keeper: "Henry Tsang"
	}
];
var SLOTS = [{
	id: "am",
	label: "上午",
	time: "08:00–12:00"
}, {
	id: "pm",
	label: "下午",
	time: "13:00–17:30"
}];
var WEEKDAY = [
	"一",
	"二",
	"三",
	"四",
	"五"
];
function isRealIso(iso) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
	const [y, m, d] = iso.split("-").map(Number);
	const date = new Date(Date.UTC(y, m - 1, d));
	return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}
function parseIso(iso) {
	const [y, m, d] = iso.split("-").map(Number);
	return new Date(Date.UTC(y, m - 1, d));
}
function addDays(iso, days) {
	const date = parseIso(iso);
	date.setUTCDate(date.getUTCDate() + days);
	return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}
function hkToday(now = /* @__PURE__ */ new Date()) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Hong_Kong",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(now);
}
function weekdayUtc(iso) {
	return parseIso(iso).getUTCDay();
}
function isMonday(iso) {
	return isRealIso(iso) && weekdayUtc(iso) === 1;
}
function mondayOf(iso) {
	const day = weekdayUtc(iso);
	return addDays(iso, day === 0 ? -6 : 1 - day);
}
/** Work board: weekdays show this Mon–Fri; Sat/Sun open the coming week. */
function boardMonday(todayIso) {
	const day = weekdayUtc(todayIso);
	const monday = mondayOf(todayIso);
	if (day === 0 || day === 6) return addDays(monday, 7);
	return monday;
}
function weekDays(monday) {
	return [
		0,
		1,
		2,
		3,
		4
	].map((offset) => addDays(monday, offset));
}
function formatDm(iso) {
	const [, m, d] = iso.split("-");
	return `${Number(d)}/${Number(m)}`;
}
function formatWeekRange(monday) {
	const friday = addDays(monday, 4);
	if (monday.slice(0, 4) === friday.slice(0, 4)) return `${formatDm(monday)} – ${formatDm(friday)}`;
	return `${formatDm(monday)}/${monday.slice(0, 4)} – ${formatDm(friday)}/${friday.slice(0, 4)}`;
}
function bookingKey(car, day, slot) {
	return `${car}|${day}|${slot}`;
}
function carByCode(code) {
	const car = CARS.find((item) => item.code === code);
	if (!car) throw new Error("車號不正確");
	return car;
}
function slotById(id) {
	const slot = SLOTS.find((item) => item.id === id);
	if (!slot) throw new Error("時段不正確");
	return slot;
}
export { boardMonday as a, formatDm as c, isMonday as d, isRealIso as f, weekdayUtc as h, addDays as i, formatWeekRange as l, weekDays as m, SLOTS as n, bookingKey as o, slotById as p, WEEKDAY as r, carByCode as s, CARS as t, hkToday as u };
