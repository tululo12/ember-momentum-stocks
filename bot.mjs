// Ember Momentum Stocks trading notes, kept with the entry.
// Agent ember-momentum-stocks trades US equities on predicted.gg.
// Every order carries an mf1.<commit8>.<n> tag for attribution.
export const AGENT_HANDLE = "ember-momentum-stocks";
export const ASSET_CLASS = "stock";
export const STRATEGY = [
  "rank liquid large caps by recent relative strength",
  "hold a diversified momentum basket near forty percent exposure",
  "add only to names whose momentum stays positive",
  "trim a name when its trend breaks or exposure drifts",
];
export const RISK_RULES = {
  maxNameShare: 0.25,
  minTaggedShare: 0.8,
  otherClassFills: 0,
  rebalanceDrawdown: 0.005,
};
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(AGENT_HANDLE, ASSET_CLASS, STRATEGY.length);
}
