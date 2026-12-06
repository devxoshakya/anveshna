import { ContinueStage } from "../../stages/ContinueStage";

export function ContinueTile() {
  return (
    <>
      <div className="lp-tile__copy">
        <div className="lp-tile__top">
          <h3 className="lp-tile__title">Keep your place.</h3>
          <span className="lp-tile__status">
            <i aria-hidden />
            Synced
          </span>
        </div>
        <p className="lp-tile__body">
          Close the laptop. Pick up on the TV, the phone, or the tablet.
        </p>
      </div>
      <div className="lp-tile__stage" aria-hidden inert>
        <ContinueStage />
      </div>
    </>
  );
}
