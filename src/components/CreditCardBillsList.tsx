import { useEffect, useState } from "react";
import {
  Box,
  Card,
  Text,
  Flex,
  Badge,
  Stack,
  Spinner,
} from "@chakra-ui/react";
import { pluggyApi } from "../services/pluggyApi";
import type { CreditCardBillRecord } from "../types/pluggy";

interface CreditCardBillsListProps {
  accountId: string;
}

const formatCurrency = (amount: number, currency: string = "BRL") => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

// Type for finance charges
interface FinanceCharge {
  id: string;
  type: string;
  amount: number;
  currencyCode: string;
  additionalInfo?: string | null;
}

export const CreditCardBillsList = ({ accountId }: CreditCardBillsListProps) => {
  const [bills, setBills] = useState<CreditCardBillRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBills = async () => {
      if (!accountId) {
        setIsLoading(false);
        setBills([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        // pluggyApi.getCreditCardBillsFromDb already extracts response.data.data
        const billsData = await pluggyApi.getCreditCardBillsFromDb(accountId);
        
        // Ensure we always set an array
        setBills(Array.isArray(billsData) ? billsData : []);
      } catch (err) {
        console.error('Error fetching bills:', err);
        setError(
          err instanceof Error ? err.message : "Failed to load credit card bills"
        );
        setBills([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBills();
  }, [accountId]);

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

  if (bills.length === 0) {
    return (
      <Card.Root p={8}>
        <Text textAlign="center" color="gray.500">
          No credit card bills found for this account.
        </Text>
      </Card.Root>
    );
  }

  // Sort bills by due_date in descending order (most recent first)
  const sortedBills = [...bills].sort((a, b) => {
    const dateA = new Date(a.due_date).getTime();
    const dateB = new Date(b.due_date).getTime();
    return dateB - dateA;
  });

  return (
    <Box>
      <Stack gap={4}>
        {sortedBills.map((bill) => {
          const dueDate = new Date(bill.due_date);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const isOverdue = dueDate < today;
          const isDueSoon = dueDate >= today && dueDate <= new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

          // Type cast finance_charges
          const financeCharges = bill.finance_charges as FinanceCharge[] | undefined;
          const totalFinanceCharges = financeCharges?.reduce((sum, charge) => sum + charge.amount, 0) || 0;

          return (
            <Card.Root key={bill.bill_id} p={4}>
              <Flex justify="space-between" align="start">
                <Box flex={1}>
                  <Flex gap={2} align="center" mb={2} wrap="wrap">
                    <Text fontWeight="bold" fontSize="lg">
                      Credit Card Bill
                    </Text>
                    {isOverdue && (
                      <Badge colorScheme="red" size="sm">
                        OVERDUE
                      </Badge>
                    )}
                    {!isOverdue && isDueSoon && (
                      <Badge colorScheme="orange" size="sm">
                        DUE SOON
                      </Badge>
                    )}
                    {bill.allows_installments && (
                      <Badge colorScheme="blue" size="sm">
                        INSTALLMENTS ALLOWED
                      </Badge>
                    )}
                  </Flex>

                  <Stack gap={1}>
                    <Text fontSize="sm" color="gray.600">
                      Due Date: {formatDate(bill.due_date)}
                    </Text>

                    {bill.minimum_payment_amount !== undefined && 
                     bill.minimum_payment_amount !== null && (
                      <Text fontSize="sm" color="orange.600">
                        Minimum Payment: {formatCurrency(
                          bill.minimum_payment_amount,
                          bill.total_amount_currency_code || "BRL"
                        )}
                      </Text>
                    )}

                    {financeCharges && financeCharges.length > 0 && (
                      <Box mt={2} pt={2} borderTop="1px solid" borderColor="gray.200">
                        <Text fontSize="xs" fontWeight="semibold" color="gray.600" mb={1}>
                          Finance Charges:
                        </Text>
                        <Stack gap={1}>
                          {financeCharges.map((charge) => (
                            <Flex key={charge.id} justify="space-between" align="center">
                              <Text fontSize="xs" color="gray.500">
                                {charge.type.replace(/_/g, " ")}
                              </Text>
                              <Text fontSize="xs" color="red.600" fontWeight="medium">
                                {formatCurrency(charge.amount, charge.currencyCode)}
                              </Text>
                            </Flex>
                          ))}
                          {totalFinanceCharges > 0 && (
                            <Flex 
                              justify="space-between" 
                              align="center" 
                              pt={1} 
                              borderTop="1px solid" 
                              borderColor="gray.200"
                            >
                              <Text fontSize="xs" color="gray.600" fontWeight="semibold">
                                Total Charges:
                              </Text>
                              <Text fontSize="xs" color="red.600" fontWeight="bold">
                                {formatCurrency(totalFinanceCharges, bill.total_amount_currency_code || "BRL")}
                              </Text>
                            </Flex>
                          )}
                        </Stack>
                      </Box>
                    )}
                  </Stack>
                </Box>

                <Box textAlign="right" ml={4}>
                  <Text
                    fontSize="2xl"
                    fontWeight="bold"
                    color="red.600"
                  >
                    {formatCurrency(
                      bill.total_amount,
                      bill.total_amount_currency_code || "BRL"
                    )}
                  </Text>

                  {totalFinanceCharges > 0 && (
                    <Text fontSize="sm" color="gray.500" mt={1}>
                      Base: {formatCurrency(
                        bill.total_amount - totalFinanceCharges,
                        bill.total_amount_currency_code || "BRL"
                      )}
                    </Text>
                  )}

                  {bill.minimum_payment_amount !== undefined && 
                   bill.minimum_payment_amount !== null &&
                   bill.minimum_payment_amount > 0 && (
                    <Text fontSize="xs" color="orange.600" mt={1}>
                      {((bill.minimum_payment_amount / bill.total_amount) * 100).toFixed(0)}% minimum
                    </Text>
                  )}
                </Box>
              </Flex>
            </Card.Root>
          );
        })}
      </Stack>
    </Box>
  );
};