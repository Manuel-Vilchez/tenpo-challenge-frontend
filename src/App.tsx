import React, { useEffect, useState } from "react";
import { getTransactions, type Transaction } from "./api/transactionApi";
import TransactionForm from "./components/TransactionForm";
import TransactionList from "./components/TransactionList";
import "./App.css";

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const data = await getTransactions();
      setTransactions(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  const handleCreated = (tx: Transaction) => {
    setTransactions((prev) => [tx, ...prev]);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Tenpista – Transacciones</h1>
        <p className="app-subtitle">
          Registra y visualiza las transacciones realizadas por los tenpistas.
        </p>
      </header>

      <main className="app-main">
        <section className="card">
          <TransactionForm onCreated={handleCreated} />
        </section>

        <section className="card">
          {loading ? (
            <p className="empty-state">Cargando transacciones...</p>
          ) : (
            <TransactionList transactions={transactions} />
          )}
        </section>
      </main>
    </div>
  );
};

export default App;
