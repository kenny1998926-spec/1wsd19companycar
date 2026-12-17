import { o as __toESM } from "../_runtime.mjs";
import { d as useNavigate, f as useRouter, i as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { i as ChevronLeft, r as ChevronRight, t as X } from "../_libs/lucide-react.mjs";
import { i as saveBooking, n as Route, r as releaseBooking } from "./router-D0sbFt_R.mjs";
import { a as boardMonday, c as formatDm, h as weekdayUtc, i as addDays, l as formatWeekRange, m as weekDays, n as SLOTS, o as bookingKey, p as slotById, r as WEEKDAY, s as carByCode, t as CARS, u as hkToday } from "./fleet-BX46NSZT.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { a as DialogOverlay, i as DialogDescription, n as DialogClose, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-CrboKHdu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("press inline-flex items-center justify-center gap-1.5 rounded-md text-sm font-medium transition-[background-color,color,border-color] duration-150 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40", {
	variants: { variant: {
		primary: "h-11 bg-accent px-4 text-accent-fg hover:bg-accent/90",
		quiet: "h-11 border border-line bg-surface px-3 text-ink hover:border-line-strong",
		ghost: "h-11 bg-transparent px-3 text-ink hover:bg-hold"
	} },
	defaultVariants: { variant: "primary" }
});
function Button({ className, variant, type = "button", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type,
		className: cn(buttonVariants({ variant }), className),
		...props
	});
}
var BORROWER_KEY = "wsd19-borrower";
function errorText(err) {
	if (err instanceof Error && err.message) return err.message;
	return "儲存失敗，請再試";
}
function rememberedBorrower() {
	try {
		return localStorage.getItem(BORROWER_KEY) ?? "";
	} catch {
		return "";
	}
}
function BookingDialog({ target, existing, onClose }) {
	const router = useRouter();
	const titleId = (0, import_react.useId)();
	const [borrower, setBorrower] = (0, import_react.useState)("");
	const [destination, setDestination] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [pending, setPending] = (0, import_react.useState)(null);
	const [confirmRelease, setConfirmRelease] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!target) return;
		setBorrower(existing?.borrower ?? rememberedBorrower());
		setDestination(existing?.destination ?? "");
		setNote(existing?.note ?? "");
		setError(null);
		setPending(null);
		setConfirmRelease(false);
	}, [target, existing]);
	const open = target !== null;
	const car = target ? carByCode(target.car) : null;
	const slot = target ? slotById(target.slot) : null;
	const dayLabel = target ? `星期${WEEKDAY[weekdayUtc(target.day) - 1]} ${formatDm(target.day)}` : "";
	async function onSave() {
		if (!target) return;
		setPending("save");
		setError(null);
		try {
			await saveBooking({ data: {
				car: target.car,
				day: target.day,
				slot: target.slot,
				borrower,
				destination,
				note
			} });
			try {
				localStorage.setItem(BORROWER_KEY, borrower.trim());
			} catch {}
			await router.invalidate();
			onClose();
		} catch (err) {
			setError(errorText(err));
			setPending(null);
		}
	}
	async function onRelease() {
		if (!target || !existing) return;
		if (!confirmRelease) {
			setConfirmRelease(true);
			return;
		}
		setPending("release");
		setError(null);
		try {
			await releaseBooking({ data: {
				car: target.car,
				day: target.day,
				slot: target.slot
			} });
			await router.invalidate();
			onClose();
		} catch (err) {
			setError(errorText(err));
			setPending(null);
			setConfirmRelease(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (next) => {
			if (!next) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-40 bg-ink/40" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				"aria-labelledby": titleId,
				className: "dialog-panel pointer-events-auto w-full max-w-md rounded-xl border border-line bg-surface p-4 outline-none",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-mono text-xs tracking-wide text-muted",
							children: [
								car?.code,
								" · ",
								dayLabel
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							id: titleId,
							className: "mt-1 text-lg font-semibold tracking-tight",
							children: existing ? "更改借用" : "登記借用"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, {
							className: "mt-1 text-sm text-muted",
							children: [
								slot?.label,
								" ",
								slot?.time,
								car ? ` · 平時由 ${car.keeper} 保管` : ""
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
						className: "press grid size-11 place-items-center rounded-md text-ink hover:bg-hold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
							className: "size-4",
							"aria-hidden": true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sr-only",
							children: "關閉"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-4 flex flex-col gap-3",
					onSubmit: (event) => {
						event.preventDefault();
						onSave();
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex flex-col gap-1 text-sm font-medium",
							children: ["借車人", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "borrower",
								autoComplete: "name",
								maxLength: 40,
								required: true,
								value: borrower,
								onChange: (event) => setBorrower(event.target.value),
								placeholder: "姓名",
								className: "h-11 rounded-md border border-line bg-bg px-3 text-base font-normal text-ink outline-none placeholder:text-faint focus-visible:ring-2 focus-visible:ring-accent/40"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex flex-col gap-1 text-sm font-medium",
							children: ["去邊", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "destination",
								maxLength: 80,
								required: true,
								value: destination,
								onChange: (event) => setDestination(event.target.value),
								placeholder: "工地或目的地",
								className: "h-11 rounded-md border border-line bg-bg px-3 text-base font-normal text-ink outline-none placeholder:text-faint focus-visible:ring-2 focus-visible:ring-accent/40"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex flex-col gap-1 text-sm font-medium",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-baseline gap-2",
								children: ["備註", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-normal text-faint",
									children: "可選"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "note",
								maxLength: 60,
								value: note,
								onChange: (event) => setNote(event.target.value),
								placeholder: "例如 09:30 出發",
								className: "h-11 rounded-md border border-line bg-bg px-3 text-base font-normal text-ink outline-none placeholder:text-faint focus-visible:ring-2 focus-visible:ring-accent/40"
							})]
						}),
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "text-sm text-ink",
							children: error
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between",
							children: [existing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								className: "sm:px-2",
								disabled: pending !== null,
								onClick: () => void onRelease(),
								children: pending === "release" ? "取消緊…" : confirmRelease ? "確認取消借用" : "取消借用"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								disabled: pending !== null,
								className: "sm:min-w-28",
								children: pending === "save" ? "儲存緊…" : existing ? "更新" : "登記"
							})]
						})
					]
				})]
			})
		})] })
	});
}
function CellButton({ car, day, slot, booking, keeper, onPick }) {
	const slotMeta = SLOTS.find((item) => item.id === slot);
	const label = booking ? `${car} ${slotMeta?.label}，${booking.borrower} 去 ${booking.destination}` : `${car} ${slotMeta?.label} 未外借，由 ${keeper} 保管`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => onPick({
			car,
			day,
			slot
		}),
		"aria-label": label,
		className: cn("press flex min-h-20 w-full min-w-0 flex-col items-start justify-center rounded-md px-3 py-2 text-left transition-[background-color,border-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40", booking ? "relative overflow-hidden border border-line bg-surface hover:border-line-strong" : "bg-hold text-faint hover:bg-line"),
		children: [booking ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "absolute inset-y-0 left-0 w-1 bg-accent",
			"aria-hidden": true
		}) : null, booking ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "min-w-0 pl-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block truncate text-sm font-medium text-ink",
					children: booking.borrower
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-0.5 block truncate text-xs text-muted",
					children: booking.destination
				}),
				booking.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-0.5 block truncate text-xs text-faint",
					children: booking.note
				}) : null
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-sm",
			children: "未外借"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mt-0.5 truncate text-xs text-muted",
			children: keeper
		})] })]
	});
}
function FleetBoard({ monday, bookings, onWeek }) {
	const today = hkToday();
	const days = weekDays(monday);
	const isCurrent = monday === boardMonday(today);
	const loading = useRouterState({ select: (state) => state.status === "pending" });
	const [mobileDay, setMobileDay] = (0, import_react.useState)(days.includes(today) ? today : days[0]);
	const [target, setTarget] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const nextDays = weekDays(monday);
		setMobileDay(nextDays.includes(today) ? today : nextDays[0]);
	}, [monday, today]);
	const byKey = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const booking of bookings) map.set(bookingKey(booking.car, booking.day, booking.slot), booking);
		return map;
	}, [bookings]);
	const lookup = (car, day, slot) => byKey.get(bookingKey(car, day, slot));
	const existing = target ? lookup(target.car, target.day, target.slot) : void 0;
	const loaned = bookings.length;
	const open = CARS.length * days.length * SLOTS.length - loaned;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto min-h-screen w-full max-w-6xl px-4 py-6 md:px-8 md:py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-col gap-5 border-b border-line pb-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-mono text-xs tracking-widest text-muted",
							children: "1 / WSD / 19"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-1 text-2xl font-semibold tracking-tight",
							children: "公司車借用"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 max-w-xl text-sm text-muted",
							children: "星期一至五，邊架車、邊個時段、邊個同事借咗去邊。未外借就仍然由經理保管。"
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "quiet",
								className: "size-11 px-0",
								"aria-label": "上週",
								onClick: () => onWeek(addDays(monday, -7)),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
									className: "size-4",
									"aria-hidden": true
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-36 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium tabular-nums",
									children: formatWeekRange(monday)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted",
									children: isCurrent ? "本週" : "其他週"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "quiet",
								className: "size-11 px-0",
								"aria-label": "下週",
								onClick: () => onWeek(addDays(monday, 7)),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
									className: "size-4",
									"aria-hidden": true
								})
							}),
							!isCurrent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								onClick: () => onWeek(boardMonday(today)),
								children: "返本週"
							}) : null
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid gap-2 sm:grid-cols-3",
					children: CARS.map((car) => {
						const count = bookings.filter((booking) => booking.car === car.code).length;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid size-11 shrink-0 place-items-center rounded-md bg-accent font-mono text-sm font-semibold text-accent-fg",
								children: car.code
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block truncate text-sm font-medium",
									children: car.keeper
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block text-xs text-muted",
									children: [
										"平時保管 · 本週外借 ",
										count,
										" 段"
									]
								})]
							})]
						}, car.code);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-4 text-sm text-muted tabular-nums",
				children: [
					"本週已借 ",
					loaned,
					" 段 · 未借 ",
					open,
					" 段",
					loading ? " · 更新緊" : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("mt-4", loading && "opacity-60"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "md:hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-5 gap-2",
						role: "tablist",
						"aria-label": "選擇日子",
						children: days.map((day, index) => {
							const selected = day === mobileDay;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": selected,
								onClick: () => setMobileDay(day),
								className: cn("press flex min-h-14 flex-col items-center justify-center rounded-md px-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40", selected ? "bg-accent text-accent-fg" : "border border-line bg-surface text-ink"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs",
									children: day === today ? "今日" : `週${WEEKDAY[index]}`
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-medium tabular-nums",
									children: formatDm(day)
								})]
							}, day);
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 flex flex-col gap-4",
						children: CARS.map((car) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-lg border border-line bg-bg p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mb-2 font-mono text-sm font-semibold tracking-wide",
								children: car.code
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-col gap-2",
								children: SLOTS.map((slot) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mb-1 text-xs text-muted",
									children: [
										slot.label,
										" ",
										slot.time
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CellButton, {
									car: car.code,
									day: mobileDay,
									slot: slot.id,
									keeper: car.keeper,
									booking: lookup(car.code, mobileDay, slot.id),
									onPick: setTarget
								})] }, slot.id))
							})]
						}, car.code))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden flex-col gap-4 md:flex",
					children: CARS.map((car) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-lg border border-line bg-bg p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "sr-only",
							children: car.code
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "week-grid",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-end pb-1 font-mono text-sm font-semibold",
									children: car.code
								}),
								days.map((day, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "px-1 pb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: cn("text-xs", day === today ? "text-accent" : "text-muted"),
										children: day === today ? "今日" : `星期${WEEKDAY[index]}`
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium tabular-nums",
										children: formatDm(day)
									})]
								}, day)),
								SLOTS.map((slot) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "contents",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col justify-center pr-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-medium",
											children: slot.label
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-muted tabular-nums",
											children: slot.time
										})]
									}), days.map((day) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CellButton, {
										car: car.code,
										day,
										slot: slot.id,
										keeper: car.keeper,
										booking: lookup(car.code, day, slot.id),
										onPick: setTarget
									}, `${car.code}-${day}-${slot.id}`))]
								}, slot.id))
							]
						})]
					}, car.code))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-xs text-faint",
				children: "撳任何一格就可以登記或更改。同一時間只有一位同事借到嗰架車。"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookingDialog, {
				target,
				existing,
				onClose: () => setTarget(null)
			})
		]
	});
}
function Home() {
	const bookings = Route.useLoaderData();
	const search = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });
	const monday = search.week ?? boardMonday(hkToday());
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FleetBoard, {
		monday,
		bookings,
		onWeek: (next) => {
			const current = boardMonday(hkToday());
			navigate({ search: next === current ? {} : { week: next } });
		}
	});
}
export { Home as component };
