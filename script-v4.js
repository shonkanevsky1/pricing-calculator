const pricingGroups = {
  paint: [
    { name: "Pedal Bikes Paint", charge: 0, shop: 0, code: "Paint", kind: "paint" },
    { name: "Motorcycles Paint", charge: 1000, shop: 0, code: "Paint", kind: "paint" },
    { name: "Cars Paint", charge: 2000, shop: 0, code: "Paint", kind: "paint" },
    { name: "SUVs / Trucks Paint", charge: 2500, shop: 0, code: "Paint", kind: "paint" },
    { name: "Pedal Bikes Chameleon", charge: 500, shop: 0, code: "Chameleon", kind: "paint" },
    { name: "Motorcycles Chameleon", charge: 2000, shop: 0, code: "Chameleon", kind: "paint" },
    { name: "Cars Chameleon", charge: 4000, shop: 0, code: "Chameleon", kind: "paint" },
    { name: "SUVs / Trucks Chameleon", charge: 5000, shop: 0, code: "Chameleon", kind: "paint" },
    { name: "Primary Paint Type to Chrome", charge: 3000, shop: 0, code: "PPT", kind: "finish" },
    { name: "Primary Paint Type", charge: 1000, shop: 0, code: "PPT", kind: "finish" },
    { name: "Secondary Paint Type", charge: 1000, shop: 0, code: "SPT", kind: "finish" },
  ],
  cosmetic: [
    { name: "Xenon Colour", charge: 1000, shop: 0, code: "XC", kind: "finish" },
    { name: "Stance Menu", charge: 5000, shop: 0, code: "Stance", kind: "finish" },
    { name: "Wheels", charge: 2000, shop: 0, code: "Wheels", kind: "finish" },
    { name: "Bike Wheels", charge: 1000, shop: 0, code: "Wheels", note: "each", kind: "finish" },
    { name: "Tire Smoke", charge: 500, shop: 0, code: "Smoke", kind: "finish" },
    { name: "Underglow Full", charge: 8000, shop: 0, code: "UG x 4", kind: "finish" },
    { name: "Underglow One Side", charge: 2000, shop: 0, code: "UG", kind: "finish" },
  ],
  text: [
    { name: "Xenon Lights", charge: 0, shop: 0, code: "XL", note: "enter price", kind: "text", promptPrice: true },
    { name: "Livery", charge: 0, shop: 0, code: "Livery", note: "enter price", kind: "text", promptPrice: true },
    { name: "Plate", charge: 0, shop: 0, code: "Plate", note: "enter price", kind: "text", promptPrice: true },
    { name: "Tint", charge: 0, shop: 0, code: "Tint", note: "enter price", kind: "text", promptPrice: true },
  ],
  color: [],
};

const state = {
  activeTab: "paint",
  items: [],
};

const buttonGrid = document.querySelector("#buttonGrid");
const receiptList = document.querySelector("#receiptList");
const chargeTotal = document.querySelector("#chargeTotal");
const shopTotal = document.querySelector("#shopTotal");
const profitTotal = document.querySelector("#profitTotal");
const itemCount = document.querySelector("#itemCount");
const copyText = document.querySelector("#copyText");
const customName = document.querySelector("#customName");
const customCharge = document.querySelector("#customCharge");
const customShop = document.querySelector("#customShop");
const customCode = document.querySelector("#customCode");
const copyButton = document.querySelector("#copyButton");
const colorTool = document.querySelector("#colorTool");
const colorPreview = document.querySelector("#colorPreview");
const colorPicker = document.querySelector("#colorPicker");
const hexInput = document.querySelector("#hexInput");
const redValue = document.querySelector("#redValue");
const greenValue = document.querySelector("#greenValue");
const blueValue = document.querySelector("#blueValue");
const addColorButton = document.querySelector("#addColorButton");

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function formatMoney(value) {
  return money.format(value);
}

function clampColor(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.min(255, Math.max(0, Math.round(number)));
}

function componentToHex(value) {
  return clampColor(value).toString(16).padStart(2, "0");
}

function rgbToHex(red, green, blue) {
  return `#${componentToHex(red)}${componentToHex(green)}${componentToHex(blue)}`;
}

function hexToRgb(hex) {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);

  if (!match) {
    return null;
  }

  return {
    red: parseInt(match[1], 16),
    green: parseInt(match[2], 16),
    blue: parseInt(match[3], 16),
  };
}

function setRgbValues(red, green, blue) {
  const nextRed = clampColor(red);
  const nextGreen = clampColor(green);
  const nextBlue = clampColor(blue);
  const nextHex = rgbToHex(nextRed, nextGreen, nextBlue);

  redValue.value = nextRed;
  greenValue.value = nextGreen;
  blueValue.value = nextBlue;
  hexInput.value = nextHex;
  colorPicker.value = nextHex;
  colorPreview.style.background = nextHex;
}

function updateColorToolVisibility() {
  colorTool.hidden = state.activeTab !== "color";
}

function createId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random()}`;
}

function addItem(item) {
  state.items.push({
    id: createId(),
    ...item,
  });
  renderReceipt();
}

function readPrice(label) {
  const value = window.prompt(label, "0");

  if (value === null) {
    return null;
  }

  const cleanedValue = value.replace(/[$,\s]/g, "");
  const price = Number(cleanedValue);

  if (!Number.isFinite(price) || price < 0) {
    window.alert("Please enter a valid price.");
    return readPrice(label);
  }

  return price;
}

function addPriceButtonItem(item) {
  if (!item.promptPrice) {
    addItem(item);
    return;
  }

  const charge = readPrice(`Client price for ${item.name}`);

  if (charge === null) {
    return;
  }

  const shop = readPrice(`Shop cost for ${item.name}`);

  if (shop === null) {
    return;
  }

  addItem({ ...item, charge, shop });
}

function removeItem(id) {
  state.items = state.items.filter((item) => item.id !== id);
  renderReceipt();
}

function renderButtons() {
  buttonGrid.innerHTML = "";

  pricingGroups[state.activeTab].forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "price-button";
    button.dataset.kind = item.kind;
    button.innerHTML = `
      <span class="button-title">${item.name}</span>
      <span class="button-meta">${item.note || item.code}</span>
      <span class="button-price">${formatMoney(item.charge)} client / ${formatMoney(item.shop)} shop</span>
    `;
    button.addEventListener("click", () => addPriceButtonItem(item));
    buttonGrid.append(button);
  });
}

function renderReceipt() {
  const totalCharge = state.items.reduce((sum, item) => sum + item.charge, 0);
  const totalShop = state.items.reduce((sum, item) => sum + item.shop, 0);
  const summaryText = state.items.map((item) => item.code).filter(Boolean).join(", ");

  chargeTotal.textContent = formatMoney(totalCharge);
  shopTotal.textContent = formatMoney(totalShop);
  profitTotal.textContent = formatMoney(totalCharge - totalShop);
  itemCount.textContent = `${state.items.length} ${state.items.length === 1 ? "item" : "items"}`;
  copyText.value = summaryText;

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
        <span>${item.code} - ${formatMoney(item.charge)} client / ${formatMoney(item.shop)} shop</span>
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
    updateColorToolVisibility();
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

copyButton.addEventListener("click", async () => {
  copyText.select();
  copyText.setSelectionRange(0, copyText.value.length);

  try {
    await navigator.clipboard.writeText(copyText.value);
    copyButton.textContent = "Copied";
  } catch {
    document.execCommand("copy");
    copyButton.textContent = "Copied";
  }

  setTimeout(() => {
    copyButton.textContent = "Copy text";
  }, 1200);
});

document.querySelector("#addCustomButton").addEventListener("click", () => {
  const name = customName.value.trim() || "Custom item";
  const charge = Number(customCharge.value) || 0;
  const shop = Number(customShop.value) || 0;
  const code = customCode.value.trim() || name;

  addItem({ name, charge, shop, code, kind: "custom" });
  customName.value = "";
  customCharge.value = "";
  customShop.value = "";
  customCode.value = "";
});

colorPicker.addEventListener("input", () => {
  const rgb = hexToRgb(colorPicker.value);

  if (rgb) {
    setRgbValues(rgb.red, rgb.green, rgb.blue);
  }
});

hexInput.addEventListener("input", () => {
  const rgb = hexToRgb(hexInput.value);

  if (rgb) {
    setRgbValues(rgb.red, rgb.green, rgb.blue);
  }
});

[redValue, greenValue, blueValue].forEach((input) => {
  input.addEventListener("input", () => {
    setRgbValues(redValue.value, greenValue.value, blueValue.value);
  });
});

addColorButton.addEventListener("click", () => {
  const code = `RGB ${redValue.value}, ${greenValue.value}, ${blueValue.value}`;
  addItem({
    name: "RGB Color",
    charge: 0,
    shop: 0,
    code,
    kind: "custom",
  });
});

updateColorToolVisibility();
setRgbValues(redValue.value, greenValue.value, blueValue.value);
renderButtons();
renderReceipt();
