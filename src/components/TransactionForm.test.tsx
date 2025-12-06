import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import TransactionForm from "./TransactionForm";
import { createTransaction } from "../api/transactionApi";
import type { Transaction } from "../api/transactionApi";

vi.mock("../api/transactionApi", () => ({
    createTransaction: vi.fn(),
}));

const mockCreateTransaction = createTransaction as unknown as ReturnType<typeof vi.fn>;

const formatForInput = (date: Date) => {
    const pad = (n: number) => n.toString().padStart(2, "0");

    const yyyy = date.getFullYear();
    const mm = pad(date.getMonth() + 1);
    const dd = pad(date.getDate());
    const hh = pad(date.getHours());
    const min = pad(date.getMinutes());

    return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
};

describe("TransactionForm", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("muestra errores de validación cuando se envía vacío", async () => {
        const handleCreated = vi.fn();
        render(<TransactionForm onCreated={handleCreated} />);

        fireEvent.click(screen.getByRole("button", { name: /crear transacción/i }));

        expect(await screen.findByText(/Id de transacción requerido/i)).toBeDefined();
        expect(screen.getByText(/Monto requerido/i)).toBeDefined();
        expect(screen.getByText(/Giro \/ comercio requerido/i)).toBeDefined();
        expect(screen.getByText(/Nombre de tenpista requerido/i)).toBeDefined();
        expect(screen.getByText(/Fecha requerida/i)).toBeDefined();

        expect(handleCreated).not.toHaveBeenCalled();
    });

    it("muestra error si el monto es negativo", async () => {
        const handleCreated = vi.fn();
        render(<TransactionForm onCreated={handleCreated} />);

        fireEvent.change(screen.getByLabelText(/Id Transacción/i), {
            target: { value: "1" },
        });
        fireEvent.change(screen.getByLabelText(/Monto \(pesos\)/i), {
            target: { value: "-10" },
        });
        fireEvent.change(screen.getByLabelText(/Giro \/ Comercio/i), {
            target: { value: "Retail" },
        });
        fireEvent.change(screen.getByLabelText(/Nombre Tenpista/i), {
            target: { value: "Manuel" },
        });

        const past = new Date(Date.now() - 60 * 1000);
        fireEvent.change(screen.getByLabelText(/Fecha de transacción/i), {
            target: { value: formatForInput(past) },
        });

        fireEvent.click(screen.getByRole("button", { name: /crear transacción/i }));

        expect(await screen.findByText(/El monto debe ser positivo/i)).toBeDefined();
        expect(handleCreated).not.toHaveBeenCalled();
        expect(mockCreateTransaction).not.toHaveBeenCalled();
    });

    it("muestra error si la fecha es futura", async () => {
        const handleCreated = vi.fn();
        render(<TransactionForm onCreated={handleCreated} />);

        fireEvent.change(screen.getByLabelText(/Id Transacción/i), {
            target: { value: "1" },
        });
        fireEvent.change(screen.getByLabelText(/Monto \(pesos\)/i), {
            target: { value: "100" },
        });
        fireEvent.change(screen.getByLabelText(/Giro \/ Comercio/i), {
            target: { value: "Retail" },
        });
        fireEvent.change(screen.getByLabelText(/Nombre Tenpista/i), {
            target: { value: "Manuel" },
        });

        const future = new Date(Date.now() + 60 * 60 * 1000);
        fireEvent.change(screen.getByLabelText(/Fecha de transacción/i), {
            target: { value: formatForInput(future) },
        });

        fireEvent.click(screen.getByRole("button", { name: /crear transacción/i }));

        expect(await screen.findByText(/La fecha no puede ser futura/i)).toBeDefined();
        expect(handleCreated).not.toHaveBeenCalled();
        expect(mockCreateTransaction).not.toHaveBeenCalled();
    });

    it("envía formulario válido, llama a la API y limpia campos", async () => {
        const handleCreated = vi.fn();
        const nowPast = new Date(Date.now() - 60 * 1000);
        const dateStr = formatForInput(nowPast);

        const backendResponse: Transaction = {
            id: 1,
            transactionId: 10,
            amount: 200,
            merchant: "Retail",
            tenpistaName: "Manuel",
            transactionDate: new Date(nowPast).toISOString(),
        };

        mockCreateTransaction.mockResolvedValueOnce(backendResponse);

        render(<TransactionForm onCreated={handleCreated} />);

        fireEvent.change(screen.getByLabelText(/Id Transacción/i), {
            target: { value: "10" },
        });
        fireEvent.change(screen.getByLabelText(/Monto \(pesos\)/i), {
            target: { value: "200" },
        });
        fireEvent.change(screen.getByLabelText(/Giro \/ Comercio/i), {
            target: { value: "Retail" },
        });
        fireEvent.change(screen.getByLabelText(/Nombre Tenpista/i), {
            target: { value: "Manuel" },
        });
        fireEvent.change(screen.getByLabelText(/Fecha de transacción/i), {
            target: { value: dateStr },
        });

        fireEvent.click(screen.getByRole("button", { name: /crear transacción/i }));

        await waitFor(() => {
            expect(mockCreateTransaction).toHaveBeenCalledTimes(1);
        });

        expect(mockCreateTransaction).toHaveBeenCalledWith({
            transactionId: 10,
            amount: 200,
            merchant: "Retail",
            tenpistaName: "Manuel",
            transactionDate: dateStr,
        });

        expect(handleCreated).toHaveBeenCalledWith(backendResponse);

        // inputs reseteados
        expect(screen.getByLabelText(/Id Transacción/i)).toHaveValue("");
        expect(screen.getByLabelText(/Monto \(pesos\)/i)).toHaveValue("");
        expect(screen.getByLabelText(/Giro \/ Comercio/i)).toHaveValue("");
        expect(screen.getByLabelText(/Nombre Tenpista/i)).toHaveValue("");
        expect(screen.getByLabelText(/Fecha de transacción/i)).toHaveValue("");
    });

    it("muestra error global cuando el backend devuelve mensaje de error", async () => {
        const handleCreated = vi.fn();
        const nowPast = new Date(Date.now() - 60 * 1000);
        const dateStr = formatForInput(nowPast);

        mockCreateTransaction.mockRejectedValueOnce({
            response: {
                data: {
                    message: "Transaction date cannot be in the future",
                },
            },
        });

        render(<TransactionForm onCreated={handleCreated} />);

        fireEvent.change(screen.getByLabelText(/Id Transacción/i), {
            target: { value: "10" },
        });
        fireEvent.change(screen.getByLabelText(/Monto \(pesos\)/i), {
            target: { value: "200" },
        });
        fireEvent.change(screen.getByLabelText(/Giro \/ Comercio/i), {
            target: { value: "Retail" },
        });
        fireEvent.change(screen.getByLabelText(/Nombre Tenpista/i), {
            target: { value: "Manuel" },
        });
        fireEvent.change(screen.getByLabelText(/Fecha de transacción/i), {
            target: { value: dateStr },
        });

        fireEvent.click(screen.getByRole("button", { name: /crear transacción/i }));

        expect(
            await screen.findByText(/Transaction date cannot be in the future/i)
        ).toBeDefined();

        expect(handleCreated).not.toHaveBeenCalled();
    });
});
