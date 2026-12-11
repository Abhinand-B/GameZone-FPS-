import { useState, useEffect, useMemo, useRef, useId } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";
import BASE_URL from "../config";
import { SPECS } from "../data/homeData";
import GamingPerformance from "../components/GamingPerformance";
import "./BuildPC.css";

/* ---------- constants ---------- */

const TIERS = [
    { id: "rookie", name: "Rookie", budget: 65000, description: "Entry-level gaming PC", performance: "1080p · Medium" },
    { id: "challenger", name: "Challenger", budget: 101000, description: "Mid-range gaming PC", performance: "1080p · High" },
    { id: "elite", name: "Elite", budget: 183000, description: "High-performance gaming PC", performance: "1440p · Ultra" },
    { id: "legend", name: "Legend", budget: 286000, description: "Premium gaming setup", performance: "1440p Ultra · 4K High" }
];

// the backend requires exactly these seven parts
const PARTS = [
    { key: "CPU", label: "Processor" },
    { key: "Motherboard", label: "Motherboard" },
    { key: "RAM", label: "Memory" },
    { key: "GPU", label: "Graphics card" },
    { key: "Storage", label: "Storage" },
    { key: "PSU", label: "Power supply" },
    { key: "Cabinet", label: "Cabinet" }
];

const tierFor = (value) => [...TIERS].reverse().find((t) => value >= t.budget) || TIERS[0];

// how much each part counts toward gaming performance (GPU and CPU matter most)
const PERF_WEIGHT = { GPU: 1.6, CPU: 1.3, RAM: 0.9, Motherboard: 0.6, Storage: 0.5, PSU: 0.3, Cabinet: 0.15 };

const perfScoreOf = (selected) =>
    PARTS.reduce((sum, p) => sum + Number(selected[p.key]?.price || 0) * PERF_WEIGHT[p.key], 0);

// tier name based on the parts actually chosen (not on the budget number)
const buildTierName = (parts) => {
    const score = perfScoreOf(parts);
    return score < TIERS[0].budget ? "Custom" : tierFor(score).name;
};

const keyOf = (product) =>
    PARTS.find((p) => p.key.toLowerCase() === product?.category?.toLowerCase())?.key;

const formatPrice = (price) =>
    Number(price).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const getImageUrl = (image) => {
    if (!image) return "";
    if (image.startsWith("http")) return image;
    return `${BASE_URL}${image}`;
};

const messageOf = (item) => (typeof item === "string" ? item : item?.message || "");

/* ---------- the PC illustration ---------- */

function Fan({ cx, cy, r, n = 7 }) {
    return (
        <g>
            <circle className="pc-shape" cx={cx} cy={cy} r={r} />
            <g className="pc-fan" style={{ transformOrigin: `${cx}px ${cy}px` }}>
                {Array.from({ length: n }, (_, i) => (
                    <ellipse
                        key={i}
                        className="pc-solid"
                        cx={cx}
                        cy={cy - r * 0.52}
                        rx={r * 0.2}
                        ry={r * 0.4}
                        transform={`rotate(${(360 / n) * i} ${cx} ${cy})`}
                    />
                ))}
            </g>
            <circle className="pc-hub" cx={cx} cy={cy} r={r * 0.2} />
        </g>
    );
}

function PcSvg({ selected, hover = null, errors = new Set(), live = false, still = false, onPick, onHover }) {
    const uid = useId().replace(/:/g, "");

    // called as a plain function (not a component) so animations never restart on re-render
    const part = (key, children) => {
        const lit = Boolean(selected[key]);
        const cls = [
            "pc-part",
            `pc-${key.toLowerCase()}`,
            lit && "is-lit",
            hover === key && "is-hover",
            errors.has(key) && "is-error"
        ].filter(Boolean).join(" ");

        const interactive = still
            ? {}
            : {
                role: "button",
                tabIndex: 0,
                "aria-label": `${lit ? "Change" : "Choose"} ${key}`,
                onClick: () => onPick(key),
                onKeyDown: (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onPick(key);
                    }
                },
                onMouseEnter: () => onHover(key),
                onMouseLeave: () => onHover(null),
                onFocus: () => onHover(key),
                onBlur: () => onHover(null)
            };

        return (
            <g key={key} className={cls} filter={lit ? `url(#${uid}g)` : undefined} {...interactive}>
                {children}
            </g>
        );
    };

    const psuWatt = selected.PSU?.specifications?.wattage;

    return (
        <svg
            viewBox="0 0 520 560"
            className={`pc-svg ${live ? "is-live" : ""} ${still ? "is-still" : ""}`}
            role="img"
            aria-label="Your PC build"
        >
            <defs>
                <filter id={`${uid}g`} x="-25%" y="-25%" width="150%" height="150%">
                    <feGaussianBlur stdDeviation="4.5" result="b" />
                    <feMerge>
                        <feMergeNode in="b" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
                <linearGradient id={`${uid}glass`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#fff" stopOpacity=".09" />
                    <stop offset=".45" stopColor="#fff" stopOpacity="0" />
                    <stop offset="1" stopColor="#fff" stopOpacity=".04" />
                </linearGradient>
            </defs>

            <ellipse className="pc-floor" cx="260" cy="542" rx="220" ry="14" />

            {/* Cabinet */}
            {part("Cabinet", (
                <>
                    <rect className="pc-shape" x="30" y="20" width="460" height="490" rx="24" />
                    <rect className="pc-shape pc-inner" x="48" y="38" width="424" height="454" rx="14" />
                    <rect className="pc-shape" x="70" y="510" width="50" height="14" rx="4" />
                    <rect className="pc-shape" x="400" y="510" width="50" height="14" rx="4" />
                    <path className="pc-line" d="M200 28 H320 M200 32 H320" />
                    <rect className="pc-led" x="42" y="32" width="436" height="466" rx="18" pathLength="100" />
                </>
            ))}

            {/* Storage bay */}
            {part("Storage", (
                <>
                    <rect className="pc-shape" x="62" y="90" width="78" height="240" rx="8" />
                    <rect className="pc-shape pc-drive" x="71" y="100" width="60" height="104" rx="5" />
                    <path className="pc-line" d="M81 120 H121 M81 130 H111 M81 140 H116" />
                    <circle className="pc-dot" cx="121" cy="192" r="2.5" />
                    <rect className="pc-shape pc-ghost" x="71" y="216" width="60" height="104" rx="5" />
                </>
            ))}

            {/* Motherboard */}
            {part("Motherboard", (
                <>
                    <rect className="pc-shape" x="150" y="62" width="290" height="340" rx="10" />
                    <rect className="pc-shape" x="160" y="72" width="190" height="16" rx="3" />
                    <rect className="pc-shape" x="300" y="330" width="40" height="40" rx="4" />
                    <path className="pc-line pc-trace" d="M160 130 H210 V200 H300 M180 330 V312 M350 232 V300 H420 M360 215 V230 M180 360 H280" />
                </>
            ))}

            {/* Power cables */}
            {selected.PSU && selected.Motherboard && <path className="pc-cable" style={{ "--c": "#5be37d" }} d="M452 424 V150 H436" />}
            {selected.PSU && selected.GPU && <path className="pc-cable" style={{ "--c": "#5be37d" }} d="M464 424 V231 H421" />}

            {/* CPU + cooler */}
            {part("CPU", (
                <>
                    <rect className="pc-shape" x="225" y="105" width="64" height="64" rx="6" />
                    <circle className="pc-shape" cx="257" cy="137" r="42" />
                    <Fan cx={257} cy={137} r={31} n={9} />
                </>
            ))}

            {/* RAM */}
            {part("RAM", (
                <>
                    {[330, 346, 362, 378].map((x, i) => (
                        <g key={x}>
                            <rect className={`pc-shape ${i % 2 ? "pc-ghost" : ""}`} x={x} y="100" width="10" height="122" rx="2" />
                            {i % 2 === 0 && <rect className="pc-solid pc-rgb" x={x + 2.5} y="106" width="5" height="108" rx="2" />}
                        </g>
                    ))}
                </>
            ))}

            {/* GPU */}
            {part("GPU", (
                <>
                    <rect className="pc-shape" x="165" y="232" width="265" height="70" rx="8" />
                    <rect className="pc-shape" x="146" y="238" width="14" height="58" rx="2" />
                    <rect className="pc-shape" x="395" y="226" width="26" height="7" rx="2" />
                    <Fan cx={225} cy={267} r={27} />
                    <Fan cx={297} cy={267} r={27} />
                    <Fan cx={369} cy={267} r={27} />
                    <rect className="pc-solid pc-rgb" x="168" y="296" width="259" height="3" rx="1.5" />
                </>
            ))}

            {/* PSU */}
            {part("PSU", (
                <>
                    <rect className="pc-shape" x="60" y="424" width="400" height="70" rx="12" />
                    <Fan cx={130} cy={459} r={26} n={5} />
                    <path className="pc-line" d="M205 440 H300 M205 452 H300 M205 464 H300 M205 476 H300" />
                    <text className="pc-text" x="400" y="466" textAnchor="middle">
                        {psuWatt ? `${psuWatt}W` : "PSU"}
                    </text>
                </>
            ))}

            <rect className="pc-glassfx" x="48" y="38" width="424" height="454" rx="14" fill={`url(#${uid}glass)`} pointerEvents="none" />
        </svg>
    );
}

/* ---------- page ---------- */

function BuildPC() {
    const navigate = useNavigate();
    const [params] = useSearchParams();

    const [tab, setTab] = useState(params.get("tab") === "saved" ? "saved" : "build");
    const [products, setProducts] = useState([]);
    const [selected, setSelected] = useState({});
    // starts empty (or from ?budget=) so no tier is pre-selected
    const [budgetInput, setBudgetInput] = useState(params.get("budget") || "");
    const [buildName, setBuildName] = useState("My Gaming PC");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [confirmOver, setConfirmOver] = useState(false);
    const [check, setCheck] = useState(null);
    const [hover, setHover] = useState(null);

    const [saved, setSaved] = useState([]);
    const [savedLoading, setSavedLoading] = useState(false);
    const [savedError, setSavedError] = useState("");
    const [needsLogin, setNeedsLogin] = useState(false);
    const [deleteId, setDeleteId] = useState(null);

    // part picker
    const [openPart, setOpenPart] = useState(null);
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState("price-asc");
    const [fitsOnly, setFitsOnly] = useState(false);

    // what the recommended benchmark setting delivers, reported by the Gaming performance panel
    const [perfSummary, setPerfSummary] = useState(null);

    const timers = useRef([]);
    const clearTimers = () => {
        timers.current.forEach(clearTimeout);
        timers.current = [];
    };
    useEffect(() => clearTimers, []);

    useEffect(() => {
        (async () => {
            try {
                const res = await api.get("/product");
                setProducts(Array.isArray(res.data) ? res.data : res.data.products || []);
            } catch (err) {
                setError(err.response?.data?.message || "Unable to load products");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const fetchSaved = async () => {
        try {
            setSavedLoading(true);
            setSavedError("");
            setNeedsLogin(false);
            const res = await api.get("/build/my-builds");
            setSaved(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            if (err.response?.status === 401) {
                setNeedsLogin(true);
                setSavedError("Log in to see your saved builds.");
            } else {
                setSavedError(err.response?.data?.message || "Unable to load your saved builds");
            }
        } finally {
            setSavedLoading(false);
        }
    };

    useEffect(() => {
        if (tab === "saved") fetchSaved();
    }, [tab]);

    // close picker with Escape and lock page scroll while open
    useEffect(() => {
        if (!openPart) return undefined;
        const onKey = (e) => e.key === "Escape" && setOpenPart(null);
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, [openPart]);

    /* derived values */
    const budget = Number(budgetInput);
    const budgetValid = budgetInput !== "" && Number.isFinite(budget) && budget > 0;
    const budgetBad = budgetInput !== "" && !budgetValid;
    const tier = tierFor(budgetValid ? budget : 0);
    const exactTier = budgetValid ? TIERS.find((t) => t.budget === budget) : undefined;

    const chosen = PARTS.filter((p) => selected[p.key]);
    const totalPrice = chosen.reduce((sum, p) => sum + Number(selected[p.key].price), 0);
    const remaining = budget - totalPrice;
    const over = budgetValid && totalPrice > budget;
    const usedPct = budgetValid ? Math.min(100, (totalPrice / budget) * 100) : 0;
    const allSelected = chosen.length === PARTS.length;
    const idsKey = chosen.map((p) => selected[p.key]._id).join(",");
    const raiseTo = Math.ceil(totalPrice / 1000) * 1000;

    const incompatible = Boolean(check && !check.compatible);
    const errorKeys = useMemo(
        () => new Set((check?.errors || []).flatMap((e) => e.components || [])),
        [check]
    );
    const live = allSelected && !incompatible;

    // tier of the parts actually chosen (falls back to the budget tier when nothing is picked)
    const hasParts = chosen.length > 0;
    const perfScore = useMemo(() => perfScoreOf(selected), [selected]);
    const stageTier = hasParts ? tierFor(perfScore) : tier;
    const belowRookie = hasParts && perfScore < TIERS[0].budget;
    const showPrompt = !hasParts && !budgetValid;

    // recommended specs for the tier being aimed at (the budget first, otherwise the parts picked)
    const specTier = budgetValid ? tier : hasParts ? stageTier : null;
    const specs = specTier ? SPECS[specTier.id] : null;
    const aimFor = (label) => specs?.parts.find((x) => x.label === label)?.value;

    /* live compatibility check against /build/validate */
    useEffect(() => {
        if (!idsKey) {
            setCheck(null);
            return undefined;
        }
        let stale = false;
        const t = setTimeout(async () => {
            try {
                const res = await api.post("/build/validate", { components: idsKey.split(",") });
                if (!stale) setCheck(res.data);
            } catch {
                if (!stale) setCheck(null);
            }
        }, 450);
        return () => {
            stale = true;
            clearTimeout(t);
        };
    }, [idsKey]);

    /* actions */
    const clearMessages = () => {
        setError("");
        setSuccess("");
        setConfirmOver(false);
    };

    const openPicker = (key) => {
        setQuery("");
        setFitsOnly(false);
        setOpenPart(key);
    };

    const choose = (product) => {
        setSelected((prev) => ({ ...prev, [openPart]: product }));
        setOpenPart(null);
        clearMessages();
    };

    const removePart = (key) => {
        setSelected((prev) => {
            const next = { ...prev };
            delete next[key];
            return next;
        });
        clearMessages();
    };

    const resetBuild = () => {
        clearTimers();
        setSelected({});
        clearMessages();
    };

    const handleGenerate = async () => {
        clearMessages();
        if (!budgetValid) {
            setError("Enter a budget greater than ₹0.");
            return;
        }
        try {
            setGenerating(true);
            const res = await api.post("/build/generate", exactTier ? { tier: exactTier.name } : { budget });
            clearTimers();
            setSelected({});
            // light the parts up one after another
            (res.data.components || []).forEach((product, i) => {
                const key = keyOf(product);
                if (!key) return;
                timers.current.push(setTimeout(() => setSelected((prev) => ({ ...prev, [key]: product })), 300 * (i + 1)));
            });
            setSuccess(`Build ready — ${formatPrice(res.data.remainingBudget)} left in your budget.`);
        } catch (err) {
            const data = err.response?.data;
            if (data?.minimumBudget) {
                setError(`${data.message}. The cheapest compatible build costs ${formatPrice(data.minimumBudget)}.`);
            } else {
                setError(data?.message || "Unable to generate a build.");
            }
        } finally {
            setGenerating(false);
        }
    };

    const handleSave = async (confirmed = false) => {
        clearMessages();
        if (!allSelected) return setError("Choose all seven parts before saving.");
        if (budgetBad) return setError("Enter a valid budget, or clear the field.");
        if (incompatible) return setError("Fix the compatibility problems before saving.");
        if (over && !confirmed) return setConfirmOver(true);

        try {
            setSaving(true);
            const res = await api.post("/build", {
                name: buildName.trim(),
                tier: buildTierName(selected),
                // with no budget set, the build is saved at its own total price
                budget: budgetValid ? budget : totalPrice,
                components: chosen.map((p) => selected[p.key]._id),
                budgetExceededConfirmed: confirmed
            });
            setSuccess(res.data.message || "PC build saved.");
            fetchSaved();
        } catch (err) {
            const data = err.response?.data;
            if (err.response?.status === 401) {
                setError("Log in to save your build.");
            } else if (data?.requiresConfirmation) {
                setConfirmOver(true);
            } else if (data?.compatibility?.errors?.length) {
                setError(data.compatibility.errors.map(messageOf).join(" "));
            } else {
                setError(data?.message || "Unable to save PC build.");
            }
        } finally {
            setSaving(false);
        }
    };

    const openBuild = (build) => {
        const next = {};
        (build.components || []).filter(Boolean).forEach((p) => {
            const key = keyOf(p);
            if (key) next[key] = p;
        });
        clearTimers();
        setSelected(next);
        setBudgetInput(String(build.budget > 0 ? build.budget : build.totalPrice));
        setBuildName(build.name || "My Gaming PC");
        clearMessages();
        setTab("build");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const removeSaved = async (id) => {
        try {
            await api.delete(`/build/${id}`);
            setSaved((list) => list.filter((b) => b._id !== id));
        } catch (err) {
            setSavedError(err.response?.data?.message || "Unable to delete build");
        } finally {
            setDeleteId(null);
        }
    };

    /* picker list */
    const partProducts = useMemo(
        () => products.filter((p) => p.category?.toLowerCase() === openPart?.toLowerCase()),
        [products, openPart]
    );

    const lowestPrice = useMemo(() => {
        const prices = partProducts.filter((p) => p.stock > 0).map((p) => Number(p.price));
        return prices.length > 1 ? Math.min(...prices) : null;
    }, [partProducts]);

    const room = remaining + Number(selected[openPart]?.price || 0);

    const visibleProducts = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = partProducts.filter((p) => {
            const matches = !q || `${p.name} ${p.brand || ""}`.toLowerCase().includes(q);
            const fits = !fitsOnly || !budgetValid || Number(p.price) <= room;
            return matches && fits;
        });
        const sorters = {
            "price-asc": (a, b) => a.price - b.price,
            "price-desc": (a, b) => b.price - a.price,
            name: (a, b) => a.name.localeCompare(b.name)
        };
        return list.sort(sorters[sort]);
    }, [partProducts, query, fitsOnly, sort, room, budgetValid]);

    if (loading) {
        return (
            <div className="bp-page">
                <div className="bp-loading"><i aria-hidden="true" />Loading PC components...</div>
            </div>
        );
    }

    const openMeta = PARTS.find((p) => p.key === openPart);
    const warnings = check?.warnings || [];

    return (
        <div className="bp-page">
            <header className="bp-nav">
                <Link to="/" className="bp-logo">GAME<span>ZONE</span></Link>

                <nav className="bp-tabs" aria-label="Builder sections">
                    <button type="button" className={tab === "build" ? "is-on" : ""} onClick={() => setTab("build")}>
                        Builder
                    </button>
                    <button type="button" className={tab === "saved" ? "is-on" : ""} onClick={() => setTab("saved")}>
                        My builds{saved.length > 0 && <b>{saved.length}</b>}
                    </button>
                </nav>

                <button type="button" className="bp-btn bp-btn-ghost" onClick={() => navigate("/")}>← Home</button>
            </header>

            <main className="bp-main">
                {tab === "build" ? (
                    <div className="bp-layout">
                        {/* Stage + summary */}
                        <aside className="bp-side">
                            <div className="bp-stage" data-lit={chosen.length} data-live={live}>
                                <div className="bp-stage-chip">
                                    {showPrompt ? (
                                        <>
                                            <small>Get started</small>
                                            <strong>Pick a budget</strong>
                                            <span>or choose your first part</span>
                                        </>
                                    ) : (
                                        <>
                                            <small>{hasParts ? "Your build" : "Budget target"}</small>
                                            <strong>{belowRookie ? "Below Rookie" : stageTier.name}</strong>
                                            <span>
                                                {perfSummary
                                                    ? `${perfSummary.resolution} · ${perfSummary.preset} · ${perfSummary.fps} FPS ${perfSummary.metric === "low" ? "1% low" : "avg"}${perfSummary.approx ? " · approx." : ""}`
                                                    : hasParts
                                                        ? "See Gaming performance for real FPS"
                                                        : stageTier.performance}
                                            </span>
                                        </>
                                    )}
                                </div>
                                <PcSvg
                                    selected={selected}
                                    hover={hover}
                                    errors={errorKeys}
                                    live={live}
                                    onPick={openPicker}
                                    onHover={setHover}
                                />
                                <p className="bp-stage-state" aria-live="polite">
                                    {live
                                        ? "Powered on — your build is ready to save"
                                        : incompatible
                                            ? "Some parts don't work together"
                                            : `${chosen.length} of ${PARTS.length} parts installed`}
                                </p>
                            </div>

                            <div className="bp-sum">
                                <div className={`bp-meter ${over ? "is-over" : ""}`} role="progressbar"
                                    aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(usedPct)} aria-label="Budget used">
                                    <i style={{ width: `${usedPct}%` }} />
                                </div>

                                <dl className="bp-rows">
                                    <div><dt>Budget</dt><dd>{budgetValid ? formatPrice(budget) : "Not set"}</dd></div>
                                    <div><dt>Total</dt><dd>{formatPrice(totalPrice)}</dd></div>
                                    <div className={over ? "is-over" : "is-ok"}>
                                        <dt>{over ? "Over budget by" : "Remaining"}</dt>
                                        <dd>{budgetValid ? formatPrice(Math.abs(remaining)) : "—"}</dd>
                                    </div>
                                </dl>

                                {(check?.errors?.length > 0 || warnings.length > 0) && (
                                    <ul className="bp-checks" aria-label="Compatibility">
                                        {(check?.errors || []).map((e, i) => (
                                            <li key={`e${i}`} className="is-bad">{messageOf(e)}</li>
                                        ))}
                                        {warnings.map((w, i) => (
                                            <li key={`w${i}`} className="is-warn">{messageOf(w)}</li>
                                        ))}
                                    </ul>
                                )}
                                {check?.compatible && chosen.length > 1 && !check.errors?.length && (
                                    <p className="bp-ok">Selected parts are compatible.</p>
                                )}

                                <label htmlFor="bp-name" className="bp-label">Build name</label>
                                <input
                                    id="bp-name"
                                    className="bp-input"
                                    type="text"
                                    value={buildName}
                                    maxLength={60}
                                    placeholder="Name your build"
                                    onChange={(e) => setBuildName(e.target.value)}
                                />

                                {error && <p className="bp-msg bp-msg-error" role="alert">{error}</p>}
                                {success && <p className="bp-msg bp-msg-success" role="status">{success}</p>}

                                {confirmOver ? (
                                    <div className="bp-confirm" role="alertdialog" aria-label="Over budget">
                                        <p>This build is {formatPrice(Math.abs(remaining))} over your budget. What would you like to do?</p>
                                        <div>
                                            <button type="button" className="bp-btn bp-btn-solid" onClick={() => handleSave(true)} disabled={saving}>
                                                {saving ? "Saving..." : "Save anyway"}
                                            </button>
                                            <button
                                                type="button"
                                                className="bp-btn bp-btn-ghost"
                                                onClick={() => { setBudgetInput(String(raiseTo)); setConfirmOver(false); }}
                                            >
                                                Raise budget to {formatPrice(raiseTo)}
                                            </button>
                                            <button type="button" className="bp-btn bp-btn-text" onClick={() => setConfirmOver(false)}>
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        className="bp-btn bp-btn-solid bp-btn-block"
                                        onClick={() => handleSave(false)}
                                        disabled={saving || !allSelected || incompatible || !buildName.trim()}
                                    >
                                        {saving ? "Saving build..." : "Save build"}
                                    </button>
                                )}

                                {!allSelected && <p className="bp-hint">Choose all {PARTS.length} parts to save.</p>}
                                {allSelected && !budgetValid && !budgetBad && (
                                    <p className="bp-hint">No budget set, so this build will be saved at its total price.</p>
                                )}

                                {success && (
                                    <button type="button" className="bp-btn bp-btn-ghost bp-btn-block" onClick={() => setTab("saved")}>
                                        View my builds
                                    </button>
                                )}
                            </div>
                        </aside>

                        {/* Controls */}
                        <div className="bp-controls">
                            <section className="bp-block" aria-labelledby="bp-tiers-h">
                                <div className="bp-block-head">
                                    <h2 id="bp-tiers-h">Budget</h2>
                                    <div className="bp-budget">
                                        <label htmlFor="bp-budget-input">Custom amount</label>
                                        <div className={`bp-field ${budgetBad ? "has-error" : ""}`}>
                                            <span aria-hidden="true">₹</span>
                                            <input
                                                id="bp-budget-input"
                                                type="number"
                                                inputMode="numeric"
                                                min="1"
                                                placeholder="Enter budget"
                                                value={budgetInput}
                                                aria-invalid={budgetBad}
                                                onChange={(e) => { setBudgetInput(e.target.value); clearMessages(); }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="bp-tiers" role="group" aria-label="Budget tiers">
                                    {TIERS.map((t) => (
                                        <button
                                            key={t.id}
                                            type="button"
                                            data-tier={t.id}
                                            className={`bp-tier ${exactTier?.id === t.id ? "is-on" : ""}`}
                                            aria-pressed={exactTier?.id === t.id}
                                            onClick={() => { setBudgetInput(String(t.budget)); clearMessages(); }}
                                        >
                                            <span className="bp-tier-name">{t.name}</span>
                                            <strong>{formatPrice(t.budget)}</strong>
                                            <span className="bp-tier-desc">{t.description}</span>
                                            <span className="bp-tier-fps">{t.performance}</span>
                                        </button>
                                    ))}
                                </div>

                                {specs && (
                                    <details className="bp-specs" open>
                                        <summary>
                                            Recommended specs · {specTier.name}
                                            <small>{budgetValid ? "for your budget" : "for the parts you picked"}</small>
                                        </summary>
                                        <div className="bp-specs-body">
                                            <p>{specs.plays}</p>
                                            <dl className="bp-specs-list">
                                                {specs.parts.map((x) => (
                                                    <div key={x.label}>
                                                        <dt>{x.label}</dt>
                                                        <dd>{x.value}</dd>
                                                    </div>
                                                ))}
                                                <div>
                                                    <dt>Pair with</dt>
                                                    <dd>{specs.monitor} monitor</dd>
                                                </div>
                                            </dl>
                                            <p className="bp-specs-note">
                                                These are the spec classes to aim for. Pick the exact models from the catalogue below.
                                            </p>
                                        </div>
                                    </details>
                                )}

                                <div className="bp-auto">
                                    <p>Not sure where to start? We'll pick compatible parts that fit your budget.</p>
                                    <button type="button" className="bp-btn bp-btn-solid" onClick={handleGenerate} disabled={generating || !budgetValid}>
                                        {generating ? "Assembling..." : "Auto-build for my budget"}
                                    </button>
                                </div>
                            </section>

                            <section className="bp-block" aria-labelledby="bp-parts-h">
                                <div className="bp-block-head">
                                    <h2 id="bp-parts-h">Parts</h2>
                                    <div className="bp-head-actions">
                                        <span className="bp-progress-text">{chosen.length} / {PARTS.length}</span>
                                        {chosen.length > 0 && (
                                            <button type="button" className="bp-btn bp-btn-text" onClick={resetBuild}>Clear all</button>
                                        )}
                                    </div>
                                </div>

                                <ul className="bp-parts">
                                    {PARTS.map((part) => {
                                        const item = selected[part.key];
                                        return (
                                            <li
                                                key={part.key}
                                                className={`bp-part pc-${part.key.toLowerCase()} ${item ? "is-done" : ""} ${errorKeys.has(part.key) ? "is-error" : ""} ${hover === part.key ? "is-hover" : ""}`}
                                                onMouseEnter={() => setHover(part.key)}
                                                onMouseLeave={() => setHover(null)}
                                            >
                                                <span className="bp-swatch" aria-hidden="true" />
                                                <div className="bp-thumb">
                                                    {item?.image ? <img src={getImageUrl(item.image)} alt="" /> : <span>{part.key}</span>}
                                                </div>
                                                <div className="bp-part-info">
                                                    <small>{part.label}</small>
                                                    {item ? (
                                                        <>
                                                            <h3>{item.name}</h3>
                                                            <strong>{formatPrice(item.price)}</strong>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <p>Nothing chosen yet</p>
                                                            {aimFor(part.label) && <p className="bp-aim">Aim for: {aimFor(part.label)}</p>}
                                                        </>
                                                    )}
                                                </div>
                                                <div className="bp-part-actions">
                                                    <button type="button" className="bp-btn bp-btn-ghost" onClick={() => openPicker(part.key)}>
                                                        {item ? "Change" : "Choose"}
                                                    </button>
                                                    {item && (
                                                        <button type="button" className="bp-btn bp-btn-text" onClick={() => removePart(part.key)}>
                                                            Remove
                                                        </button>
                                                    )}
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>

                            <GamingPerformance cpu={selected.CPU} gpu={selected.GPU} onSummary={setPerfSummary} />
                        </div>
                    </div>
                ) : (
                    <section className="bp-saved" aria-labelledby="bp-saved-h">
                        <div className="bp-block-head">
                            <h2 id="bp-saved-h">My builds</h2>
                            <button
                                type="button"
                                className="bp-btn bp-btn-solid"
                                onClick={() => { resetBuild(); setBuildName("My Gaming PC"); setBudgetInput(""); setTab("build"); }}
                            >
                                New build
                            </button>
                        </div>

                        {savedError && (
                            <p className="bp-msg bp-msg-error" role="alert">
                                {savedError}
                                {needsLogin && <> <Link to="/login">Go to login</Link></>}
                            </p>
                        )}

                        {savedLoading ? (
                            <div className="bp-loading is-inline"><i aria-hidden="true" />Loading your builds...</div>
                        ) : saved.length === 0 && !savedError ? (
                            <div className="bp-empty">
                                <p>You haven't saved a build yet.</p>
                                <button type="button" className="bp-btn bp-btn-solid" onClick={() => setTab("build")}>Start building</button>
                            </div>
                        ) : (
                            <div className="bp-saved-grid">
                                {saved.map((b) => {
                                    const parts = (b.components || []).filter(Boolean);
                                    const map = {};
                                    parts.forEach((p) => { const k = keyOf(p); if (k) map[k] = p; });
                                    const date = b.createdAt
                                        ? new Date(b.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                                        : "";
                                    // tier comes from the parts, so older builds saved with the wrong label show correctly
                                    const tierLabel = parts.length ? buildTierName(map) : (b.tier || "Custom");
                                    return (
                                        <article key={b._id} className="bp-saved-card">
                                            <div className="bp-saved-pc" data-lit="7" data-live="true">
                                                <PcSvg selected={map} still live={false} />
                                            </div>
                                            <div className="bp-saved-body">
                                                <div className="bp-saved-top">
                                                    <h3>{b.name}</h3>
                                                    <span className="bp-pill">{tierLabel}</span>
                                                </div>
                                                <p className="bp-saved-meta">{date}{date && " · "}{parts.length} parts</p>
                                                <p className="bp-saved-price">{formatPrice(b.totalPrice)}</p>

                                                <ul className="bp-saved-list">
                                                    {parts.map((p) => (
                                                        <li key={p._id}><span>{p.category}</span>{p.name}</li>
                                                    ))}
                                                </ul>

                                                <div className="bp-part-actions">
                                                    <button type="button" className="bp-btn bp-btn-solid" onClick={() => openBuild(b)}>
                                                        Open in builder
                                                    </button>
                                                    {deleteId === b._id ? (
                                                        <>
                                                            <button type="button" className="bp-btn bp-btn-danger" onClick={() => removeSaved(b._id)}>Delete</button>
                                                            <button type="button" className="bp-btn bp-btn-text" onClick={() => setDeleteId(null)}>Keep</button>
                                                        </>
                                                    ) : (
                                                        <button type="button" className="bp-btn bp-btn-text" onClick={() => setDeleteId(b._id)}>Delete</button>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                )}
            </main>

            {/* Picker */}
            {openPart && (
                <div className="bp-overlay" onClick={() => setOpenPart(null)}>
                    <div
                        className="bp-drawer"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="bp-drawer-h"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="bp-drawer-head">
                            <h2 id="bp-drawer-h">Choose {openMeta?.label.toLowerCase()}</h2>
                            <button type="button" className="bp-close" aria-label="Close" onClick={() => setOpenPart(null)}>✕</button>
                        </div>

                        <div className="bp-tools">
                            <input
                                className="bp-input"
                                type="search"
                                placeholder={`Search ${openPart}...`}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                aria-label="Search products"
                                autoFocus
                            />
                            <select className="bp-input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
                                <option value="price-asc">Price: low to high</option>
                                <option value="price-desc">Price: high to low</option>
                                <option value="name">Name</option>
                            </select>
                            {budgetValid && (
                                <label className="bp-toggle">
                                    <input type="checkbox" checked={fitsOnly} onChange={(e) => setFitsOnly(e.target.checked)} />
                                    Fits my remaining budget
                                </label>
                            )}
                        </div>

                        <div className="bp-list">
                            {visibleProducts.length === 0 ? (
                                <p className="bp-none">
                                    {partProducts.length === 0
                                        ? `No ${openPart} products are available yet.`
                                        : "No products match your filters."}
                                </p>
                            ) : (
                                visibleProducts.map((p) => {
                                    const out = p.stock <= 0;
                                    const isOn = selected[openPart]?._id === p._id;
                                    const tooPricey = budgetValid && Number(p.price) > room;
                                    return (
                                        <button
                                            key={p._id}
                                            type="button"
                                            className={`bp-item ${isOn ? "is-on" : ""}`}
                                            disabled={out}
                                            onClick={() => choose(p)}
                                        >
                                            <div className="bp-thumb">
                                                {p.image ? <img src={getImageUrl(p.image)} alt="" /> : <span>{openPart}</span>}
                                            </div>
                                            <div className="bp-item-info">
                                                {p.brand && <small>{p.brand}</small>}
                                                <h3>{p.name}</h3>
                                                <div className="bp-badges">
                                                    {out
                                                        ? <span className="bp-badge is-out">Out of stock</span>
                                                        : <span className="bp-badge">{p.stock} in stock</span>}
                                                    {!out && lowestPrice === Number(p.price) && <span className="bp-badge is-best">Lowest price</span>}
                                                    {!out && tooPricey && <span className="bp-badge is-warn">Over budget</span>}
                                                    {isOn && <span className="bp-badge is-best">Selected</span>}
                                                </div>
                                            </div>
                                            <strong className="bp-item-price">{formatPrice(p.price)}</strong>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default BuildPC;
