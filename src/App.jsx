import { useEffect, useState } from "react";
import "./App.css";

const INITIAL_BALANCE = 500000;

const initialTransactions = [
  {
    id: 1,
    type: "deposit",
    name: "Initial Balance",
    phone: "System",
    amount: 500000,
    date: new Date().toISOString(),
    status: "Success",
  },
];

function App() {
  const [balance, setBalance] = useState(() => {
    const saved = localStorage.getItem("minipay_balance");
    return saved !== null ? Number(saved) : INITIAL_BALANCE;
  });

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem("minipay_transactions");
    return saved ? JSON.parse(saved) : initialTransactions;
  });

  const [activePage, setActivePage] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    amount: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem("minipay_balance", balance);
  }, [balance]);

  useEffect(() => {
    localStorage.setItem("minipay_transactions", JSON.stringify(transactions));
  }, [transactions]);

  // Calculate statistics
  const totalIncome = transactions
    .filter((item) => item.type === "deposit")
    .reduce((total, item) => total + item.amount, 0);

  const totalExpense = transactions
    .filter((item) => item.type === "transfer")
    .reduce((total, item) => total + item.amount, 0);

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);

    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  // Handle input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Add Money
  const handleDeposit = (e) => {
    e.preventDefault();

    const amount = Number(form.amount);

    if (!amount || amount <= 0) {
      showMessage("ငွေပမာဏ မှန်ကန်စွာထည့်ပါ", "error");
      return;
    }

    const newTransaction = {
      id: Date.now(),
      type: "deposit",
      name: "Money Deposit",
      phone: "My Wallet",
      amount,
      date: new Date().toISOString(),
      status: "Success",
    };

    setBalance((prev) => prev + amount);

    setTransactions((prev) => [newTransaction, ...prev]);

    setForm({ name: "", phone: "", amount: "" });
    showMessage("ငွေဖြည့်သွင်းမှု အောင်မြင်ပါသည်");
    setActivePage("dashboard");
  };

  // Send Money
  const handleTransfer = (e) => {
    e.preventDefault();

    const amount = Number(form.amount);

    if (!form.name.trim() || !form.phone.trim()) {
      showMessage("လက်ခံသူအချက်အလက် ဖြည့်ပါ", "error");
      return;
    }

    if (!amount || amount <= 0) {
      showMessage("ငွေပမာဏ မှန်ကန်စွာထည့်ပါ", "error");
      return;
    }

    if (amount > balance) {
      showMessage("လက်ကျန်ငွေ မလုံလောက်ပါ", "error");
      return;
    }

    const newTransaction = {
      id: Date.now(),
      type: "transfer",
      name: form.name.trim(),
      phone: form.phone.trim(),
      amount,
      date: new Date().toISOString(),
      status: "Success",
    };

    setBalance((prev) => prev - amount);

    setTransactions((prev) => [newTransaction, ...prev]);

    setForm({ name: "", phone: "", amount: "" });
    showMessage("ငွေလွှဲမှု အောင်မြင်ပါသည်");
    setActivePage("dashboard");
  };

  // Filter and search transactions
  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.phone.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "all" || item.type === filter;

    return matchesSearch && matchesFilter;
  });

  const formatMoney = (amount) => {
    return new Intl.NumberFormat("en-US").format(amount) + " MMK";
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  const resetWallet = () => {
    const confirmed = window.confirm(
      "Wallet data အားလုံးကို Reset လုပ်မှာ သေချာပါသလား?",
    );

    if (!confirmed) return;

    setBalance(INITIAL_BALANCE);
    setTransactions(initialTransactions);
    setForm({ name: "", phone: "", amount: "" });

    showMessage("Wallet ကို Reset လုပ်ပြီးပါပြီ");
    setActivePage("dashboard");
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">M</div>
          <span>MiniPay</span>
        </div>

        <p className="menu-label">MENU</p>

        <nav className="nav-menu">
          <button
            className={
              activePage === "dashboard" ? "nav-item active" : "nav-item"
            }
            onClick={() => setActivePage("dashboard")}
          >
            <span>▦</span> Dashboard
          </button>

          <button
            className={
              activePage === "deposit" ? "nav-item active" : "nav-item"
            }
            onClick={() => {
              setForm({ name: "", phone: "", amount: "" });
              setActivePage("deposit");
            }}
          >
            <span>＋</span> Add Money
          </button>

          <button
            className={
              activePage === "transfer" ? "nav-item active" : "nav-item"
            }
            onClick={() => {
              setForm({ name: "", phone: "", amount: "" });
              setActivePage("transfer");
            }}
          >
            <span>↗</span> Send Money
          </button>

          <button
            className={
              activePage === "transactions" ? "nav-item active" : "nav-item"
            }
            onClick={() => setActivePage("transactions")}
          >
            <span>↔</span> Transactions
          </button>
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item reset-btn" onClick={resetWallet}>
            <span>⟳</span> Reset Wallet
          </button>
          <p>MiniPay Demo v1.0</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>
              {activePage === "dashboard" && "Dashboard"}
              {activePage === "deposit" && "Add Money"}
              {activePage === "transfer" && "Send Money"}
              {activePage === "transactions" && "Transactions"}
            </h2>
            <p>Welcome back to your wallet!</p>
          </div>

          <div className="profile">
            <div className="avatar">U</div>
            <div>
              <strong>User</strong>
              <small>Personal Account</small>
            </div>
          </div>
        </header>

        {message && <div className={`alert ${messageType}`}>{message}</div>}

        {/* Dashboard */}
        {activePage === "dashboard" && (
          <>
            <section className="balance-card">
              <div>
                <p>Total Wallet Balance</p>
                <h1>{formatMoney(balance)}</h1>
                <span>Available Balance</span>
              </div>
              <div className="wallet-symbol">₭</div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon income-icon">↓</div>
                <p>Total Income</p>
                <h3>{formatMoney(totalIncome)}</h3>
              </div>

              <div className="stat-card">
                <div className="stat-icon expense-icon">↑</div>
                <p>Total Expense</p>
                <h3>{formatMoney(totalExpense)}</h3>
              </div>

              <div className="stat-card">
                <div className="stat-icon transaction-icon">↔</div>
                <p>Total Transactions</p>
                <h3>{transactions.length}</h3>
              </div>
            </section>

            <section className="quick-actions">
              <h3>Quick Actions</h3>

              <div className="action-grid">
                <button
                  className="action-button"
                  onClick={() => setActivePage("deposit")}
                >
                  <span className="action-icon green">＋</span>
                  <strong>Add Money</strong>
                  <small>Add money to wallet</small>
                </button>

                <button
                  className="action-button"
                  onClick={() => setActivePage("transfer")}
                >
                  <span className="action-icon blue">↗</span>
                  <strong>Send Money</strong>
                  <small>Transfer to someone</small>
                </button>
              </div>
            </section>

            <TransactionTable
              transactions={transactions.slice(0, 5)}
              formatMoney={formatMoney}
              formatDate={formatDate}
              onViewAll={() => setActivePage("transactions")}
            />
          </>
        )}

        {/* Deposit Page */}
        {activePage === "deposit" && (
          <section className="form-card">
            <div className="form-heading">
              <div className="action-icon green">＋</div>
              <div>
                <h3>Add Money</h3>
                <p>Deposit money into your wallet</p>
              </div>
            </div>

            <div className="available-balance">
              Available Balance: <strong>{formatMoney(balance)}</strong>
            </div>

            <form onSubmit={handleDeposit}>
              <label>Amount (MMK)</label>
              <input
                type="number"
                name="amount"
                min="1"
                placeholder="Enter amount"
                value={form.amount}
                onChange={handleChange}
                required
              />

              <button className="primary-button deposit-button" type="submit">
                Add Money
              </button>
            </form>
          </section>
        )}

        {/* Transfer Page */}
        {activePage === "transfer" && (
          <section className="form-card">
            <div className="form-heading">
              <div className="action-icon blue">↗</div>
              <div>
                <h3>Send Money</h3>
                <p>Transfer money to another person</p>
              </div>
            </div>

            <div className="available-balance">
              Available Balance: <strong>{formatMoney(balance)}</strong>
            </div>

            <form onSubmit={handleTransfer}>
              <label>Receiver Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter receiver name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter phone number"
                value={form.phone}
                onChange={handleChange}
                required
              />

              <label>Amount (MMK)</label>
              <input
                type="number"
                name="amount"
                min="1"
                placeholder="Enter amount"
                value={form.amount}
                onChange={handleChange}
                required
              />

              <button className="primary-button" type="submit">
                Confirm Transfer
              </button>
            </form>
          </section>
        )}

        {/* Transactions Page */}
        {activePage === "transactions" && (
          <section className="transactions-section">
            <div className="transaction-toolbar">
              <input
                type="text"
                placeholder="Search by name or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All Transactions</option>
                <option value="deposit">Income</option>
                <option value="transfer">Expense</option>
              </select>
            </div>

            <TransactionTable
              transactions={filteredTransactions}
              formatMoney={formatMoney}
              formatDate={formatDate}
            />
          </section>
        )}

        <footer className="footer">
          © 2026 MiniPay. Learning Project Only.
        </footer>
      </main>
    </div>
  );
}

// Reusable Transaction Table Component
function TransactionTable({
  transactions,
  formatMoney,
  formatDate,
  onViewAll,
}) {
  return (
    <section className="table-card">
      <div className="table-heading">
        <h3>Recent Transactions</h3>

        {onViewAll && <button onClick={onViewAll}>View All →</button>}
      </div>

      {transactions.length === 0 ? (
        <div className="empty-state">
          <span>↔</span>
          <p>No transactions found</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="transaction-name">
                      <span
                        className={
                          item.type === "deposit"
                            ? "transaction-avatar income-icon"
                            : "transaction-avatar expense-icon"
                        }
                      >
                        {item.type === "deposit" ? "↓" : "↑"}
                      </span>

                      <div>
                        <strong>{item.name}</strong>
                        <small>{item.phone}</small>
                      </div>
                    </div>
                  </td>

                  <td>{formatDate(item.date)}</td>

                  <td
                    className={
                      item.type === "deposit" ? "income-text" : "expense-text"
                    }
                  >
                    {item.type === "deposit" ? "+" : "-"}
                    {formatMoney(item.amount)}
                  </td>

                  <td>
                    <span className="status-badge">{item.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default App;
