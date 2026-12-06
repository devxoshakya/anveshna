export function MetricsTile() {
  return (
    <>
      <div className="lp-tile__top">
        <h3 className="lp-tile__title">Quietly growing.</h3>
        <span className="lp-metrics__live">
          <i aria-hidden />
          Public beta
        </span>
      </div>
      <div className="lp-metrics__numbers">
        <div>
          <strong>8K+</strong>
          <span>unique visitors</span>
        </div>
        <div>
          <strong>30K+</strong>
          <span>views</span>
        </div>
        <div>
          <strong>
            44<span>m</span>
          </strong>
          <span>avg. session</span>
        </div>
      </div>
      <div className="lp-metrics__chart" aria-hidden>
        <div className="lp-metrics__chart-top">
          <span>Visitors</span>
          <span>Daily</span>
        </div>
        <svg viewBox="0 0 320 110" preserveAspectRatio="none">
          <defs>
            <linearGradient id="lp-count-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity=".22" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            className="lp-metrics__grid"
            d="M0 24 H320 M0 54 H320 M0 84 H320"
            fill="none"
            stroke="currentColor"
            strokeOpacity=".12"
            strokeDasharray="2 4"
          />
          <path
            d="M0 92 C18 88 25 81 42 83 S66 69 84 72 S110 52 130 57 S158 42 176 47 S204 31 222 36 S250 22 268 27 S296 14 320 18 V110 H0 Z"
            fill="url(#lp-count-fill)"
          />
          <path
            d="M0 92 C18 88 25 81 42 83 S66 69 84 72 S110 52 130 57 S158 42 176 47 S204 31 222 36 S250 22 268 27 S296 14 320 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="320" cy="18" r="2.6" fill="currentColor" />
        </svg>
        <div className="lp-metrics__axis">
          <span>Nov 1</span>
          <span>Nov 15</span>
          <span>Nov 30</span>
        </div>
      </div>
      <p className="lp-metrics__note">Our own analytics, last 30 days.</p>
    </>
  );
}
