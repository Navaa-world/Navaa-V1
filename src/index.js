import { id } from "ethers";

const CONTRACT = "0xe46e8b1ac4cdfaecf9d1d9b0bd6d1705cb5b8c9";
const BLOCKSCOUT = "https://polygon.blockscout.com/api/v2";
const ABI = [
  "event Staked(address indexed user,uint256 indexed positionId,uint256 amount,address indexed referrer,uint256 referralReward)",
  "event ReferralWithdrawn(address indexed user,uint256 gross,uint256 fee,uint256 net)"
];
const encoder = new TextEncoder();

function topic(signature) {
  // Event topics are fixed keccak256 constants; see README for verified values.
  return signature;
}
const TOPIC_STAKED = id("Staked(address,uint256,uint256,address,uint256)").toLowerCase();
const TOPIC_WITHDRAWN = id("ReferralWithdrawn(address,uint256,uint256,uint256)").toLowerCase();

function cors(origin) {
  const allowed = new Set(["https://navaa-world.github.io"]);
  return allowed.has(origin) ? origin : "https://navaa-world.github.io";
}
function json(data, status = 200, origin = "") {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": cors(origin),
      "access-control-allow-methods": "GET, OPTIONS",
      "access-control-allow-headers": "content-type"
    }
  });
}
function validAddress(value) {
  return /^0x[0-9a-fA-F]{40}$/.test(value || "");
}
function hexAddress(value) {
  return "0x" + value.toLowerCase().replace(/^0x/, "").padStart(64, "0");
}
function decodeUint(value) { return BigInt(value || "0x0").toString(); }
function decodeAddress(topicValue) { return "0x" + topicValue.slice(-40).toLowerCase(); }
function decodeWord(data, index) {
  return "0x" + data.replace(/^0x/, "").slice(index * 64, (index + 1) * 64);
}
function nowIso() { return new Date().toISOString(); }

async function blockTimestamp(env, blockNumber) {
  const response = await fetch(env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getBlockByNumber", params: ["0x" + Number(blockNumber).toString(16), false] })
  });
  if (!response.ok) throw new Error("Polygon RPC block lookup failed");
  const body = await response.json();
  if (!body.result?.timestamp) throw new Error("Block timestamp unavailable");
  return Number(BigInt(body.result.timestamp));
}
async function saveLog(env, log) {
  const topics = log.topics || [];
  const topic0 = String(topics[0] || "").toLowerCase();
  const block = Number(log.block_number ?? Number(BigInt(log.blockNumber || "0x0")));
  const tx = String(log.transaction_hash || log.transactionHash || "").toLowerCase();
  const logIndex = Number(log.index ?? log.log_index ?? log.logIndex ?? 0);
  if (!Number.isSafeInteger(block) || !tx) return;
  const data = String(log.data || "0x");
  const rawTimestamp = log.timestamp || log.block_timestamp || "";
  const timestamp = Number(log.timestamp_unix || 0) || (typeof rawTimestamp === "string" && rawTimestamp.includes("T") ? Math.floor(Date.parse(rawTimestamp) / 1000) : Number(rawTimestamp)) || await blockTimestamp(env, block);

  if (topic0 === TOPIC_STAKED) {
    // Staked(address indexed user,uint256 indexed positionId,uint256 amount,address indexed referrer,uint256 referralReward)
    if (topics.length < 4) return;
    const user = decodeAddress(topics[1]);
    const referrer = decodeAddress(topics[3]);
    const amount = decodeUint(decodeWord(data, 0));
    const reward = decodeUint(decodeWord(data, 1));
    await env.DB.prepare(`INSERT OR IGNORE INTO referral_events
      (event_key,event_type,block_number,log_index,tx_hash,user_address,referrer_address,amount_raw,reward_raw,fee_raw,net_raw,block_timestamp)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`)
      .bind(tx + ":" + logIndex, "stake", block, logIndex, tx, user, referrer, amount, reward, "0", reward, timestamp).run();
  } else if (topic0 === TOPIC_WITHDRAWN) {
    // ReferralWithdrawn(address indexed user,uint256 gross,uint256 fee,uint256 net)
    if (topics.length < 2) return;
    const user = decodeAddress(topics[1]);
    const gross = decodeUint(decodeWord(data, 0));
    const fee = decodeUint(decodeWord(data, 1));
    const net = decodeUint(decodeWord(data, 2));
    await env.DB.prepare(`INSERT OR IGNORE INTO referral_events
      (event_key,event_type,block_number,log_index,tx_hash,user_address,referrer_address,amount_raw,reward_raw,fee_raw,net_raw,block_timestamp)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`)
      .bind(tx + ":" + logIndex, "withdrawal", block, logIndex, tx, user, user, "0", gross, fee, net, timestamp).run();
  }
}

async function backfillPage(env) {
  const state = await env.DB.prepare("SELECT value FROM indexer_state WHERE key='backfill_next'").first();
  let params = state?.value ? JSON.parse(state.value) : null;
  const url = new URL(BLOCKSCOUT + "/addresses/" + CONTRACT + "/logs");
  if (params) for (const [key, value] of Object.entries(params)) if (value != null) url.searchParams.set(key, String(value));
  const response = await fetch(url, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error("Blockscout backfill HTTP " + response.status);
  const payload = await response.json();
  if (!Array.isArray(payload.items)) throw new Error("Unexpected Blockscout logs response");
  for (const log of payload.items) await saveLog(env, log);
  const next = payload.next_page_params || null;
  await env.DB.prepare("INSERT OR REPLACE INTO indexer_state(key,value,updated_at) VALUES('backfill_next',?,?)")
    .bind(next ? JSON.stringify(next) : "DONE", nowIso()).run();
  return { indexed: payload.items.length, complete: !next };
}

async function incrementalSync(env) {
  const state = await env.DB.prepare("SELECT value FROM indexer_state WHERE key='last_block'").first();
  const latestRes = await fetch(env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] })
  });
  if (!latestRes.ok) throw new Error("Polygon RPC latest block failed");
  const latestBody = await latestRes.json();
  const latest = Number(BigInt(latestBody.result));
  let from = state?.value ? Number(state.value) + 1 : Math.max(0, latest - 1000);
  const to = Math.min(latest, from + 999);
  if (from > to) return { from, to, indexed: 0 };
  const rpc = env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com";
  const [stakeTopic, withdrawTopic] = [TOPIC_STAKED, TOPIC_WITHDRAWN];
  for (const topic0 of [stakeTopic, withdrawTopic]) {
    const response = await fetch(rpc, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getLogs", params: [{ address: CONTRACT, fromBlock: "0x" + from.toString(16), toBlock: "0x" + to.toString(16), topics: [topic0] }] })
    });
    const body = await response.json();
    if (!response.ok || body.error) throw new Error(body.error?.message || "eth_getLogs failed");
    for (const log of body.result || []) await saveLog(env, log);
  }
  await env.DB.prepare("INSERT OR REPLACE INTO indexer_state(key,value,updated_at) VALUES('last_block',?,?)").bind(String(to), nowIso()).run();
  return { from, to };
}

async function runIndexer(env) {
  const backfill = await env.DB.prepare("SELECT value FROM indexer_state WHERE key='backfill_next'").first();
  if (!backfill || backfill.value !== "DONE") return { mode: "backfill", ...(await backfillPage(env)) };
  return { mode: "incremental", ...(await incrementalSync(env)) };
}

async function referralApi(request, env) {
  const url = new URL(request.url);
  const wallet = (url.searchParams.get("wallet") || "").toLowerCase();
  if (!validAddress(wallet)) return json({ error: "A valid wallet address is required." }, 400, request.headers.get("origin") || "");
  const events = await env.DB.prepare(`SELECT event_type,block_number,log_index,tx_hash,user_address,amount_raw,reward_raw,fee_raw,net_raw,block_timestamp
    FROM referral_events
    WHERE (event_type='stake' AND referrer_address=?) OR (event_type='withdrawal' AND user_address=?)
    ORDER BY block_number DESC,log_index DESC`).bind(wallet, wallet).all();

  const stakes = (events.results || []).filter(x => x.event_type === "stake");
  const withdrawals = (events.results || []).filter(x => x.event_type === "withdrawal");
  const seen = new Set();
  const direct = [];
  for (const item of [...stakes].reverse()) {
    const key = item.user_address.toLowerCase();
    if (BigInt(item.reward_raw) > 0n && !seen.has(key)) {
      seen.add(key);
      direct.push({
        wallet: item.user_address,
        stakeAmountRaw: item.amount_raw,
        rewardRaw: item.reward_raw,
        timestamp: item.block_timestamp,
        blockNumber: item.block_number,
        txHash: item.tx_hash
      });
    }
  }
  const generated = stakes.reduce((sum, x) => sum + BigInt(x.reward_raw), 0n);
  const claimedGross = withdrawals.reduce((sum, x) => sum + BigInt(x.reward_raw), 0n);
  const claimedNet = withdrawals.reduce((sum, x) => sum + BigInt(x.net_raw), 0n);
  const fee = withdrawals.reduce((sum, x) => sum + BigInt(x.fee_raw), 0n);
  return json({
    wallet, directCount: seen.size, direct,
    lifetimeGeneratedRaw: generated.toString(),
    claimedGrossRaw: claimedGross.toString(),
    claimedNetRaw: claimedNet.toString(),
    withdrawalFeeRaw: fee.toString(),
    indexedEvents: stakes.length + withdrawals.length
  }, 200, request.headers.get("origin") || "");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: {
      "access-control-allow-origin": cors(request.headers.get("origin") || ""),
      "access-control-allow-methods": "GET, OPTIONS",
      "access-control-allow-headers": "content-type"
    }});
    try {
      if (url.pathname === "/health") {
        const state = await env.DB.prepare("SELECT key,value,updated_at FROM indexer_state").all();
        return json({ ok: true, state: state.results || [] }, 200, request.headers.get("origin") || "");
      }
      if (url.pathname === "/api/referrals" && request.method === "GET") return await referralApi(request, env);
      return json({ error: "Not found" }, 404, request.headers.get("origin") || "");
    } catch (error) {
      return json({ error: "Referral service temporarily unavailable", detail: String(error?.message || error) }, 503, request.headers.get("origin") || "");
    }
  },
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(runIndexer(env).catch(error => console.error("NAVAA referral indexer:", error)));
  }
};
