import axiosClient from "./axiosClient";

export interface Transaction {
  id?: number;
  transactionId: number;
  amount: number;
  merchant: string;
  tenpistaName: string;
  transactionDate: string; // ISO
}

export const getTransactions = async (): Promise<Transaction[]> => {
  const res = await axiosClient.get<Transaction[]>("/transactions");
  return res.data;
};

export const createTransaction = async (
  tx: Omit<Transaction, "id">
): Promise<Transaction> => {
  const res = await axiosClient.post<Transaction>("/transactions", tx);
  return res.data;
};
