import { POWER, MAX_SHARE, SPECS, TIERS, tierFor, inr } from '../data/homeData';

export function Hud({ budget, label }) {
  const tier = tierFor(budget);
  return (
    <div className="gz-hud" data-tier={tier.id}>
      <div className="gz-hud-top">
        <span>{label}</span>
        <b>{inr(budget)}</b>
      </div>
      <p className="gz-tier">{tier.name}</p>
      <div className="gz-target">
        <small>Performance target</small>
        <b>{tier.spec}</b>
      </div>
      <p className="gz-hud-blurb">{tier.blurb}</p>
      <ul className="gz-power">
        {POWER.map((r) => (
          <li key={r.label}>
            <span>{r.label}</span>
            <div className="gz-meter"><i style={{ width: `${(r.share / MAX_SHARE) * 100}%` }} /></div>
            <em>{inr((budget * r.share) / 100)}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Recommended specs for the tier the budget reaches ---------- */
export function SpecSheet({ budget }) {
  const tier = tierFor(budget);
  const spec = SPECS[tier.id];
  const next = TIERS[TIERS.indexOf(tier) + 1];

  return (
    <div className="gz-specs" data-tier={tier.id}>
      <div className="gz-specs-head">
        <h3>Recommended specs for {tier.name}</h3>
        <span>{tier.spec}</span>
      </div>

      <p className="gz-specs-plays">{spec.plays}</p>

      <dl className="gz-specs-list">
        {spec.parts.map((p) => (
          <div key={p.label}>
            <dt>{p.label}</dt>
            <dd>{p.value}</dd>
          </div>
        ))}
        <div>
          <dt>Pair with</dt>
          <dd>{spec.monitor} monitor</dd>
        </div>
      </dl>

      <p className="gz-specs-next">
        {next
          ? `${inr(next.min - budget)} more reaches ${next.name} (${next.spec}).`
          : 'You are at the top tier. Spend extra on the monitor and gadgets.'}
      </p>
      <p className="gz-specs-note">
        These are the spec classes to aim for. The exact models and prices come from our catalogue when you build.
      </p>
    </div>
  );
}
