import axios, { AxiosError } from "axios";
import type { Item, Account, Transaction } from "pluggy-js";
import type {
  AccountRecord,
  IdentityRecord,
  DeleteItemResponse,
  TransactionRecord,
  InvestmentRecord,
  InvestmentTransactionRecord,
  LoanRecord,
  CreditCardBillRecord,
} from "../types/pluggy";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

const backendApi = axios.create({
  baseURL: BACKEND_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface PluggyItemRecord {
  item_id: string;
  user_id?: string;
  connector_id?: string;
  connector_name?: string;
  connector_image_url?: string;
  status?: string;
  execution_status?: string;
  last_updated_at?: string;
  created_at?: string;
  webhook_url?: string;
  consecutive_failed_login_attempts?: number;
}

// Response wrapper types
interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export const pluggyApi = {
  getItem: async (itemId: string): Promise<Item> => {
    const response = await backendApi.get<ApiSuccessResponse<Item>>(
      "/api/items",
      {
        params: { itemId },
      }
    );
    return response.data.data;
  },

  getAccounts: async (itemId: string): Promise<Account[]> => {
    const response = await backendApi.get("/api/accounts", {
      params: { itemId },
    });
    return response.data.results || response.data;
  },

  getAccountsFromDb: async (itemId: string): Promise<AccountRecord[]> => {
    const response = await backendApi.get<
      ApiSuccessResponse<{
        total: number;
        totalPages: number;
        page: number;
        results: AccountRecord[];
      }>
    >("/api/accounts", {
      params: { itemId, fromDb: "true" },
    });

    return response.data.data.results;
  },

  getIdentityFromDb: async (itemId: string): Promise<IdentityRecord | null> => {
    try {
      const response = await backendApi.get<ApiSuccessResponse<IdentityRecord>>(
        "/api/identity",
        {
          params: { itemId, fromDb: "true" },
        }
      );
      return response.data.data;
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  saveItem: async (itemData: PluggyItemRecord): Promise<PluggyItemRecord> => {
    const response = await backendApi.post("/api/items", itemData);
    return response.data;
  },

  getItems: async (userId?: string): Promise<PluggyItemRecord[]> => {
    const response = await backendApi.get<
      ApiSuccessResponse<PluggyItemRecord[]>
    >("/api/items", {
      params: { userId },
    });
    return response.data.data;
  },

  deleteItem: async (itemId: string): Promise<DeleteItemResponse> => {
    const response = await backendApi.delete("/api/items", {
      params: { itemId },
    });
    return response.data;
  },

  getTransactions: async (
    accountId: string,
    from?: string,
    to?: string,
    page?: number,
    pageSize?: number
  ): Promise<Transaction[]> => {
    const response = await backendApi.get("/api/transactions", {
      params: { accountId, from, to, page, pageSize },
    });
    return response.data.results || response.data;
  },

  getTransactionsFromDb: async (
    accountId: string,
    limit?: number,
    offset?: number
  ): Promise<TransactionRecord[]> => {
    const response = await backendApi.get<
      ApiSuccessResponse<TransactionRecord[]>
    >("/api/transactions", {
      params: { accountId, fromDb: "true", limit, offset },
    });
    return response.data.data;
  },

  saveTransactions: async (
    transactions: TransactionRecord[]
  ): Promise<TransactionRecord[]> => {
    const response = await backendApi.post("/api/transactions", {
      transactions,
    });
    return response.data;
  },

  deleteTransaction: async (transactionId: string): Promise<void> => {
    await backendApi.delete("/api/transactions", {
      params: { transactionId },
    });
  },

  getInvestmentsFromDb: async (itemId: string): Promise<InvestmentRecord[]> => {
    const response = await backendApi.get<
      ApiSuccessResponse<InvestmentRecord[]>
    >("/api/investments", {
      params: { itemId, fromDb: "true" },
    });
    return response.data.data;
  },

  getInvestmentTransactions: async (
    investmentId: string,
    page?: number,
    pageSize?: number
  ): Promise<InvestmentTransactionRecord[]> => {
    const response = await backendApi.get<
      ApiSuccessResponse<{
        total: number;
        totalPages: number;
        page: number;
        results: InvestmentTransactionRecord[];
      }>
    >("/api/investments", {
      params: { investmentId, transactions: "true", page, pageSize },
    });

    return response.data.data.results;
  },

  saveInvestments: async (
    investments: InvestmentRecord[]
  ): Promise<InvestmentRecord[]> => {
    const response = await backendApi.post("/api/investments", {
      investments,
    });
    return response.data;
  },

  getLoansFromDb: async (itemId: string): Promise<LoanRecord[]> => {
    const response = await backendApi.get<ApiSuccessResponse<LoanRecord[]>>(
      "/api/loans",
      {
        params: { itemId, fromDb: "true" },
      }
    );

    return response.data.data;
  },

  saveLoans: async (loans: LoanRecord[]): Promise<LoanRecord[]> => {
    const response = await backendApi.post("/api/loans", {
      loans,
    });
    return response.data;
  },

  getCreditCardBillsFromDb: async (
    accountId: string
  ): Promise<CreditCardBillRecord[]> => {
    const response = await backendApi.get<
      ApiSuccessResponse<CreditCardBillRecord[]>
    >("/api/bills", {
      params: { accountId, fromDb: "true" },
    });

    return response.data.data;
  },
};
