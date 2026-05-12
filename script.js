const DATA = window.RATIO_DATA;

const elements = {
  companyCount: document.querySelector("#company-count"),
  metricSelect: document.querySelector("#metric-select"),
  industrySelect: document.querySelector("#industry-select"),
  sortSelect: document.querySelector("#sort-select"),
  searchInput: document.querySelector("#search-input"),
  metricGroup: document.querySelector("#metric-group"),
  metricTitle: document.querySelector("#metric-title"),
  industryAverageLabel: document.querySelector("#industry-average-label"),
  industryAverage: document.querySelector("#industry-average"),
  allAverage: document.querySelector("#all-average"),
  sampleRange: document.querySelector("#sample-range"),
  metricFormula: document.querySelector("#metric-formula"),
  metricIntuition: document.querySelector("#metric-intuition"),
  teachingNote: document.querySelector("#teaching-note"),
  industryChart: document.querySelector("#industry-chart"),
  industryChartNote: document.querySelector("#industry-chart-note"),
  companyListKicker: document.querySelector("#company-list-kicker"),
  companyListTitle: document.querySelector("#company-list-title"),
  visibleCount: document.querySelector("#visible-count"),
  valueColumnLabel: document.querySelector("#value-column-label"),
  companyList: document.querySelector("#company-list"),
  companyIndustry: document.querySelector("#company-industry"),
  companyDetailTitle: document.querySelector("#company-detail-title"),
  snapshotGrid: document.querySelector("#snapshot-grid"),
  ratioGrid: document.querySelector("#ratio-grid"),
  companySource: document.querySelector("#company-source"),
  similarTitle: document.querySelector("#similar-title"),
  similarList: document.querySelector("#similar-list"),
  dataNoteCopy: document.querySelector("#data-note-copy"),
};

const state = {
  metricId: "quickRatio",
  industry: "All industries",
  sort: "desc",
  search: "",
  companyTicker: "",
};

const industries = [
  "All industries",
  ...Array.from(new Set(DATA.companies.map((company) => company.industry))).sort(),
];

function init() {
  elements.companyCount.textContent = DATA.companies.length;
  populateMetrics();
  populateIndustries();
  state.companyTicker = getCompaniesWithMetric(state.metricId)[0]?.ticker ?? "";
  bindEvents();
  render();
}

function populateMetrics() {
  const groups = Array.from(new Set(DATA.metrics.map((metric) => metric.group)));

  elements.metricSelect.innerHTML = groups
    .map((group) => {
      const options = DATA.metrics
        .filter((metric) => metric.group === group)
        .map((metric) => {
          const alias = metric.aliases?.length ? ` (${metric.aliases.join(", ")})` : "";
          return `<option value="${metric.id}">${metric.label}${alias}</option>`;
        })
        .join("");
      return `<optgroup label="${group}">${options}</optgroup>`;
    })
    .join("");

  elements.metricSelect.value = state.metricId;
}

function populateIndustries() {
  elements.industrySelect.innerHTML = industries
    .map((industry) => `<option value="${industry}">${industry}</option>`)
    .join("");
  elements.industrySelect.value = state.industry;
}

function bindEvents() {
  elements.metricSelect.addEventListener("change", (event) => {
    state.metricId = event.target.value;
    ensureSelectedCompanyHasMetric();
    render();
  });

  elements.industrySelect.addEventListener("change", (event) => {
    state.industry = event.target.value;
    const visible = getVisibleCompanies();
    if (!visible.some((company) => company.ticker === state.companyTicker)) {
      state.companyTicker = visible[0]?.ticker ?? getCompaniesWithMetric(state.metricId)[0]?.ticker ?? "";
    }
    render();
  });

  elements.sortSelect.addEventListener("change", (event) => {
    state.sort = event.target.value;
    render();
  });

  elements.searchInput.addEventListener("input", (event) => {
    state.search = event.target.value.trim().toLowerCase();
    render();
  });
}

function render() {
  const metric = getMetric(state.metricId);
  const visibleCompanies = getVisibleCompanies();
  const selectedCompany =
    DATA.companies.find((company) => company.ticker === state.companyTicker) ??
    visibleCompanies[0] ??
    getCompaniesWithMetric(state.metricId)[0];

  if (selectedCompany) state.companyTicker = selectedCompany.ticker;

  renderRatioLens(metric);
  renderIndustryChart(metric);
  renderCompanyList(metric, visibleCompanies);
  renderCompanyDetail(metric, selectedCompany);
  renderSimilarCompanies(metric, selectedCompany);
  renderDataNote();
}

function renderRatioLens(metric) {
  const allValues = valuesForMetric(state.metricId);
  const industryCompanies = companiesForIndustry(state.industry).filter(hasMetric(state.metricId));
  const industryValues = industryCompanies.map((company) => company.ratios[state.metricId]);
  const allAverage = average(allValues);
  const industryAverage = average(industryValues);
  const min = Math.min(...allValues);
  const max = Math.max(...allValues);
  const industryLabel =
    state.industry === "All industries" ? "All-company average" : `${state.industry} average`;
  const industryStats = getIndustryStats(metric.id);
  const highest = industryStats.at(-1);
  const lowest = industryStats[0];

  elements.metricGroup.textContent = metric.group;
  elements.metricTitle.textContent = metric.label;
  elements.industryAverageLabel.textContent = industryLabel;
  elements.industryAverage.textContent = formatValue(industryAverage, metric);
  elements.allAverage.textContent = formatValue(allAverage, metric);
  elements.sampleRange.textContent = `${formatValue(min, metric)} - ${formatValue(max, metric)}`;
  elements.metricFormula.textContent = metric.formula;
  elements.metricIntuition.textContent = metric.intuition;

  if (highest && lowest && highest.industry !== lowest.industry) {
    elements.teachingNote.textContent = `${highest.industry} sits highest in this sample at ${formatValue(
      highest.average,
      metric
    )}; ${lowest.industry} sits lowest at ${formatValue(lowest.average, metric)}. That spread is the point: the same ratio can mean very different things once the business model changes.`;
  } else {
    elements.teachingNote.textContent = "";
  }
}

function renderIndustryChart(metric) {
  const stats = getIndustryStats(metric.id);
  const averages = stats.map((item) => item.average);
  const min = Math.min(...averages);
  const max = Math.max(...averages);

  elements.industryChartNote.textContent = `${stats.length} industry averages`;
  elements.industryChart.innerHTML = stats
    .slice()
    .sort((a, b) => b.average - a.average)
    .map((item) => {
      const active = item.industry === state.industry;
      const position = normalize(item.average, min, max);
      return `
        <button class="industry-row${active ? " is-active" : ""}" type="button" data-industry="${escapeHtml(
          item.industry
        )}">
          <span class="industry-name">${item.industry}</span>
          <span class="mini-range" aria-hidden="true">
            <span class="mini-fill" style="width: ${position}%"></span>
          </span>
          <span class="industry-value">${formatValue(item.average, metric)}</span>
          <span class="industry-count">${item.count}</span>
        </button>
      `;
    })
    .join("");

  elements.industryChart.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.industry = button.dataset.industry;
      elements.industrySelect.value = state.industry;
      const visible = getVisibleCompanies();
      state.companyTicker = visible[0]?.ticker ?? state.companyTicker;
      render();
    });
  });
}

function renderCompanyList(metric, companies) {
  const allValues = valuesForMetric(metric.id);
  const min = Math.min(...allValues);
  const max = Math.max(...allValues);
  const title =
    state.industry === "All industries"
      ? `${metric.label} Across Companies`
      : `${metric.label} in ${state.industry}`;

  elements.companyListKicker.textContent = state.industry;
  elements.companyListTitle.textContent = title;
  elements.visibleCount.textContent = `${companies.length} shown`;
  elements.valueColumnLabel.textContent = metric.shortLabel;

  if (companies.length === 0) {
    elements.companyList.innerHTML = `<p class="empty-state">No companies match this filter.</p>`;
    return;
  }

  elements.companyList.innerHTML = companies
    .map((company) => {
      const value = company.ratios[metric.id];
      const position = normalize(value, min, max);
      const active = company.ticker === state.companyTicker;
      return `
        <button class="company-row${active ? " is-active" : ""}" type="button" data-ticker="${company.ticker}">
          <span class="company-name-block">
            <strong>${company.ticker}</strong>
            <span>${escapeHtml(company.name)}</span>
          </span>
          <span class="company-segment">${escapeHtml(company.segment)}</span>
          <span class="value-cell">
            <span class="value-track" aria-hidden="true">
              <span class="value-fill" style="width: ${position}%"></span>
            </span>
            <strong>${formatValue(value, metric)}</strong>
          </span>
        </button>
      `;
    })
    .join("");

  elements.companyList.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.companyTicker = button.dataset.ticker;
      render();
    });
  });
}

function renderCompanyDetail(metric, company) {
  if (!company) {
    elements.companyIndustry.textContent = "Company";
    elements.companyDetailTitle.textContent = "Select a company";
    elements.snapshotGrid.innerHTML = "";
    elements.ratioGrid.innerHTML = "";
    elements.companySource.innerHTML = "";
    return;
  }

  elements.companyIndustry.textContent = `${company.industry} / ${company.segment}`;
  elements.companyDetailTitle.textContent = `${company.name} (${company.ticker})`;

  elements.snapshotGrid.innerHTML = DATA.snapshotMetrics
    .filter((item) => company.snapshot[item.id] !== undefined)
    .map(
      (item) => `
        <div class="snapshot-item">
          <span>${item.label}</span>
          <strong>${formatSnapshot(company.snapshot[item.id], item)}</strong>
        </div>
      `
    )
    .join("");

  elements.ratioGrid.innerHTML = DATA.metrics
    .filter((item) => company.ratios[item.id] !== undefined)
    .map((item) => {
      const active = item.id === metric.id;
      return `
        <button class="ratio-chip${active ? " is-active" : ""}" type="button" data-metric="${item.id}">
          <span>${item.shortLabel}</span>
          <strong>${formatValue(company.ratios[item.id], item)}</strong>
        </button>
      `;
    })
    .join("");

  elements.ratioGrid.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.metricId = button.dataset.metric;
      elements.metricSelect.value = state.metricId;
      render();
    });
  });

  elements.companySource.innerHTML = `<a href="${company.sourceUrl}" target="_blank" rel="noreferrer">Source page for ${company.ticker}</a>`;
}

function renderSimilarCompanies(metric, company) {
  if (!company || company.ratios[metric.id] === undefined) {
    elements.similarTitle.textContent = "Similar Values";
    elements.similarList.innerHTML = `<p class="empty-state">Select a company with this ratio available.</p>`;
    return;
  }

  const value = company.ratios[metric.id];
  const similar = getCompaniesWithMetric(metric.id)
    .filter((candidate) => candidate.ticker !== company.ticker)
    .map((candidate) => ({
      ...candidate,
      distance: Math.abs(candidate.ratios[metric.id] - value),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 7);

  elements.similarTitle.textContent = `Closest to ${company.ticker}'s ${metric.shortLabel}`;
  elements.similarList.innerHTML = similar
    .map(
      (candidate) => `
        <button class="similar-row" type="button" data-ticker="${candidate.ticker}">
          <span>
            <strong>${candidate.ticker}</strong>
            <small>${escapeHtml(candidate.industry)}</small>
          </span>
          <span>${formatValue(candidate.ratios[metric.id], metric)}</span>
        </button>
      `
    )
    .join("");

  elements.similarList.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.companyTicker = button.dataset.ticker;
      render();
    });
  });
}

function renderDataNote() {
  elements.dataNoteCopy.innerHTML = `${DATA.meta.source} Accessed ${DATA.meta.accessedOn}. The dataset is embedded in <code>data/ratio-data.js</code>, so the site can run on GitHub Pages without a database or private API key. <a href="${DATA.meta.sourceUrl}" target="_blank" rel="noreferrer">Source</a>.`;
}

function getMetric(metricId) {
  return DATA.metrics.find((metric) => metric.id === metricId);
}

function hasMetric(metricId) {
  return (company) => company.ratios[metricId] !== undefined;
}

function getCompaniesWithMetric(metricId) {
  return DATA.companies.filter(hasMetric(metricId));
}

function companiesForIndustry(industry) {
  if (industry === "All industries") return DATA.companies;
  return DATA.companies.filter((company) => company.industry === industry);
}

function getVisibleCompanies() {
  const metric = getMetric(state.metricId);
  const search = state.search;
  const visible = companiesForIndustry(state.industry).filter((company) => {
    if (!hasMetric(metric.id)(company)) return false;
    if (!search) return true;

    return [company.ticker, company.name, company.industry, company.segment]
      .join(" ")
      .toLowerCase()
      .includes(search);
  });

  return sortCompanies(visible, metric);
}

function sortCompanies(companies, metric) {
  const sorted = companies.slice();

  if (state.sort === "name") {
    return sorted.sort((a, b) => a.name.localeCompare(b.name));
  }

  return sorted.sort((a, b) => {
    const difference = a.ratios[metric.id] - b.ratios[metric.id];
    return state.sort === "asc" ? difference : -difference;
  });
}

function ensureSelectedCompanyHasMetric() {
  const selected = DATA.companies.find((company) => company.ticker === state.companyTicker);
  if (selected && selected.ratios[state.metricId] !== undefined) return;
  state.companyTicker = getVisibleCompanies()[0]?.ticker ?? getCompaniesWithMetric(state.metricId)[0]?.ticker ?? "";
}

function valuesForMetric(metricId) {
  return getCompaniesWithMetric(metricId).map((company) => company.ratios[metricId]);
}

function getIndustryStats(metricId) {
  return industries
    .filter((industry) => industry !== "All industries")
    .map((industry) => {
      const companies = companiesForIndustry(industry).filter(hasMetric(metricId));
      return {
        industry,
        count: companies.length,
        average: average(companies.map((company) => company.ratios[metricId])),
      };
    })
    .filter((item) => Number.isFinite(item.average))
    .sort((a, b) => a.average - b.average);
}

function average(values) {
  if (!values.length) return Number.NaN;
  return values.reduce((total, value) => total + value, 0) / values.length;
}

function normalize(value, min, max) {
  if (!Number.isFinite(value) || max === min) return 100;
  return Math.max(4, Math.min(100, ((value - min) / (max - min)) * 100));
}

function formatValue(value, metric) {
  if (!Number.isFinite(value)) return "n/a";
  if (metric.format === "percent") return `${formatNumber(value, value < 10 ? 1 : 0)}%`;
  if (Math.abs(value) >= 100) return formatNumber(value, 0);
  if (Math.abs(value) >= 10) return formatNumber(value, 1);
  return formatNumber(value, 2);
}

function formatSnapshot(value, metric) {
  if (!Number.isFinite(value)) return "n/a";
  if (metric.format === "money") return formatMoney(value);
  if (metric.format === "integer") return formatNumber(value, 0);
  return formatNumber(value, 2);
}

function formatMoney(value) {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000_000_000) return `${sign}$${formatNumber(abs / 1_000_000_000_000, 2)}T`;
  if (abs >= 1_000_000_000) return `${sign}$${formatNumber(abs / 1_000_000_000, 1)}B`;
  if (abs >= 1_000_000) return `${sign}$${formatNumber(abs / 1_000_000, 1)}M`;
  return `${sign}$${formatNumber(abs, 0)}`;
}

function formatNumber(value, decimals) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(value);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[character];
  });
}

init();
