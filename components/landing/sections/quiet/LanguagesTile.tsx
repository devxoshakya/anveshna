const LANGUAGES = [
  "EN",
  "JP",
  "ES",
  "FR",
  "DE",
  "PT",
  "IT",
  "HI",
  "KO",
  "ZH",
  "AR",
  "PL",
];

export function LanguagesTile() {
  return (
    <>
      <h3 className="lp-languages__title">
        <span className="lp-languages__number">12</span>
        <span className="lp-languages__label">languages, timed by hand.</span>
      </h3>
      <div className="lp-languages__sample">
        <span className="lp-languages__sample-jp" lang="ja">
          物語は、ゆっくりと。
        </span>
        <span className="lp-languages__sample-en">
          Some stories take their time.
        </span>
      </div>
      <div className="lp-languages__chips">
        {LANGUAGES.map((code) => (
          <span key={code}>{code}</span>
        ))}
      </div>
      <p className="lp-tile__body">No auto-translate. Every line checked.</p>
    </>
  );
}
