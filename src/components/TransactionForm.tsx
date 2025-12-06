import React, { useState } from "react";
import { createTransaction } from "../api/transactionApi";
import type { Transaction } from "../api/transactionApi";
import "./TransactionForm.css";

interface Props {
    onCreated: (tx: Transaction) => void;
}

interface FormErrors {
    transactionId?: string;
    amount?: string;
    merchant?: string;
    tenpistaName?: string;
    transactionDate?: string;
    global?: string;
}

const TransactionForm: React.FC<Props> = ({ onCreated }) => {
    const [transactionId, setTransactionId] = useState("");
    const [amount, setAmount] = useState("");
    const [merchant, setMerchant] = useState("");
    const [tenpistaName, setTenpistaName] = useState("");
    const [transactionDate, setTransactionDate] = useState("");
    const [errors, setErrors] = useState<FormErrors>({});
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const newErrors: FormErrors = {};

        if (!transactionId) newErrors.transactionId = "Id de transacción requerido";
        if (!amount) newErrors.amount = "Monto requerido";
        else if (Number(amount) <= 0) newErrors.amount = "El monto debe ser positivo";

        if (!merchant) newErrors.merchant = "Giro / comercio requerido";
        if (!tenpistaName) newErrors.tenpistaName = "Nombre de tenpista requerido";
        if (!transactionDate) newErrors.transactionDate = "Fecha requerida";

        const selectedDate = new Date(transactionDate);
        const now = new Date();
        if (selectedDate > now) {
            newErrors.transactionDate = "La fecha no puede ser futura";
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) return;

        try {
            setLoading(true);

            const body = {
                transactionId: Number(transactionId),
                amount: Number(amount),
                merchant,
                tenpistaName,
                transactionDate,
            };

            const response = await createTransaction(body);
            onCreated(response);

            // Resetear formulario
            setTransactionId("");
            setAmount("");
            setMerchant("");
            setTenpistaName("");
            setTransactionDate("");
            setErrors({});
        } catch (err: any) {
            const msg =
                err?.response?.data?.message || "Error al crear la transacción";
            setErrors({ global: msg });
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="tx-form" onSubmit={handleSubmit}>
            <h2 className="tx-form__title">Agregar transacción</h2>

            {errors.global && (
                <div className="tx-form__error-global">{errors.global}</div>
            )}

            <div className="tx-form__field">
                <label htmlFor="transactionId">Id Transacción</label>
                <input
                    id="transactionId"
                    type="text"
                    inputMode="numeric"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                />
                {errors.transactionId && (
                    <span className="tx-form__error">{errors.transactionId}</span>
                )}
            </div>

            <div className="tx-form__field">
                <label htmlFor="amount">Monto (pesos)</label>
                <input
                    id="amount"
                    type="text"
                    inputMode="numeric"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                />
                {errors.amount && (
                    <span className="tx-form__error">{errors.amount}</span>
                )}
            </div>

            <div className="tx-form__field">
                <label htmlFor="merchant">Giro / Comercio</label>
                <input
                    id="merchant"
                    type="text"
                    value={merchant}
                    onChange={(e) => setMerchant(e.target.value)}
                />
                {errors.merchant && (
                    <span className="tx-form__error">{errors.merchant}</span>
                )}
            </div>

            <div className="tx-form__field">
                <label htmlFor="tenpistaName">Nombre Tenpista</label>
                <input
                    id="tenpistaName"
                    type="text"
                    value={tenpistaName}
                    onChange={(e) => setTenpistaName(e.target.value)}
                />
                {errors.tenpistaName && (
                    <span className="tx-form__error">{errors.tenpistaName}</span>
                )}
            </div>

            <div className="tx-form__field">
                <label htmlFor="transactionDate">Fecha de transacción</label>
                <input
                    id="transactionDate"
                    type="datetime-local"
                    value={transactionDate}
                    onChange={(e) => setTransactionDate(e.target.value)}
                />
                {errors.transactionDate && (
                    <span className="tx-form__error">{errors.transactionDate}</span>
                )}
            </div>

            <button className="tx-form__button" type="submit" disabled={loading}>
                {loading ? "Guardando..." : "Crear transacción"}
            </button>
        </form>
    );
};

export default TransactionForm;
