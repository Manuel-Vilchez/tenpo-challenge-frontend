import React, { useState } from "react";
import type { Transaction } from "../api/transactionApi";
import "./TransactionList.css";

interface Props {
  transactions: Transaction[];
}

const TransactionList: React.FC<Props> = ({ transactions }) => {
  const [sortField, setSortField] = useState<keyof Transaction | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const handleSort = (field: keyof Transaction) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // 🔥 Helper para mostrar flecha ↑ ↓
  const getArrow = (field: keyof Transaction) => {
    if (sortField !== field) return "";
    return sortDirection === "asc" ? " ↑" : " ↓";
  };

  const sortedTransactions = sortField
    ? [...transactions].sort((a, b) => {
        if (sortField === "transactionDate") {
          const x = new Date(a.transactionDate).getTime();
          const y = new Date(b.transactionDate).getTime();
          return sortDirection === "asc" ? x - y : y - x;
        }

        if (
          sortField === "id" ||
          sortField === "transactionId" ||
          sortField === "amount"
        ) {
          const x = Number(a[sortField] ?? 0);
          const y = Number(b[sortField] ?? 0);
          return sortDirection === "asc" ? x - y : y - x;
        }

        const x = String(a[sortField] ?? "");
        const y = String(b[sortField] ?? "");
        return sortDirection === "asc"
          ? x.localeCompare(y)
          : y.localeCompare(x);
      })
    : transactions;

  return (
    <div className="tx-list">
      <h2 className="tx-list__title">Transacciones</h2>

      {transactions.length === 0 ? (
        <p className="tx-list__empty">No hay transacciones registradas.</p>
      ) : (
        <div className="tx-list__table-wrapper">
          <table className="tx-list__table">
            <thead>
              <tr>
                <th onClick={() => handleSort("transactionId")}>
                  Id Transacción{getArrow("transactionId")}
                </th>
                <th onClick={() => handleSort("amount")}>
                  Monto{getArrow("amount")}
                </th>
                <th onClick={() => handleSort("merchant")}>
                  Comercio{getArrow("merchant")}
                </th>
                <th onClick={() => handleSort("tenpistaName")}>
                  Tenpista{getArrow("tenpistaName")}
                </th>
                <th onClick={() => handleSort("transactionDate")}>
                  Fecha{getArrow("transactionDate")}
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedTransactions.map((t) => (
                <tr key={t.id ?? t.transactionId}>
                  <td>{t.transactionId}</td>
                  <td>${t.amount.toFixed(2)}</td>
                  <td>{t.merchant}</td>
                  <td>{t.tenpistaName}</td>
                  <td>{new Date(t.transactionDate).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TransactionList;
