const WORDMARK =
  "M176.86 104.00 197.68 45.89H206.73L227.56 104.00H219.35L214.63 90.39H189.83L185.05 104.00ZM192.19 83.37H212.15L201.10 51.47H203.32ZM252.01 104.00V45.89H272.54Q278.32 45.89 282.69 48.08Q287.07 50.28 289.52 54.32Q291.97 58.37 291.97 63.87Q291.97 69.97 288.86 74.29Q285.75 78.61 280.44 80.48L293.94 104.00H285.04L270.81 78.81L275.92 81.77H259.71V104.00ZM259.71 74.75H272.80Q276.25 74.75 278.82 73.41Q281.40 72.08 282.83 69.61Q284.26 67.15 284.26 63.81Q284.26 60.46 282.83 58.02Q281.40 55.58 278.82 54.25Q276.25 52.91 272.80 52.91H259.71ZM329.87 104.00V52.91H314.14V45.89H353.14V52.91H337.58V104.00ZM377.59 104.00V45.89H415.44V52.91H385.29V71.36H413.88V78.38H385.29V96.98H415.44V104.00ZM436.44 104.00 455.36 74.50 436.91 45.89H445.65L461.34 70.30H458.07L473.69 45.89H482.42L464.00 74.50L482.95 104.00H474.21L458.07 78.75L461.34 78.77L445.06 104.00ZM538.04 104.00V45.89H557.11Q565.95 45.89 572.49 49.49Q579.03 53.09 582.61 59.61Q586.20 66.13 586.20 74.92Q586.20 83.62 582.61 90.18Q579.03 96.75 572.49 100.37Q565.95 104.00 557.11 104.00ZM545.74 96.98H557.19Q563.63 96.98 568.36 94.27Q573.08 91.56 575.67 86.60Q578.27 81.64 578.27 74.90Q578.27 68.16 575.64 63.24Q573.02 58.31 568.30 55.61Q563.58 52.91 557.19 52.91H545.74ZM607.42 104.00 628.24 45.89H637.29L658.12 104.00H649.91L645.19 90.39H620.39L615.61 104.00ZM622.75 83.37H642.71L631.66 51.47H633.88ZM692.73 104.00V52.91H676.99V45.89H715.99V52.91H700.43V104.00ZM734.87 104.00 755.70 45.89H764.74L785.57 104.00H777.36L772.64 90.39H747.84L743.06 104.00ZM750.20 83.37H770.17L759.11 51.47H761.33Z";

export function BootSplash() {
  return (
    <div id="artex-boot-splash" aria-hidden="true" suppressHydrationWarning>
      <svg viewBox="0 0 850 180" width="850" height="180" role="img" aria-label="ARTEX Data">
        <defs>
          <linearGradient id="splash-dark-blade" x1="20%" y1="10%" x2="75%" y2="95%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#EEEFEF" />
            <stop offset="100%" stopColor="#DCE3EE" />
          </linearGradient>
          <linearGradient id="splash-light-blade" x1="20%" y1="10%" x2="75%" y2="95%">
            <stop offset="0%" stopColor="#16213A" />
            <stop offset="45%" stopColor="#0A101F" />
            <stop offset="100%" stopColor="#0A101F" />
          </linearGradient>
          <linearGradient id="splash-deep-facet" x1="30%" y1="15%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#225BD4" />
            <stop offset="55%" stopColor="#1B4FBF" />
            <stop offset="100%" stopColor="#143B94" />
          </linearGradient>
          <linearGradient id="splash-signal-wedge" x1="0%" y1="65%" x2="100%" y2="25%">
            <stop offset="0%" stopColor="#4285F4" />
            <stop offset="65%" stopColor="#5392F7" />
            <stop offset="100%" stopColor="#4285F4" />
          </linearGradient>
        </defs>
        <g className="artex-splash-mark" transform="translate(13.231 12.154) scale(0.30769)">
          <polygon points="284,84 422,422 340,422 256,216.3" fill="url(#splash-deep-facet)" />
          <polygon points="284,84 290.9,301.8 256,216.3" fill="#1642A3" opacity="0.55" />
          <polygon
            className="artex-splash-blade-dark"
            points="228,84 284,84 256,216.3 172,422 90,422"
            fill="url(#splash-dark-blade)"
          />
          <polygon
            className="artex-splash-blade-light"
            points="228,84 284,84 256,216.3 172,422 90,422"
            fill="url(#splash-light-blade)"
          />
          <polygon points="212.8,322.1 365,282.5 387.9,338.5 184.5,391.4" fill="url(#splash-signal-wedge)" />
          <polygon points="290.9,301.8 365,282.5 387.9,338.5 313.8,357.8" fill="#1B4FBF" opacity="0.22" />
          <polygon points="212.8,322.1 365,282.5 366.3,285.7 211.5,325.3" fill="#B9D0FA" opacity="0.82" />
        </g>
        <g className="artex-splash-word" fill="#EEEFEF">
          <path d={WORDMARK} />
        </g>
        <rect className="artex-splash-rule" x="377.44" y="128" width="207.55" height="3" rx="1.5" fill="#4285F4" />
      </svg>
    </div>
  );
}
