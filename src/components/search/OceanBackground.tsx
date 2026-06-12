export function OceanBackground() {
  return (
    <div className="ocean-background" aria-hidden="true">
      <svg className="ocean-background__svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 24 150 28" preserveAspectRatio="none" shapeRendering="auto">
        <defs>
          <path id="gentle-wave" d="M-160 44c30 0 58-18 88-18s58 18 88 18 58-18 88-18 58 18 88 18v44h-352z" />
        </defs>
        <g className="ocean-background__waves">
          <use href="#gentle-wave" x="48" y="0" fill="rgba(255,255,255,0.03)" />
          <use href="#gentle-wave" x="48" y="3" fill="rgba(255,255,255,0.05)" />
          <use href="#gentle-wave" x="48" y="5" fill="rgba(255,255,255,0.02)" />
          <use href="#gentle-wave" x="48" y="7" fill="rgba(255,255,255,0.08)" />
        </g>
      </svg>
    </div>
  );
}
