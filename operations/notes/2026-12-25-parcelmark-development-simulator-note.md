# ParcelMark (formerly EstateScout) Product Note: AI Land Development Scenario Simulator

- **Date:** December 25, 2026 (9:11 PM EST)
- **Venture:** ParcelMark (formerly EstateScout)
- **Source:** Instagram Reel by Net Operating Intelligence (`@noi.cre`), posted Dec 24, 2026
- **URL:** https://www.instagram.com/noi.cre/reel/DhV0zrUyfYr/

## Core Concept Captured
- Run multi-scenario development simulations (e.g., 100 configurations) on a single parcel of land instead of evaluating one static pro forma.
- Compare tradeoffs across:
  1. Building layouts and unit counts / unit mix
  2. Construction cost curves (including cost-cliff thresholds like podium/structured parking or building type jumps)
  3. Parking configurations and zoning ratios
  4. Projected rental income, NOI, and total development profit
- Key insight highlighted in the reel: **more units do not always mean more profit.** In the example modeled, a layout with **8 fewer apartments** generated **$4 million more in projected development profit** by optimizing layout, parking, and construction cost against rent yield.

## Relevance to ParcelMark
- Strong candidate feature for ParcelMark's parcel underwriting and highest-and-best-use analysis:
  - Given a parcel's zoning, lot geometry, and local rent/cost comps, automatically sweep feasible massing, parking, and unit-mix scenarios.
  - Rank configurations by **projected development profit, yield-on-cost, and IRR**, explicitly surfacing "fewer units, higher profit" sweet spots where avoiding a parking or construction-type cliff beats maxing out unit count.
- **Technical caution (verify before building):** Treat the reel's "$4M more profit" claim as a concept demo, not a verified real-world pro forma. Real value requires deterministic local cost/zoning math under the hood (not raw LLM arithmetic), with AI generating and explaining the candidate configurations.
