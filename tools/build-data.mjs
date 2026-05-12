import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const sourceDir = "C:/tmp";
const outputDir = "data";
const outputPath = join(outputDir, "ratio-data.js");
const accessedOn = "2026-05-12";

const companies = [
  { ticker: "AAPL", industry: "Technology", segment: "Consumer electronics" },
  { ticker: "MSFT", industry: "Technology", segment: "Software and cloud" },
  { ticker: "NVDA", industry: "Technology", segment: "Semiconductors" },
  { ticker: "CRM", industry: "Technology", segment: "Enterprise software" },
  { ticker: "ORCL", industry: "Technology", segment: "Enterprise software" },
  { ticker: "ADBE", industry: "Technology", segment: "Creative software" },
  { ticker: "WMT", industry: "Retail", segment: "Mass retail" },
  { ticker: "COST", industry: "Retail", segment: "Warehouse retail" },
  { ticker: "TGT", industry: "Retail", segment: "Mass retail" },
  { ticker: "HD", industry: "Retail", segment: "Home improvement" },
  { ticker: "LOW", industry: "Retail", segment: "Home improvement" },
  { ticker: "M", industry: "Retail", segment: "Department stores" },
  { ticker: "DHI", industry: "Construction", segment: "Homebuilding" },
  { ticker: "LEN", industry: "Construction", segment: "Homebuilding" },
  { ticker: "PHM", industry: "Construction", segment: "Homebuilding" },
  { ticker: "TOL", industry: "Construction", segment: "Homebuilding" },
  { ticker: "CAT", industry: "Industrial", segment: "Heavy equipment" },
  { ticker: "DE", industry: "Industrial", segment: "Agricultural equipment" },
  { ticker: "HON", industry: "Industrial", segment: "Industrial technology" },
  { ticker: "GE", industry: "Industrial", segment: "Aerospace and power" },
  { ticker: "XOM", industry: "Energy", segment: "Integrated oil and gas" },
  { ticker: "CVX", industry: "Energy", segment: "Integrated oil and gas" },
  { ticker: "SLB", industry: "Energy", segment: "Oilfield services" },
  { ticker: "TSLA", industry: "Automotive", segment: "Electric vehicles" },
  { ticker: "GM", industry: "Automotive", segment: "Automakers" },
  { ticker: "F", industry: "Automotive", segment: "Automakers" },
  { ticker: "NKE", industry: "Consumer Brands", segment: "Apparel and footwear" },
  { ticker: "MCD", industry: "Consumer Brands", segment: "Restaurants" },
  { ticker: "SBUX", industry: "Consumer Brands", segment: "Restaurants" },
  { ticker: "LULU", industry: "Consumer Brands", segment: "Apparel and footwear" },
  { ticker: "JNJ", industry: "Healthcare", segment: "Pharma and devices" },
  { ticker: "PFE", industry: "Healthcare", segment: "Pharmaceuticals" },
  { ticker: "MRK", industry: "Healthcare", segment: "Pharmaceuticals" },
  { ticker: "ABBV", industry: "Healthcare", segment: "Biopharma" },
  { ticker: "UNH", industry: "Healthcare", segment: "Health insurance" },
  { ticker: "DAL", industry: "Travel", segment: "Airlines" },
  { ticker: "UAL", industry: "Travel", segment: "Airlines" },
  { ticker: "LUV", industry: "Travel", segment: "Airlines" },
  { ticker: "MAR", industry: "Travel", segment: "Hotels" },
  { ticker: "HLT", industry: "Travel", segment: "Hotels" },
  { ticker: "NEE", industry: "Utilities", segment: "Electric utilities" },
  { ticker: "SO", industry: "Utilities", segment: "Electric utilities" },
  { ticker: "DUK", industry: "Utilities", segment: "Electric utilities" },
];

const metricDefinitions = [
  {
    id: "quickRatio",
    sourceId: "quickRatio",
    label: "Quick Ratio",
    shortLabel: "Quick",
    aliases: ["Acid Test"],
    format: "number",
    group: "Liquidity",
    goodDirection: "higher",
    formula: "(Cash + marketable securities + receivables) / current liabilities",
    intuition:
      "How much near-cash coverage a company has for short-term bills, excluding inventory.",
  },
  {
    id: "currentRatio",
    sourceId: "currentRatio",
    label: "Current Ratio",
    shortLabel: "Current",
    format: "number",
    group: "Liquidity",
    goodDirection: "higher",
    formula: "Current assets / current liabilities",
    intuition:
      "A broader working-capital cushion. Retailers can look low because they turn inventory and pay suppliers quickly.",
  },
  {
    id: "debtEquity",
    sourceId: "debtEquity",
    label: "Debt / Equity",
    shortLabel: "D/E",
    format: "number",
    group: "Leverage",
    goodDirection: "lower",
    formula: "Total debt / book equity",
    intuition:
      "How much borrowing sits on top of each dollar of shareholder book value.",
  },
  {
    id: "debtEbitda",
    sourceId: "debtEbitda",
    label: "Debt / EBITDA",
    shortLabel: "Debt/EBITDA",
    format: "number",
    group: "Leverage",
    goodDirection: "lower",
    formula: "Total debt / EBITDA",
    intuition:
      "A rough sense of how many years of operating cash earnings would cover debt.",
  },
  {
    id: "grossMargin",
    sourceId: "grossMargin",
    label: "Gross Margin",
    shortLabel: "Gross",
    format: "percent",
    group: "Profitability",
    goodDirection: "higher",
    formula: "Gross profit / revenue",
    intuition:
      "The markup left after direct product or service costs. Software often towers over retail here.",
  },
  {
    id: "operatingMargin",
    sourceId: "operatingMargin",
    label: "Operating Margin",
    shortLabel: "Operating",
    format: "percent",
    group: "Profitability",
    goodDirection: "higher",
    formula: "Operating income / revenue",
    intuition:
      "How much revenue remains after running the business, before financing and taxes.",
  },
  {
    id: "profitMargin",
    sourceId: "profitMargin",
    label: "Net Profit Margin",
    shortLabel: "Net",
    format: "percent",
    group: "Profitability",
    goodDirection: "higher",
    formula: "Net income / revenue",
    intuition:
      "The final percentage of sales that turns into profit after all expenses.",
  },
  {
    id: "roa",
    sourceId: "roa",
    label: "Return on Assets",
    shortLabel: "ROA",
    format: "percent",
    group: "Returns",
    goodDirection: "higher",
    formula: "Net income / total assets",
    intuition:
      "How efficiently the asset base produces profit. Asset-heavy industries usually look lower.",
  },
  {
    id: "roe",
    sourceId: "roe",
    label: "Return on Equity",
    shortLabel: "ROE",
    format: "percent",
    group: "Returns",
    goodDirection: "higher",
    formula: "Net income / book equity",
    intuition:
      "Profit earned on shareholder book value. Leverage and buybacks can make it extreme.",
  },
  {
    id: "assetTurnover",
    sourceId: "assetturnover",
    label: "Asset Turnover",
    shortLabel: "Asset turns",
    format: "number",
    group: "Efficiency",
    goodDirection: "higher",
    formula: "Revenue / average assets",
    intuition:
      "How many dollars of sales the asset base generates. Low-margin retailers often shine here.",
  },
  {
    id: "inventoryTurnover",
    sourceId: "inventoryturnover",
    label: "Inventory Turnover",
    shortLabel: "Inventory turns",
    format: "number",
    group: "Efficiency",
    goodDirection: "higher",
    formula: "Cost of goods sold / average inventory",
    intuition:
      "How quickly inventory is sold and replenished. Service-heavy companies may have little or no inventory.",
  },
  {
    id: "pe",
    sourceId: "pe",
    label: "P/E Ratio",
    shortLabel: "P/E",
    format: "number",
    group: "Market",
    goodDirection: "contextual",
    formula: "Market price / earnings per share",
    intuition:
      "How much investors pay for each dollar of earnings. It blends profitability, growth expectations, and market mood.",
  },
  {
    id: "ps",
    sourceId: "ps",
    label: "Price / Sales",
    shortLabel: "P/S",
    format: "number",
    group: "Market",
    goodDirection: "contextual",
    formula: "Market capitalization / revenue",
    intuition:
      "How much investors pay for each dollar of revenue. Useful when margins differ dramatically.",
  },
  {
    id: "pb",
    sourceId: "pb",
    label: "Price / Book",
    shortLabel: "P/B",
    format: "number",
    group: "Market",
    goodDirection: "contextual",
    formula: "Market capitalization / book equity",
    intuition:
      "How much the market values the company relative to accounting book value.",
  },
];

const snapshotDefinitions = [
  { id: "marketCap", sourceId: "marketcap", label: "Market Cap", format: "money" },
  { id: "revenue", sourceId: "revenue", label: "Revenue", format: "money" },
  { id: "netIncome", sourceId: "netinc", label: "Net Income", format: "money" },
  { id: "totalCash", sourceId: "totalcash", label: "Cash", format: "money" },
  { id: "debt", sourceId: "debt", label: "Debt", format: "money" },
  { id: "equity", sourceId: "equity", label: "Equity", format: "money" },
  { id: "workingCapital", sourceId: "workingcapital", label: "Working Capital", format: "money" },
  { id: "employees", sourceId: "employees", label: "Employees", format: "integer" },
];

function extractInfo(html, key) {
  const match = html.match(new RegExp(`${key}:"([^"]*)"`));
  return match?.[1] ?? "";
}

function extractMetric(html, sourceId) {
  const escapedId = sourceId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = html.match(
    new RegExp(`id:"${escapedId}",title:"[^"]+",value:"([^"]*)",hover:"([^"]*)"`)
  );

  if (!match) return null;
  const raw = match[2] || match[1];
  return parseMetricValue(raw);
}

function parseMetricValue(raw) {
  if (!raw || raw === "n/a") return null;

  const cleaned = raw.replace(/\$/g, "").replace(/,/g, "").trim();
  const isPercent = cleaned.endsWith("%");
  const numeric = Number(cleaned.replace(/%/g, ""));

  if (!Number.isFinite(numeric)) return null;
  return isPercent ? round(numeric, 3) : round(numeric, 3);
}

function round(value, decimals) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

const records = companies.map((company) => {
  const file = join(sourceDir, `stock-${company.ticker.toLowerCase()}.html`);
  const html = readFileSync(file, "utf8");
  const ratios = {};
  const snapshot = {};

  for (const metric of metricDefinitions) {
    const value = extractMetric(html, metric.sourceId);
    if (value !== null) ratios[metric.id] = value;
  }

  for (const metric of snapshotDefinitions) {
    const value = extractMetric(html, metric.sourceId);
    if (value !== null) snapshot[metric.id] = value;
  }

  return {
    ticker: company.ticker,
    name: extractInfo(html, "nameFull") || extractInfo(html, "name") || company.ticker,
    industry: company.industry,
    segment: company.segment,
    ratios,
    snapshot,
    sourceUrl: `https://stockanalysis.com/stocks/${company.ticker.toLowerCase()}/statistics/`,
  };
});

const dataset = {
  meta: {
    title: "Exploring Ratios",
    description:
      "Static teaching dataset of public company ratios across industries.",
    accessedOn,
    source:
      "Values were extracted from StockAnalysis.com statistics pages, which aggregate public company financial and market data.",
    sourceUrl: "https://stockanalysis.com/",
    caveat:
      "Use as an educational snapshot, not investment advice. Definitions and exact timing can vary by provider.",
  },
  metrics: metricDefinitions.map(({ sourceId, ...metric }) => metric),
  snapshotMetrics: snapshotDefinitions.map(({ sourceId, ...metric }) => metric),
  companies: records,
};

mkdirSync(outputDir, { recursive: true });
writeFileSync(
  outputPath,
  `window.RATIO_DATA = ${JSON.stringify(dataset, null, 2)};\n`,
  "utf8"
);

console.log(`Wrote ${records.length} companies to ${outputPath}`);
