import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import TransactionList from "./TransactionList";
import type { Transaction } from "../api/transactionApi";

describe("TransactionList", () => {
  it("muestra estado vacío cuando no hay transacciones", () => {
    render(<TransactionList transactions={[]} />);

    expect(
      screen.getByText(/No hay transacciones registradas/i)
    ).toBeDefined();
  });

  it("renderiza la tabla con las transacciones", () => {
    const txs: Transaction[] = [
      {
        id: 1,
        transactionId: 2,
        amount: 200,
        merchant: "Retail",
        tenpistaName: "Manuel test2",
        transactionDate: "2025-12-05T14:23:00",
      },
      {
        id: 2,
        transactionId: 1,
        amount: 300,
        merchant: "Retail",
        tenpistaName: "Manuel test",
        transactionDate: "2025-12-04T19:02:00",
      },
    ];

    render(<TransactionList transactions={txs} />);

    expect(screen.getByText("Id Transacción")).toBeDefined();
    expect(screen.getByText("Monto")).toBeDefined();
    expect(screen.getByText("Comercio")).toBeDefined();
    expect(screen.getByText("Tenpista")).toBeDefined();
    expect(screen.getByText("Fecha")).toBeDefined();

    // filas
    expect(screen.getByText("2")).toBeDefined();
    expect(screen.getByText("$200.00")).toBeDefined();
    expect(screen.getByText("Manuel test2")).toBeDefined();

    expect(screen.getByText("1")).toBeDefined();
    expect(screen.getByText("$300.00")).toBeDefined();
    expect(screen.getByText("Manuel test")).toBeDefined();
  });
});
