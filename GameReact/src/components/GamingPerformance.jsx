import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "./GamingPerformance.css";

const RES_ORDER = ["1080p", "1440p", "4K"];
const PRESET_ORDER = ["Low", "Medium", "High", "Ultra"];

const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const safeUrl = (url) => (typeof url === "string" && /^https?:\/\//i.test(url) ? url : null);
const monthYear = (iso) => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
};

// a plain-language label for an FPS number
const rate = (fps) => {
    if (fps >= 100) return { label: "Excellent", tone: "great" };
    if (fps >= 60) return { label: "Smooth", tone: "good" };
    if (fps >= 30) return { label: "Playable", tone: "ok" };
    return { label: "Struggles", tone: "low" };
};

/* ---------- one result: a game, or the reviewer's whole-suite average ---------- */

function ResultCard({ entry, scaleMax }) {
    const hasAvg = isNum(entry.avgFps);
    const primary = hasAvg ? entry.avgFps : entry.lowFps;
    if (!isNum(primary)) return null;

    const isSuite = entry.scope === "suite";
    const r = rate(primary);
    const pct = Math.min(100, (primary / scaleMax) * 100);
    const lowPct = hasAvg && isNum(entry.lowFps) ? Math.min(100, (entry.lowFps / scaleMax) * 100) : null;
    const url = safeUrl(entry.sourceUrl);
    const when = entry.testedAt ? monthYear(entry.testedAt) : "";
    const exact = entry.matchType === "exact";

    return (
        <article className={`gp-card ${isSuite ? "is-suite" : ""}`}>
            <div className="gp-card-top">
                <h3>{isSuite ? "Test-suite average" : entry.game}</h3>
                <span className={`gp-rate is-${r.tone}`}>{r.label}</span>
            </div>

            <div className="gp-fps">
                <strong>{Math.round(primary)}</strong>
                <span>{hasAvg ? "avg FPS" : "1% low FPS"}</span>
                {hasAvg && isNum(entry.lowFps) && <em>1% low <b>{Math.round(entry.lowFps)}</b></em>}
            </div>

            <div
                className="gp-bar"
                role="img"
                aria-label={`${Math.round(primary)} ${hasAvg ? "average" : "1% low"} FPS`}
            >
                <span className={`gp-fill is-${r.tone}`} style={{ width: `${pct}%` }} />
                {lowPct != null && <span className="gp-low" style={{ left: `${lowPct}%` }} />}
                <span className="gp-tick" style={{ left: `${(60 / scaleMax) * 100}%` }} />
                <span className="gp-tick" style={{ left: `${(144 / scaleMax) * 100}%` }} />
            </div>

            {isSuite && (
                <p className="gp-notes">
                    {entry.notes ||
                        (hasAvg
                            ? "Average across the reviewer's game suite."
                            : "Average of the 1% lows across the reviewer's game suite.")}
                </p>
            )}

            <p className={`gp-match ${exact ? "is-exact" : "is-approx"}`}>
                {exact
                    ? "Tested with your processor"
                    : `Tested with ${entry.testedWith?.cpu || "another processor"}`}
            </p>

            <p className="gp-source">
                {url ? <a href={url} target="_blank" rel="noopener noreferrer">{entry.source} ↗</a> : entry.source}
                {when && ` · ${when}`}
                {entry.gameVersion && ` · v${entry.gameVersion}`}
            </p>
        </article>
    );
}

/* ---------- the panel ---------- */

function GamingPerformance({ cpu, gpu, onSummary }) {
    // products can carry an exact "benchmarkModel" in their specifications; the name is the fallback
    const cpuName = cpu?.specifications?.benchmarkModel || cpu?.name || "";
    const gpuName = gpu?.specifications?.benchmarkModel || gpu?.name || "";

    const [state, setState] = useState({ status: "idle", data: null });
    const [resolution, setResolution] = useState("");
    const [preset, setPreset] = useState("");
    const [attempt, setAttempt] = useState(0);

    // fetch once per CPU + GPU pair, then switch resolution and preset instantly in the browser
    useEffect(() => {
        if (!cpuName || !gpuName) {
            setState({ status: "idle", data: null });
            return undefined;
        }

        let stale = false;
        setState({ status: "loading", data: null });

        const timer = setTimeout(async () => {
            try {
                const res = await api.get("/benchmark/estimate", { params: { cpu: cpuName, gpu: gpuName } });
                if (stale) return;

                const data = res.data;
                setState({ status: "ready", data });

                // automatically show the best setting for this build
                setResolution(data.recommended?.resolution || "");
                setPreset(data.recommended?.preset || "");
            } catch {
                if (!stale) setState({ status: "error", data: null });
            }
        }, 250);

        return () => {
            stale = true;
            clearTimeout(timer);
        };
    }, [cpuName, gpuName, attempt]);

    const data = state.data;
    const settings = useMemo(() => data?.settings || [], [data]);

    const resolutions = useMemo(
        () => RES_ORDER.filter((r) => settings.some((s) => s.resolution === r)),
        [settings]
    );
    const presetsForResolution = useMemo(
        () =>
            settings
                .filter((s) => s.resolution === resolution)
                .sort((a, b) => PRESET_ORDER.indexOf(a.preset) - PRESET_ORDER.indexOf(b.preset)),
        [settings, resolution]
    );
    const current = settings.find((s) => s.resolution === resolution && s.preset === preset) || null;

    // tell the page what the recommended setting delivers (shown on the PC preview)
    useEffect(() => {
        if (!onSummary) return;
        const rec = data?.recommended;
        const setting = rec && settings.find((s) => s.resolution === rec.resolution && s.preset === rec.preset);

        if (state.status === "ready" && setting?.headline) {
            onSummary({
                resolution: setting.resolution,
                preset: setting.preset,
                fps: setting.headline.fps,
                metric: setting.headline.metric,
                approx: setting.exactCount === 0
            });
        } else {
            onSummary(null);
        }
    }, [state.status, data, settings, onSummary]);

    useEffect(() => () => onSummary?.(null), [onSummary]);

    const pickResolution = (next) => {
        const options = settings.filter((s) => s.resolution === next).map((s) => s.preset);
        if (!options.length) return;
        setResolution(next);
        if (!options.includes(preset)) {
            const want = PRESET_ORDER.indexOf(preset);
            const closest = [...options].sort(
                (a, b) => Math.abs(PRESET_ORDER.indexOf(a) - want) - Math.abs(PRESET_ORDER.indexOf(b) - want)
            )[0];
            setPreset(closest);
        }
    };

    /* ----- what to show ----- */
    let body;

    if (state.status === "idle") {
        body = (
            <div className="gp-empty">
                <span className="gp-empty-icon" aria-hidden="true">▶</span>
                <p>Choose a processor and a graphics card to see how your build performs in real games.</p>
            </div>
        );
    } else if (state.status === "loading") {
        body = (
            <div className="gp-skeleton" aria-busy="true" aria-live="polite">
                <i /><i /><i />
            </div>
        );
    } else if (state.status === "error") {
        body = (
            <div className="gp-empty">
                <p>We couldn't load benchmark results right now.</p>
                <button type="button" className="bp-btn bp-btn-ghost" onClick={() => setAttempt((n) => n + 1)}>
                    Try again
                </button>
            </div>
        );
    } else if (!data?.matched?.gpu || !current) {
        body = (
            <div className="gp-empty">
                <p>We don't have benchmark results for this graphics card yet.</p>
            </div>
        );
    } else {
        const entries = [...(current.suite ? [current.suite] : []), ...current.games];
        const values = entries.map((e) => (isNum(e.avgFps) ? e.avgFps : e.lowFps)).filter(isNum);
        const scaleMax = Math.max(144, ...values) * 1.1;

        const headline = current.headline;
        const isRecommended =
            data.recommended?.resolution === resolution && data.recommended?.preset === preset;
        const testedCpu = current.suite?.testedWith?.cpu || current.games[0]?.testedWith?.cpu;

        let matchText;
        if (current.approxCount === 0) matchText = "Tested with your processor";
        else if (current.exactCount === 0) matchText = `Approximate · tested with ${testedCpu || "another processor"}`;
        else matchText = `${current.exactCount} exact · ${current.approxCount} approximate`;

        body = (
            <>
                <div className="gp-controls">
                    <div className="gp-seg" role="group" aria-label="Resolution">
                        {resolutions.map((r) => (
                            <button
                                key={r}
                                type="button"
                                className={r === resolution ? "is-on" : ""}
                                aria-pressed={r === resolution}
                                onClick={() => pickResolution(r)}
                            >
                                {r}
                            </button>
                        ))}
                    </div>

                    <div className="gp-seg" role="group" aria-label="Graphics preset">
                        {presetsForResolution.map((s) => (
                            <button
                                key={s.preset}
                                type="button"
                                className={s.preset === preset ? "is-on" : ""}
                                aria-pressed={s.preset === preset}
                                onClick={() => setPreset(s.preset)}
                            >
                                {s.preset}
                            </button>
                        ))}
                    </div>
                </div>

                {headline && (
                    <div className="gp-summary" aria-live="polite">
                        <div className="gp-avg">
                            <strong>{headline.fps}</strong>
                            <span>{headline.metric === "average" ? "avg FPS" : "1% low FPS"}</span>
                        </div>
                        <div className="gp-summary-text">
                            <p>
                                {resolution} · {preset}
                                {current.games.length > 0
                                    ? ` · ${current.games.length} game${current.games.length === 1 ? "" : "s"}`
                                    : " · test-suite average"}
                            </p>
                            <div className="gp-tags">
                                {isRecommended && <span className="gp-tag is-rec">Recommended for this build</span>}
                                <span className={`gp-tag ${current.approxCount === 0 ? "is-exact" : "is-approx"}`}>
                                    {matchText}
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                <div className="gp-grid">
                    {entries.map((entry) => (
                        <ResultCard key={`${entry.scope}-${entry.game}`} entry={entry} scaleMax={scaleMax} />
                    ))}
                </div>

                {current.games.length === 0 && current.suite && (
                    <p className="gp-missing">Per-game results aren't available for this graphics card yet.</p>
                )}
                {current.missing.length > 0 && (
                    <p className="gp-missing">No data yet for {current.missing.join(", ")} on this graphics card.</p>
                )}
                {current.approxCount > 0 && (
                    <p className="gp-missing">
                        Your processor may change these numbers, especially at 1080p where the processor matters most.
                    </p>
                )}

                <p className="gp-foot">
                    Results come from published reviews. Your FPS can differ with drivers, game updates and
                    settings. The marker lines show 60 and 144 FPS.
                </p>
            </>
        );
    }

    return (
        <section className="bp-block gp" aria-labelledby="gp-title">
            <div className="gp-head">
                <h2 id="gp-title">Gaming performance</h2>
                <p className="gp-sub">
                    {state.status === "ready" && data?.gpuModel
                        ? `Real benchmark results for the ${data.gpuModel}, with the source shown on every result.`
                        : "Real benchmark results for your graphics card, not an estimate from price."}
                </p>
            </div>
            {body}
        </section>
    );
}

export default GamingPerformance;
