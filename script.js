let transactions = [];

const body = document.body;
const modeBtn = document.querySelector(".modeBtn");

const form = document.querySelector("#transactionForm");

const tableBody = document.querySelector("#transactionTableBody");

const type = document.querySelector("#type");
const amount = document.querySelector("#amount");
const category = document.querySelector("#category");
const desc = document.querySelector("#description");

const tIncome = document.querySelector("#totalIncome");
const tExpense = document.querySelector("#totalExpense");
const tBalance = document.querySelector("#balance");

const filterButtons = document.querySelectorAll(".filter");

modeBtn.addEventListener("click", () => {
  body.classList.toggle("dark-mode");

  const isDark = body.classList.contains("dark-mode");
  modeBtn.textContent = body.classList.contains("dark-mode") ? "🌞" : "🌓";

  if (isDark) {
    localStorage.setItem("mode", "dark-mode");
  } else {
    localStorage.removeItem("mode");
  }
});

let currentMode = localStorage.getItem("mode");

if (currentMode) {
  body.classList.add("dark-mode");
  modeBtn.textContent = body.classList.contains("dark-mode") ? "🌞" : "🌓";
}

function LoadData() {
  let data = localStorage.getItem("transactions");

  if (data) {
    transactions = JSON.parse(data);
  }
}

function saveData() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function addTransaction(e) {
  e.preventDefault();

  let typeTxt = type.value.toLowerCase();
  let amountTxt = parseFloat(amount.value);
  let catTxt = category.value;
  let descTxt = desc.value.trim();

  let income = 0;
  let expense = 0;

  transactions.forEach((t) => {
    if (t.typeTxt === "income") income += t.amountTxt;
    else if (t.typeTxt === "expense") expense += t.amountTxt;
  });

  let balance = income - expense;

  if (typeTxt === "expense" && amountTxt > balance) {
    alert("Unsufficient Balance!!");
    return;
  }
  if (amountTxt < 0) {
    alert("Please Enter a valid amount greater then 0");
    return;
  }

  let transaction = {
    id: Date.now(),
    typeTxt,
    amountTxt,
    catTxt,
    descTxt,
    date: new Date().toLocaleDateString(),
  };
  transactions.push(transaction);
  saveData();
  renderTransactions();
  calclutaleTotals();
  form.reset();
}

function renderTransactions(filltered) {
  tableBody.innerHTML = "";

  (filltered || transactions).forEach((t) => {
    let row = document.createElement("tr");

    row.innerHTML = `
    <td>${t.date}</td>
    <td>${t.descTxt || t.catTxt}</td>
    <td class="${t.typeTxt === "income" ? "income-text" : "expense-text"}">${t.typeTxt}</td>
    <td>${t.catTxt}</td>
    <td class="${t.typeTxt === "income" ? "income-text" : "expense-text"}">
    ${t.typeTxt === "income" ? "+" : "-"}${t.amountTxt}
    </td>
    <td><button class="delete-btn" onclick=" confirm('Are You sure to delete this!?') && deleteTransaction(${t.id})">Delete</button></td>
    `;

    tableBody.appendChild(row);
  });
}

function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  saveData();
  LoadData();
  renderTransactions();
  calclutaleTotals();
}

function calclutaleTotals() {
  let income = 0;
  let expense = 0;

  transactions.forEach((t) => {
    if (t.typeTxt === "income") income += t.amountTxt;
    else if (t.typeTxt === "expense") expense += t.amountTxt;
  });

  let balance = income - expense;

  tIncome.innerHTML = `$${income.toFixed(2)}`;
  tExpense.innerHTML = `$${expense.toFixed(2)}`;
  tBalance.innerHTML = `$${balance.toFixed(2)}`;
}

function filterTransactions(type) {
  let filltered;

  if (type === "all") {
    filltered = transactions;
  } else {
    filltered = transactions.filter((t) => t.typeTxt == type);
  }

  renderTransactions(filltered);
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const type = btn.dataset.type;

    filterTransactions(type);
  });
});

function exportAsExcel() {
  let csv = "Date, Description, Type, Categories, Amount\n";

  transactions.forEach((t) => {
    csv += `${t.date},${t.descTxt},${t.typeTxt},${t.catTxt},${t.amountTxt}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "transactions.csv";
  link.click();
}
// Initials the app
form.addEventListener("submit", addTransaction);

LoadData();
saveData();
renderTransactions();
calclutaleTotals();
