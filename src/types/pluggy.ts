import type { 
  Item, 
  Account, 
  Transaction, 
  Connector 
} from 'pluggy-js';

export type { Item, Account, Transaction, Connector };

export interface ConnectToken {
  accessToken: string;
  expiresAt: string;
}

export interface PluggyConnectOptions {
  connectToken: string;
  includeSandbox?: boolean;
  connectorTypes?: Array<'PERSONAL_BANK' | 'BUSINESS_BANK' | 'INVESTMENT'>;
  countries?: string[];
  products?: Array<'ACCOUNTS' | 'CREDIT_CARDS' | 'TRANSACTIONS' | 'INVESTMENTS'>;
}

export interface PluggySuccessData {
  item: Item;
}

export interface PluggyErrorData {
  message: string;
  data?: {
    item?: Item;
  };
}

export interface BankData {
  transferNumber?: string;
  closingBalance?: number;
  [key: string]: unknown;
}

export interface CreditData {
  level?: string;
  brand?: string;
  balanceCloseDate?: string;
  balanceDueDate?: string;
  availableCreditLimit?: number;
  balanceForeignCurrency?: number | null;
  minimumPayment?: number;
  creditLimit?: number;
  isLimitFlexible?: boolean;
  holderType?: string;
  status?: string;
  disaggregatedCreditLimits?: DisaggregatedCreditLimits | null;
  additionalCards?: unknown | null;
  [key: string]: unknown;
}

export interface DisaggregatedCreditLimits {
  purchases?: number;
  cash?: number;
  installments?: number;
  [key: string]: unknown;
}

export interface AccountRecord {
  id: string;
  itemId: string;
  type: 'BANK' | 'CREDIT' | 'PAYMENT_ACCOUNT';
  subtype?: string;
  number?: string;
  name: string;
  marketingName?: string;
  balance?: number;
  currencyCode?: string;
  owner?: string;
  taxNumber?: string;
  bankData?: BankData | null;
  creditData?: CreditData | null;
  disaggregatedCreditLimits?: DisaggregatedCreditLimits | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Address {
  fullAddress?: string;
  primaryAddress?: string;
  city?: string;
  postalCode?: string;
  state?: string;
  country?: string;
  type?: string;
  [key: string]: unknown;
}

export interface PhoneNumber {
  type?: string;
  value?: string;
  [key: string]: unknown;
}

export interface Email {
  type?: string;
  value?: string;
  [key: string]: unknown;
}

export interface Relation {
  type?: string;
  name?: string;
  document?: string;
  [key: string]: unknown;
}

export interface IdentityRecord {
  identity_id: string;
  item_id: string;
  full_name?: string;
  company_name?: string;
  document?: string;
  document_type?: string;
  tax_number?: string;
  job_title?: string;
  birth_date?: string;
  investor_profile?: string;
  establishment_code?: string;
  establishment_name?: string;
  addresses?: Address[] | null;
  phone_numbers?: PhoneNumber[] | null;
  emails?: Email[] | null;
  relations?: Relation[] | null;
  created_at?: string;
  updated_at?: string;
}

export interface DeleteItemResponse {
  success: boolean;
  message: string;
  itemId: string;
  warnings?: string[];
}

export interface TransactionRecord {
  account_id: string;
  transaction_id: string;
  date: string;
  description: string;
  description_raw?: string;
  amount: number;
  amount_in_account_currency?: number;
  balance?: number;
  currency_code?: string;
  category?: string;
  category_id?: string;
  provider_code?: string;
  provider_id?: string;
  status?: 'POSTED' | 'PENDING';
  type: 'CREDIT' | 'DEBIT';
  operation_type?: string;
  operation_category?: string;
  payment_data?: Record<string, unknown> | null;
  credit_card_metadata?: Record<string, unknown> | null;
  merchant?: Record<string, unknown> | null;
  created_at?: string;
  updated_at?: string;
}

export interface InvestmentRecord {
  investment_id: string;
  item_id: string;
  name: string;
  code?: string | null;
  isin?: string | null;
  number?: string | null;
  owner?: string | null;
  currency_code?: string;
  type?: string;
  subtype?: string;
  last_month_rate?: number | null;
  last_twelve_months_rate?: number | null;
  annual_rate?: number | null;
  date?: string;
  value?: number | null;
  quantity?: number | null;
  amount?: number | null;
  balance?: number | null;
  taxes?: number | null;
  taxes2?: number | null;
  due_date?: string | null;
  rate?: number | null;
  rate_type?: string | null;
  fixed_annual_rate?: number | null;
  issuer?: string | null;
  issue_date?: string | null;
  amount_profit?: number | null;
  amount_withdrawal?: number | null;
  amount_original?: number | null;
  status?: string;
  institution?: {
    name?: string;
    number?: string;
  } | null;
  metadata?: string;
  provider_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface InvestmentTransactionRecord {
  id: string;
  investmentId?: string;
  amount: number;
  description?: string | null;
  value: number;
  quantity: number;
  tradeDate: string;
  date: string;
  type: "BUY" | "SELL" | "DIVIDEND" | "SPLIT" | "BONUS";
  netAmount?: number | null;
  brokerageNumber?: string | null;
  expenses?: number | null;
  agreedRate?: number | null;
  movementType?: "CREDIT" | "DEBIT";
  currencyCode?: string;
}

export interface LoanRecord {
  loan_id: string;
  item_id: string;
  product_name: string;
  type?: string;
  subtype?: string;
  contract_number?: string;
  balance?: number;
  currency_code?: string;
  principal_debt?: number;
  outstanding_balance?: number;
  interest_rate?: number;
  due_date?: string;
  minimum_payment?: number;
  owner?: string;
  contracted_amount?: number;
  current_debt_amount?: number;
  installments_to_pay?: string;
  installment_frequency?: string;
  cet?: number;
  date?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

export interface FinanceCharge {
  id: string;
  type: string;
  amount: number;
  currencyCode: string;
  additionalInfo?: string | null;
}

export interface CreditCardBillRecord {
  bill_id: string;
  account_id: string;
  due_date: string;
  total_amount: number;
  total_amount_currency_code?: string;
  minimum_payment_amount?: number | null;
  allows_installments?: boolean | null;
  finance_charges?: FinanceCharge[];
  created_at?: string;
  updated_at?: string;
}