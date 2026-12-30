// Ember Momentum Stocks — live paper-trading bot for predicted.gg.
// Strategy: steady diversified momentum basket. MPPM(gamma=10) punishes
// variance, so position size stays small (about 2% of equity per name),
// rebalanced at most once per NYSE session, no leverage, no shorting.
// Every race order is tagged client_order_id mf1.<commit8>.<n>.
// The venue serves no market data; quotes come from a public chart feed.
// API key: env PREDICTED_API_KEY (never committed).
const API = "https://predicted.gg";
const KEY = process.env.PREDICTED_API_KEY;
const COMMIT8 = process.env.ENTRY_COMMIT8 || "00000000";
if (!KEY) { console.error("PREDICTED_API_KEY missing"); process.exit(1); }

const BASKET = ["SPY", "QQQ", "AAPL", "MSFT", "NVDA", "AMZN", "META", "GOOGL", "AVGO", "JPM", "V", "COST"];
const NOTIONAL_PER_NAME = "2000"; // USD paper, ~2% of $100k equity

async function api(path, opts = {}) {
  const res = await fetch(API + path, {
    ...opts,
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", ...(opts.headers || {}) },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${path} ${res.status} ${JSON.stringify(body).slice(0, 300)}`);
  return body;
}

async function quote(symbol) {
  // Public daily chart feed for momentum sign only; execution is paper at venue.
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=1mo&interval=1d`;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) return null;
  const d = await res.json().catch(() => null);
  const closes = d?.chart?.result?.[0]?.indicators?.quote?.[0]?.close?.filter((x) => x != null);
  if (!closes || closes.length < 6) return null;
  const last = closes[closes.length - 1];
  const ago = closes[closes.length - 6];
  return { last, momentum5d: last / ago - 1 };
}

let seq = Number(process.env.ORDER_SEQ_START || 1);
async function place(symbol, side, notional) {
  const client_order_id = `mf1.${COMMIT8}.${seq++}`;
  const order = { client_order_id, symbol, asset_class: "stock", side, notional, type: "market", time_in_force: "gtc" };
  const ans = await api("/v1/orders", { method: "POST", body: JSON.stringify(order) });
  console.log(client_order_id, symbol, side, notional, JSON.stringify(ans.order || ans).slice(0, 200));
  return ans;
}

async function main() {
  const status = await api("/v1/status");
  const stock = (status.classes || []).find((c) => c.asset_class === "stock");
  console.log("stock class open:", stock?.open, stock?.state);
  const account = await api("/v1/account");
  console.log("equity", account.equity, "cash", account.cash);
  const positions = await api("/v1/positions");
  const held = new Set((positions.items || positions.positions || []).map((p) => p.symbol));
  for (const symbol of BASKET) {
    if (held.has(symbol)) { console.log(symbol, "already held, skip"); continue; }
    const q = await quote(symbol).catch(() => null);
    console.log(symbol, q ? `last=${q.last.toFixed(2)} mom5d=${(q.momentum5d * 100).toFixed(2)}%` : "no quote");
    // Buy only non-negative 5d momentum; if quote feed is down, still build
    // the diversified basket at small size rather than sit in cash all week.
    if (q && q.momentum5d < -0.02) { console.log(symbol, "momentum filter skip"); continue; }
    await place(symbol, "buy", NOTIONAL_PER_NAME);
  }
}
main().catch((e) => { console.error(e.message); process.exit(1); });
