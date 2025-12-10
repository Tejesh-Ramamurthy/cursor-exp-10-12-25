const pantryKey = "pantry-items";
const shoppingKey = "shopping-items";
const chatKey = "chat-history";

const pantryListEl = document.getElementById("pantry-list");
const shoppingListEl = document.getElementById("shopping-list");
const chatWindow = document.getElementById("chat-window");

const pantryNameInput = document.getElementById("pantry-name");
const pantryQtyInput = document.getElementById("pantry-qty");
const pantrySuggestionsEl = document.getElementById("pantry-suggestions");
const addPantryBtn = document.getElementById("add-pantry");

const shopTextInput = document.getElementById("shop-text");
const addShopBtn = document.getElementById("add-shop");
const clearCheckedBtn = document.getElementById("clear-checked");

const chatText = document.getElementById("chat-text");
const sendChatBtn = document.getElementById("send-chat");
const usePantryBtn = document.getElementById("use-pantry");
const resetBtn = document.getElementById("reset-data");
const navButtons = Array.from(document.querySelectorAll(".nav-btn"));
const sections = {
  "section-chat": document.getElementById("section-chat"),
  "section-pantry": document.getElementById("section-pantry"),
  "section-shopping": document.getElementById("section-shopping"),
};

const defaultPantry = [
  { name: "Eggs", qty: 6 },
  { name: "Milk", qty: 1 },
  { name: "Chicken breast", qty: 2 },
  { name: "Spinach", qty: 0.5 },
  { name: "Rice", qty: 2 },
  { name: "Pasta", qty: 1 },
];

const defaultShopping = [
  { name: "Olive oil", checked: false },
  { name: "Garlic", checked: false },
  { name: "Parmesan", checked: false },
];

function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.warn("Failed to load state", key, e);
    return fallback;
  }
}

function saveState(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

let pantryItems = loadState(pantryKey, defaultPantry);
let shoppingItems = loadState(shoppingKey, defaultShopping);
let chatHistory = loadState(chatKey, [
  {
    role: "bot",
    content:
      "Hi! Tell me what ingredients you have and I'll suggest a quick recipe.",
  },
]);

function renderChat() {
  chatWindow.innerHTML = "";
  chatHistory.forEach((msg) => {
    const div = document.createElement("div");
    div.className = `bubble ${msg.role === "user" ? "user" : "bot"}`;
    const label = msg.role === "user" ? "You" : "Pantry Chef";
    div.innerHTML = `<small>${label}</small>${msg.content}`;
    chatWindow.appendChild(div);
  });
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function renderPantry() {
  pantryListEl.innerHTML = "";
  pantryItems.forEach((item, idx) => {
    const li = document.createElement("li");
    li.className = "list-item";
    li.innerHTML = `
      <div>
        <strong>${item.name}</strong>
        <p class="muted">${item.qty} left</p>
      </div>
      <div class="qty">
        <button type="button" data-idx="${idx}" data-delta="-0.5">-</button>
        <span>${item.qty}</span>
        <button type="button" data-idx="${idx}" data-delta="0.5">+</button>
      </div>
      <button class="pill" type="button" data-remove="${idx}">Remove</button>
    `;
    pantryListEl.appendChild(li);
  });

  pantryListEl.querySelectorAll(".qty button").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = Number(e.target.dataset.idx);
      const delta = Number(e.target.dataset.delta);
      pantryItems[index].qty = Math.max(0, parseFloat((pantryItems[index].qty + delta).toFixed(2)));
      saveState(pantryKey, pantryItems);
      renderPantry();
      renderSuggestions();
    });
  });

  pantryListEl.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = Number(e.target.dataset.remove);
      pantryItems.splice(index, 1);
      saveState(pantryKey, pantryItems);
      renderPantry();
      renderSuggestions();
    });
  });
}

function renderSuggestions() {
  pantrySuggestionsEl.innerHTML = "";
  const lowItems = pantryItems.filter((item) => item.qty === 0 || item.qty <= 0.5);
  if (!lowItems.length) {
    pantrySuggestionsEl.innerHTML = `<span class="muted">Nothing flagged. Keep cooking!</span>`;
    return;
  }
  lowItems.forEach((item) => {
    const chip = document.createElement("div");
    chip.className = "chip";
    chip.innerHTML = `
      <span>${item.name} (${item.qty} left)</span>
      <button type="button" data-add="${item.name}">Add to list</button>
    `;
    pantrySuggestionsEl.appendChild(chip);
  });
  pantrySuggestionsEl.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const name = e.target.dataset.add;
      if (!shoppingItems.find((s) => s.name.toLowerCase() === name.toLowerCase())) {
        shoppingItems.push({ name, checked: false });
        saveState(shoppingKey, shoppingItems);
        renderShopping();
      }
    });
  });
}

function renderShopping() {
  shoppingListEl.innerHTML = "";
  shoppingItems.forEach((item, idx) => {
    const li = document.createElement("li");
    li.className = `list-item ${item.checked ? "checked" : ""}`;
    li.innerHTML = `
      <input type="checkbox" data-idx="${idx}" ${item.checked ? "checked" : ""}/>
      <label for="shop-${idx}">${item.name}</label>
      <button class="pill" type="button" data-remove="${idx}">Remove</button>
    `;
    shoppingListEl.appendChild(li);
  });

  shoppingListEl.querySelectorAll('input[type="checkbox"]').forEach((box) => {
    box.addEventListener("change", (e) => {
      const index = Number(e.target.dataset.idx);
      shoppingItems[index].checked = e.target.checked;
      saveState(shoppingKey, shoppingItems);
      renderShopping();
    });
  });

  shoppingListEl.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = Number(e.target.dataset.remove);
      shoppingItems.splice(index, 1);
      saveState(shoppingKey, shoppingItems);
      renderShopping();
    });
  });
}

function addPantryItem() {
  const name = pantryNameInput.value.trim();
  const qty = parseFloat(pantryQtyInput.value);
  if (!name) return;
  pantryItems.push({ name, qty: isNaN(qty) ? 1 : Math.max(0, qty) });
  saveState(pantryKey, pantryItems);
  pantryNameInput.value = "";
  pantryQtyInput.value = "";
  renderPantry();
  renderSuggestions();
}

function addShoppingItem() {
  const name = shopTextInput.value.trim();
  if (!name) return;
  shoppingItems.push({ name, checked: false });
  saveState(shoppingKey, shoppingItems);
  shopTextInput.value = "";
  renderShopping();
}

function clearChecked() {
  shoppingItems = shoppingItems.filter((i) => !i.checked);
  saveState(shoppingKey, shoppingItems);
  renderShopping();
}

function generateRecipePrompt(message) {
  const pantryNames = pantryItems.filter((i) => i.qty > 0).map((i) => i.name);
  const fallback = pantryNames.slice(0, 5).join(", ") || "a few basics";

  const templates = [
    `Try a one-pan ${pickProtein(pantryNames)} with ${pickSide(
      pantryNames
    )} and quick pan sauce using ${pickSauce(pantryNames)}.`,
    `How about a cozy ${pickBase(
      pantryNames
    )} bowl? Top with ${pickVeg(pantryNames)}, drizzle ${pickSauce(
      pantryNames
    )}, add crunchy nuts or seeds.`,
    `Make a 15-min pasta: sauté ${pickVeg(
      pantryNames
    )}, toss in cooked pasta, finish with ${pickSauce(
      pantryNames
    )} and herbs.`,
    `Sheet pan dinner: ${pickProtein(pantryNames)} + ${pickVeg(
      pantryNames
    )}, olive oil, salt, 400°F until golden. Serve over ${pickSide(
      pantryNames
    )}.`,
  ];

  const idea = templates[Math.floor(Math.random() * templates.length)];

  return `
You mentioned: ${message || "use my pantry"}.

Using your pantry (${fallback}), here's an idea:
${idea}

Quick tip: reserve some starchy cooking water to loosen sauces.`;
}

function pickProtein(items) {
  const proteins = items.filter((i) =>
    /chicken|beef|tofu|pork|egg|beans|shrimp/i.test(i)
  );
  return proteins[0] || "protein of choice";
}

function pickSide(items) {
  const sides = items.filter((i) => /rice|pasta|quinoa|bread|potato/i.test(i));
  return sides[0] || "rice";
}

function pickSauce(items) {
  const sauces = items.filter((i) => /soy|cream|tomato|pesto|yogurt|tahini/i.test(i));
  return sauces[0] || "olive oil, garlic, and lemon";
}

function pickVeg(items) {
  const veg = items.filter((i) => /spinach|broccoli|pepper|onion|tomato|mushroom/i.test(i));
  return veg[0] || "any veggies";
}

function pickBase(items) {
  const bases = items.filter((i) => /rice|pasta|noodle|quinoa|couscous/i.test(i));
  return bases[0] || "grain";
}

function sendChat(message) {
  if (!message.trim()) return;
  chatHistory.push({ role: "user", content: message.trim() });
  const reply = generateRecipePrompt(message.trim());
  chatHistory.push({ role: "bot", content: reply });
  saveState(chatKey, chatHistory);
  renderChat();
  chatText.value = "";
}

function hydrateFromPantry() {
  if (!pantryItems.length) return;
  const usable = pantryItems.filter((i) => i.qty > 0).map((i) => i.name);
  chatText.value = `I have: ${usable.join(", ")}`;
}

function showSection(sectionId) {
  Object.entries(sections).forEach(([id, el]) => {
    if (!el) return;
    el.classList.toggle("hidden", id !== sectionId);
  });
  navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.target === sectionId);
  });
}

function resetData() {
  pantryItems = [...defaultPantry];
  shoppingItems = [...defaultShopping];
  chatHistory = [
    {
      role: "bot",
      content:
        "Hi! Tell me what ingredients you have and I'll suggest a quick recipe.",
    },
  ];
  saveState(pantryKey, pantryItems);
  saveState(shoppingKey, shoppingItems);
  saveState(chatKey, chatHistory);
  renderPantry();
  renderSuggestions();
  renderShopping();
  renderChat();
}

addPantryBtn.addEventListener("click", addPantryItem);
pantryQtyInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addPantryItem();
});
pantryNameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addPantryItem();
});

addShopBtn.addEventListener("click", addShoppingItem);
shopTextInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addShoppingItem();
});
clearCheckedBtn.addEventListener("click", clearChecked);

sendChatBtn.addEventListener("click", () => sendChat(chatText.value));
chatText.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
    sendChat(chatText.value);
  }
});
usePantryBtn.addEventListener("click", hydrateFromPantry);
resetBtn.addEventListener("click", resetData);
navButtons.forEach((btn) => {
  btn.addEventListener("click", () => showSection(btn.dataset.target));
});

renderPantry();
renderSuggestions();
renderShopping();
renderChat();
showSection("section-chat");

