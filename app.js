if (localStorage.getItem("loggedIn") !== "true") {
  window.location.href = "login.html"
}

const dashboardView = document.getElementById("dashboardView");
const settingsView = document.getElementById("settingsView");
const dashboardBtn = document.getElementById("navDashboard");
const settingsBtn = document.getElementById("navSettings");

function showPage(page) {
  if (page === "dashboard") {
    dashboardView.hidden = false;
    settingsView.hidden = true;
    dashboardBtn.classList.add("active");
    settingsBtn.classList.remove("active");
  } else {
    dashboardView.hidden = true;
    settingsView.hidden = false;
    dashboardBtn.classList.remove("active");
    settingsBtn.classList.add("active");
  }
}

dashboardBtn.addEventListener("click", () => {
  showPage("dashboard");
});

settingsBtn.addEventListener("click", () => {
  showPage("settings");
});

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const addBtn = document.getElementById("addBtn");
const closeModal = document.getElementById("closeModal");

addBtn.addEventListener("click", () => {
  modal.hidden = false;
});

closeModal.addEventListener("click", () => {
  closeForm();
});

const darkToggle = document.getElementById("darkToggle");

darkToggle.addEventListener("change", () => {
  document.body.classList.toggle("dark", darkToggle.checked);
});

const STORAGE_KEY = "transactions";
let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let editingId = null;
const transactionForm = document.getElementById("transactionForm");
const typeInput = document.getElementById("type");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const categoryInput = document.getElementById("category");

transactionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const transaction = {
    id: Date.now(),
    type: typeInput.value,
    description: descriptionInput.value.trim(),
    amount: Number(amountInput.value),
    date: dateInput.value,
    category: categoryInput.value,
  };

  if (editingId === null) {
    transactions.push(transaction);
  } else {
    transactions = transactions.map((t) =>
      t.id === editingId ? { ...transaction, id: editingId } : t,
    );
    editingId = null;
  }

  closeForm();
  refresh();
});

function closeForm() {
  transactionForm.reset();
  editingId = null;
  modalTitle.textContent = "Add Transaction";
  modal.hidden = true;
}

const transactionList = document.getElementById("transactionList");

function renderTransactions() {
  transactionList.innerHTML = "";

  getVisibleTransactions().forEach((t) => {
    const sign = t.type === "income" ? "+" : "-";
    transactionList.innerHTML += `
      <tr>
        <td>${t.date}</td>
        <td>${t.description}</td>
        <td>${t.category}</td>
        <td class="${t.type}">${sign}${settings.currency}${t.amount.toFixed(2)}</td>
        <td>
          <button class="edit" data-id="${t.id}"><i class="fa-solid fa-pen"></i></button>
          <button class="delete" data-id="${t.id}"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr> 
    `;
  });
}

const balance = document.getElementById("balance");
const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const count = document.getElementById("count");

function updateSummary() {
  let income = 0;
  let expense = 0;

  for (const t of transactions) {
    if (t.type === "income") {
      income += t.amount;
    } else if (t.type === "expense") {
      expense += t.amount;
    }
  }

  const totalBalance = income - expense;

  balance.textContent = `${settings.currency}${totalBalance.toFixed(2)}`;
  totalIncome.textContent = `${settings.currency}${income.toFixed(2)}`;
  totalExpense.textContent = `${settings.currency}${expense.toFixed(2)}`;
  count.textContent = transactions.length;

  cashFlowChart.data.datasets[0].data = [income];
  cashFlowChart.data.datasets[1].data = [expense];
  cashFlowChart.update();
}

transactionList.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const id = Number(button.dataset.id);

  if (button.classList.contains("delete")) {
    transactions = transactions.filter((t) => t.id !== id);
    refresh();
  } else if (button.classList.contains("edit")) {
    const t = transactions.find((item) => item.id === id);

    if (!t) return;

    typeInput.value = t.type;
    descriptionInput.value = t.description;
    amountInput.value = t.amount;
    dateInput.value = t.date;
    categoryInput.value = t.category;

    modalTitle.textContent = "Edit Transaction";
    editingId = id;
    modal.hidden = false;
  }
});

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function refresh() {
  saveData();
  renderTransactions();
  updateSummary();
}

const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");

function getVisibleTransactions() {
  const text = searchInput.value.toLowerCase().trim();
  const type = typeFilter.value;

  return transactions.filter((t) => {
    const matchesText = t.description.toLowerCase().includes(text);
    const matchesType = type === "all" || t.type === type;
    return matchesText && matchesType;
  });
}

searchInput.addEventListener("input", renderTransactions);
typeFilter.addEventListener("change", renderTransactions);

const cashFlowChart = new Chart(document.getElementById("cashFlowChart"), {
  type: "bar",
  data: {
    labels: ["Income vs Expenses"],
    datasets: [
      { label: "Income", data: [0], backgroundColor: "#187033" },
      { label: "Expenses", data: [0], backgroundColor: "#8f0d1a" },
    ],
  },
  options: { maintainAspectRatio: false },
});

const settingsForm = document.getElementById("settingsForm");
const fullName = document.getElementById("fullName");
const currency = document.getElementById("currency");
const userName = document.getElementById("userName");
const SETTINGS_KEY = "settings";

let settings = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {
  name: "Guest",
  currency: "$",
};

function applySettings() {
  userName.textContent = settings.name;
  fullName.value = settings.name;
  currency.value = settings.currency;
}

settingsForm.addEventListener("submit", (event) => {
  event.preventDefault();

  settings.name = fullName.value.trim() || "Guest";
  settings.currency = currency.value;

  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  applySettings();
  refresh();
});

const resetBtn = document.getElementById("resetBtn");

resetBtn.addEventListener("click", () => {
  if (!confirm("Delete all transactions? This cannot be undone.")) return;

  transactions = [];
  refresh();
});

const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("loggedIn");
  window.localStorage.href = "login.html";
});

applySettings();
refresh();
