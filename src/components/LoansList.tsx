import { useEffect, useState } from "react";
import {
  Box,
  Card,
  Text,
  Flex,
  Badge,
  Stack,
  Spinner,
  Button,
} from "@chakra-ui/react";
import { pluggyApi } from "../services/pluggyApi";
import type { LoanRecord } from "../types/pluggy";

interface LoansListProps {
  itemId: string;
  onLoanSelect?: (loan: LoanRecord) => void;
}

const formatCurrency = (amount: number, currency: string = "BRL") => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
  }).format(amount);
};

const formatDate = (dateString?: string | null) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const getLoanTypeLabel = (type?: string) => {
  if (!type) return "Loan";
  return type.replace(/_/g, " ");
};

// Helper to safely convert to string
const toString = (value: unknown): string => {
  if (value === null || value === undefined) return "";
  return String(value);
};

// Helper to safely convert to number
const toNumber = (value: unknown): number | null => {
  if (value === null || value === undefined) return null;
  const num = Number(value);
  return isNaN(num) ? null : num;
};

export const LoansList = ({ itemId, onLoanSelect }: LoansListProps) => {
  const [loans, setLoans] = useState<LoanRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLoans = async () => {
      if (!itemId) {
        setIsLoading(false);
        setLoans([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        // pluggyApi.getLoansFromDb already extracts response.data.data
        const loansData = await pluggyApi.getLoansFromDb(itemId);
        
        // Ensure we always set an array
        setLoans(Array.isArray(loansData) ? loansData : []);
      } catch (err) {
        console.error('Error fetching loans:', err);
        setError(
          err instanceof Error ? err.message : "Failed to load loans"
        );
        setLoans([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLoans();
  }, [itemId]);

  if (isLoading) {
    return (
      <Flex justify="center" align="center" minH="200px">
        <Spinner size="xl" color="brand.500" />
      </Flex>
    );
  }

  if (error) {
    return (
      <Card.Root p={4}>
        <Text color="red.500">{error}</Text>
      </Card.Root>
    );
  }

  if (loans.length === 0) {
    return (
      <Card.Root p={8}>
        <Text textAlign="center" color="gray.500">
          No loans found for this item.
        </Text>
      </Card.Root>
    );
  }

  return (
    <Stack gap={4}>
      {loans.map((loan) => {
        // Extract typed values safely
        const productName = toString(loan.product_name);
        const contractNumber = toString(loan.contract_number);
        const ipocCode = toString(loan.ipoc_code);
        const loanType = toString(loan.type);
        const contractAmount = toNumber(loan.contract_amount);
        const dueDate = toString(loan.due_date);
        const contractDate = toString(loan.contract_date);
        const firstInstallmentDueDate = toString(loan.first_installment_due_date);
        const installmentPeriodicity = toString(loan.installment_periodicity);
        const amortizationScheduled = toString(loan.amortization_scheduled);
        const cnpjConsignee = toString(loan.cnpj_consignee);
        
        // Complex objects
        const interestRates = loan.interest_rates as Array<{
          taxType?: string;
          preFixedRate?: number;
          postFixedRate?: number;
          taxPeriodicity?: string;
        }> | undefined;
        
        const installments = loan.installments as {
          dueInstallments?: number;
          paidInstallments?: number;
          pastDueInstallments?: number;
          totalNumberOfInstallments?: number;
        } | undefined;
        
        const payments = loan.payments as {
          contractOutstandingBalance?: number;
        } | undefined;

        return (
          <Card.Root key={loan.loan_id} p={4}>
            <Flex justify="space-between" align="start">
              <Box flex={1}>
                <Flex gap={2} align="center" mb={2} wrap="wrap">
                  <Text fontWeight="bold" fontSize="lg">
                    {productName || "Loan"}
                  </Text>
                  {loanType && (
                    <Badge colorScheme="orange">
                      {getLoanTypeLabel(loanType)}
                    </Badge>
                  )}
                </Flex>

                <Stack gap={1}>
                  {contractNumber && (
                    <Text fontSize="sm" color="gray.600">
                      Contract: {contractNumber}
                    </Text>
                  )}

                  {ipocCode && (
                    <Text fontSize="xs" color="gray.500">
                      IPOC: {ipocCode}
                    </Text>
                  )}

                  {contractDate && (
                    <Text fontSize="sm" color="gray.600">
                      Contract Date: {formatDate(contractDate)}
                    </Text>
                  )}

                  {dueDate && (
                    <Text fontSize="sm" color="gray.600">
                      Due Date: {formatDate(dueDate)}
                    </Text>
                  )}

                  {firstInstallmentDueDate && (
                    <Text fontSize="xs" color="gray.500">
                      First Installment: {formatDate(firstInstallmentDueDate)}
                    </Text>
                  )}

                  {installmentPeriodicity && (
                    <Text fontSize="xs" color="gray.500">
                      Periodicity: {installmentPeriodicity}
                    </Text>
                  )}

                  {amortizationScheduled && (
                    <Text fontSize="xs" color="gray.500">
                      Amortization: {amortizationScheduled}
                    </Text>
                  )}

                  {cnpjConsignee && (
                    <Text fontSize="xs" color="gray.500">
                      Consignee CNPJ: {cnpjConsignee}
                    </Text>
                  )}

                  {interestRates && interestRates.length > 0 && (
                    <Box mt={1} pt={1} borderTop="1px solid" borderColor="gray.200">
                      <Text fontSize="xs" fontWeight="semibold" color="gray.600">
                        Interest Rates:
                      </Text>
                      {interestRates.map((rate, idx) => (
                        <Text key={idx} fontSize="xs" color="blue.600">
                          {rate.preFixedRate && `Pre: ${rate.preFixedRate}%`}
                          {rate.postFixedRate && ` | Post: ${rate.postFixedRate}%`}
                          {rate.taxPeriodicity && ` (${rate.taxPeriodicity})`}
                        </Text>
                      ))}
                    </Box>
                  )}

                  {installments && (
                    <Box mt={1} pt={1} borderTop="1px solid" borderColor="gray.200">
                      <Text fontSize="xs" fontWeight="semibold" color="gray.600">
                        Installments:
                      </Text>
                      {installments.totalNumberOfInstallments !== undefined && (
                        <Text fontSize="xs" color="gray.500">
                          Total: {installments.totalNumberOfInstallments}
                        </Text>
                      )}
                      {installments.paidInstallments !== undefined && (
                        <Text fontSize="xs" color="green.600">
                          Paid: {installments.paidInstallments}
                        </Text>
                      )}
                      {installments.dueInstallments !== undefined && (
                        <Text fontSize="xs" color="orange.600">
                          Due: {installments.dueInstallments}
                        </Text>
                      )}
                      {installments.pastDueInstallments !== undefined && 
                       installments.pastDueInstallments > 0 && (
                        <Text fontSize="xs" color="red.600">
                          Past Due: {installments.pastDueInstallments}
                        </Text>
                      )}
                    </Box>
                  )}
                </Stack>
              </Box>

              <Box textAlign="right" ml={4}>
                {contractAmount !== null && (
                  <Text fontSize="2xl" fontWeight="bold" color="brand.600">
                    {formatCurrency(
                      contractAmount,
                      toString(loan.currency_code) || "BRL"
                    )}
                  </Text>
                )}

                {payments?.contractOutstandingBalance !== undefined && 
                 payments.contractOutstandingBalance !== null && (
                  <Text fontSize="lg" fontWeight="semibold" color="orange.600" mt={1}>
                    Outstanding: {formatCurrency(
                      payments.contractOutstandingBalance,
                      toString(loan.currency_code) || "BRL"
                    )}
                  </Text>
                )}
              </Box>
            </Flex>

            {onLoanSelect && (
              <Button
                size="sm"
                variant="outline"
                mt={4}
                onClick={() => onLoanSelect(loan)}
              >
                View Details
              </Button>
            )}
          </Card.Root>
        );
      })}
    </Stack>
  );
};