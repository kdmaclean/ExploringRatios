const valueAInput = document.querySelector("#value-a");
const valueBInput = document.querySelector("#value-b");
const ratioDisplay = document.querySelector("#ratio-display");
const ratioText = document.querySelector("#ratio-text");
const equivalentList = document.querySelector("#equivalent-list");
const barA = document.querySelector("#bar-a");
const barB = document.querySelector("#bar-b");

function clampValue(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.min(Math.round(parsed), 100);
}

function greatestCommonDivisor(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);

  while (y !== 0) {
    const next = y;
    y = x % y;
    x = next;
  }

  return x || 1;
}

function renderRatio() {
  const valueA = clampValue(valueAInput.value);
  const valueB = clampValue(valueBInput.value);
  const divisor = greatestCommonDivisor(valueA, valueB);
  const simplifiedA = valueA / divisor;
  const simplifiedB = valueB / divisor;
  const total = valueA + valueB;

  valueAInput.value = valueA;
  valueBInput.value = valueB;
  ratioDisplay.textContent = `${simplifiedA}:${simplifiedB}`;
  ratioText.textContent = `For every ${simplifiedA} part${simplifiedA === 1 ? "" : "s"} of one quantity, there ${simplifiedB === 1 ? "is" : "are"} ${simplifiedB} part${simplifiedB === 1 ? "" : "s"} of the other.`;

  equivalentList.innerHTML = "";
  for (let multiplier = 1; multiplier <= 5; multiplier += 1) {
    const row = document.createElement("span");
    row.textContent = `${simplifiedA * multiplier}:${simplifiedB * multiplier}`;
    equivalentList.append(row);
  }

  barA.style.width = `${(valueA / total) * 100}%`;
  barB.style.width = `${(valueB / total) * 100}%`;
}

valueAInput.addEventListener("input", renderRatio);
valueBInput.addEventListener("input", renderRatio);

renderRatio();

