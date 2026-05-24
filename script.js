const pricingGroups = {
  cosmetic: [
    { name: "Other Cosmetic Pricing", charge: 0, shop: 0, note: "section header", kind: "section", disabled: true },
    { name: "Xenon Colour", charge: 1000, shop: 0, kind: "finish" },
    { name: "Stance Menu", charge: 5000, shop: 0, kind: "finish" },
    { name: "Wheels", charge: 2000, shop: 0, kind: "finish" },
    { name: "Bike Wheels", charge: 1000, shop: 0, note: "each", kind: "finish" },
    { name: "Tire Smoke", charge: 500, shop: 0, kind: "finish" },
    { name: "Underglow", charge: 0, shop: 0, note: "section header", kind: "section", disabled: true },
    { name: "Full Layout", charge: 8000, shop: 0, kind: "finish" },
    { name: "One Side Layout", charge: 2000, shop: 0, kind: "finish" },
    { name: "Underglow Colour", charge: 0, shop: 0, kind: "finish" },
  ],
  paint: [
    { name: "Paint Menu Pricing", charge: 0, shop: 0, note: "section header", kind: "section", disabled: true },
    { name: "Pedal Bikes", charge: 0, shop: 500, kind: "paint" },
    { name: "Motorcycles", charge: 1000, shop: 2000, kind: "paint" },
    { name: "Cars", charge: 2000, shop: 4000, kind: "paint" },
    { name: "SUVs / Trucks", charge: 2500, shop: 5000, kind: "paint" },
    { name: "Paint Finishes Pricing", charge: 0, shop: 0, note: "section header", kind: "section", disabled: true },
    { name: "Primary to Chrome", charge: 3000, shop: 0, kind: "finish" },
    { name: "Primary to Metals", charge: 1000, shop: 0, kind: "finish" },
    { name: "Primary to Matte", charge: 1000, shop: 0, kind: "finish" },
    { name: "Primary to Metallic", charge: 1000, shop: 0, kind: "finish" },
    { name: "Primary to Pearlescent", charge: 1000, shop: 0, kind: "finish" },
    { name: "Primary to idk (Special Material)", charge: 1000, shop: 0, kind: "finish" },
    { name: "Any Secondary Finish", charge: 1000, shop: 0, kind: "finish" },
  ],
  roadside: [
    { name: "Repair", charge: 300, shop: 0, note: "minimum", kind: "roadside" },
    { name: "Repair", charge: 1000, shop: 0, note: "maximum", kind: "roadside" },
    { name: "Flipping Vehicles", charge: 100, shop: 0, note: "minimum", kind: "roadside" },
    { name: "Flipping Vehicles", charge: 500, shop: 0, note: "maximum", kind: "roadside" },
    { name: "Refueling", charge: 200, shop: 0, note: "minimum", kind: "roadside" },
    { name: "Refueling", charge: 250, shop: 0, note: "maximum", kind: "roadside" },
    {
      name: "Wash / Impound / Lockpicking",
      charge: 0,
      shop: 0,
      chargeLabel: "Part of service",
      shopLabel: "n/a",
      note: "included in service",
      kind: "roadside",
    },
  ],
};

const state = {
  activeTab: "cosmetic",
  items: [],
};

const buttonGrid = document.querySelector("#buttonGrid");
const receiptList = document.querySelector("#receiptList");
const chargeTotal = document.querySelector("#chargeTotal");
const shopTotal = document.querySelector("#shopTotal");
const profitTotal = document.querySelector("#profitTotal");
const itemCount = document.querySelector("#itemCount");
const customName = document.querySelector("#customName");
const customCharge = document.querySelector("#customCharge");
const customShop = document.querySelector("#customShop");

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function formatMoney(value) {
  return money.format(value);
}

function formatItemPrice(item, field) {
  const label = item[`${field}Label`];
  return label || formatMoney(item[field]);
}

function addItem(item) {
  state.items.push({
    id: crypto.randomUUID(),
    ...item,
  });
  renderReceipt();
}

function removeItem(id) {
  state.items = state.items.filter((item) => item.id !== id);
  renderReceipt();
}

function renderButtons() {
  buttonGrid.innerHTML = "";

  pricingGroups[state.activeTab].forEach((item) => {
    if (item.disabled) {
      const heading = document.createElement("div");
      heading.className = "group-heading";
      heading.textContent = item.name;
      buttonGrid.append(heading);
      return;
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = "price-button";
    button.dataset.kind = item.kind;
    button.innerHTML = `
      <span class="button-title">${item.name}</span>
      <span class="button-meta">${item.note || "Tap to add to the job"}</span>
      <span class="button-price">${formatItemPrice(item, "charge")} charge / ${formatItemPrice(item, "shop")} shop</span>
    `;
    button.addEventListener("click", () => addItem(item));
    buttonGrid.append(button);
  });
}

function renderReceipt() {
  const totalCharge = state.items.reduce((sum, item) => sum + item.charge, 0);
  const totalShop = state.items.reduce((sum, item) => sum + item.shop, 0);

  chargeTotal.textContent = formatMoney(totalCharge);
  shopTotal.textContent = formatMoney(totalShop);
  profitTotal.textContent = formatMoney(totalCharge - totalShop);
  itemCount.textContent = `${state.items.length} ${state.items.length === 1 ? "item" : "items"}`;

  receiptList.innerHTML = "";

  if (state.items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Press a price button to add it here.";
    receiptList.append(empty);
    return;
  }

  state.items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "receipt-item";
    row.innerHTML = `
      <div>
        <strong>${item.name}</strong>
        <span>${formatItemPrice(item, "charge")} charge / ${formatItemPrice(item, "shop")} shop</span>
      </div>
      <button class="remove-button" type="button" aria-label="Remove ${item.name}">x</button>
    `;
    row.querySelector("button").addEventListener("click", () => removeItem(item.id));
    receiptList.append(row);
  });
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    state.activeTab = tab.dataset.tab;
    document.querySelectorAll(".tab").forEach((item) => item.classList.toggle("is-active", item === tab));
    renderButtons();
  });
});

document.querySelector("#undoButton").addEventListener("click", () => {
  state.items.pop();
  renderReceipt();
});

document.querySelector("#clearButton").addEventListener("click", () => {
  state.items = [];
  renderReceipt();
});

document.querySelector("#addCustomButton").addEventListener("click", () => {
  const name = customName.value.trim() || "Custom item";
  const charge = Number(customCharge.value) || 0;
  const shop = Number(customShop.value) || 0;

  addItem({ name, charge, shop, kind: "custom" });
  customName.value = "";
  customCharge.value = "";
  customShop.value = "";
});

renderButtons();
renderReceipt();
