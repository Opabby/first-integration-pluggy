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
import type { InvestmentTransactionRecord } from "../types/pluggy";

interface InvestmentTransactionsListProps {
  investmentId: string;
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

const getTransactionTypeColor = (type: string) => {
  switch (type) {
    case "BUY":
      return "green";
    case "SELL":
      return "red";
    case "DIVIDEND":
      return "blue";
    case "SPLIT":
    case "BONUS":
      return "purple";
    default:
      return "gray";
  }
};

export const InvestmentTransactionsList = ({ 
  investmentId 
}: InvestmentTransactionsListProps) => {
  const [transactions, setTransactions] = useState<InvestmentTransactionRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);

  useEffect(() => {
    if (!investmentId) {
      setIsLoading(false);
      setTransactions([]);
      return;
    }
    
    const fetchTransactions = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // pluggyApi.getInvestmentTransactions already extracts response.data.data.results
        const transactionsData = await pluggyApi.getInvestmentTransactions(
          investmentId,
          page,
          pageSize
        );
        
        // Ensure we always set an array
        setTransactions(Array.isArray(transactionsData) ? transactionsData : []);
      } catch (err) {
        console.error('Error fetching investment transactions:', err);
        setError(
          err instanceof Error ? err.message : "Failed to load investment transactions"
        );
        setTransactions([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTransactions();
  }, [investmentId, page, pageSize]);

  const loadMore = () => {
    setPage((prev) => prev + 1);
  };

  const loadPrevious = () => {
    setPage((prev) => Math.max(1, prev - 1));
  };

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

  if (transactions.length === 0) {
    return (
      <Card.Root p={8}>
        <Text textAlign="center" color="gray.500">
          No transactions found for this investment.
        </Text>
      </Card.Root>
    );
  }

  return (
    <Box>
      <Stack gap={2}>
        {transactions.map((transaction) => (
          <Card.Root key={transaction.id} p={4}>
            <Flex justify="space-between" align="start">
              <Box flex={1}>
                <Flex gap={2} align="center" mb={1} wrap="wrap">
                  {transaction.description ? (
                    <Text fontWeight="semibold">{transaction.description}</Text>
                  ) : (
                    <Text fontWeight="semibold">
                      {transaction.type} Transaction
                    </Text>
                  )}
                  
                  <Badge 
                    colorScheme={getTransactionTypeColor(transaction.type)} 
                    size="sm"
                  >
                    {transaction.type}
                  </Badge>

                  {transaction.movementType && (
                    <Badge 
                      colorScheme={transaction.movementType === "CREDIT" ? "green" : "orange"}
                      size="sm"
                    >
                      {transaction.movementType}
                    </Badge>
                  )}
                </Flex>

                <Stack gap={1} mt={2}>
                  <Text fontSize="sm" color="gray.600">
                    Date: {formatDate(transaction.date)}
                  </Text>

                  {transaction.tradeDate && transaction.tradeDate !== transaction.date && (
                    <Text fontSize="xs" color="gray.500">
                      Trade Date: {formatDate(transaction.tradeDate)}
                    </Text>
                  )}

                  {transaction.quantity !== undefined && transaction.quantity !== null && (
                    <Text fontSize="sm" color="gray.600">
                      Quantity: {transaction.quantity}
                    </Text>
                  )}

                  {transaction.brokerageNumber && (
                    <Text fontSize="xs" color="gray.500">
                      Brokerage: {transaction.brokerageNumber}
                    </Text>
                  )}
                </Stack>
              </Box>

              <Box textAlign="right" ml={4}>
                {transaction.amount !== undefined && transaction.amount !== null && (
                  <Text 
                    fontSize="lg" 
                    fontWeight="bold" 
                    color={transaction.type === "BUY" ? "red.600" : "green.600"}
                  >
                    {transaction.type === "SELL" ? "+" : "-"}
                    {formatCurrency(
                      Math.abs(transaction.amount),
                      transaction.currencyCode || "BRL"
                    )}
                  </Text>
                )}

                {transaction.value !== undefined && transaction.value !== null && (
                  <Text fontSize="sm" color="gray.600" mt={1}>
                    Unit Value: {formatCurrency(
                      transaction.value,
                      transaction.currencyCode || "BRL"
                    )}
                  </Text>
                )}

                {transaction.netAmount !== undefined && transaction.netAmount !== null && (
                  <Text fontSize="xs" color="gray.500" mt={1}>
                    Net: {formatCurrency(
                      transaction.netAmount,
                      transaction.currencyCode || "BRL"
                    )}
                  </Text>
                )}

                {transaction.expenses !== undefined && transaction.expenses !== null && (
                  <Text fontSize="xs" color="red.500" mt={1}>
                    Expenses: {formatCurrency(
                      transaction.expenses,
                      transaction.currencyCode || "BRL"
                    )}
                  </Text>
                )}

                {transaction.agreedRate !== undefined && transaction.agreedRate !== null && (
                  <Text fontSize="xs" color="blue.500" mt={1}>
                    Rate: {transaction.agreedRate}%
                  </Text>
                )}
              </Box>
            </Flex>
          </Card.Root>
        ))}
      </Stack>

      <Flex justify="space-between" align="center" mt={4}>
        <Button 
          onClick={loadPrevious} 
          size="sm" 
          variant="outline"
          disabled={page === 1}
        >
          Previous
        </Button>

        <Text fontSize="sm" color="gray.600">
          Page {page} - Showing {transactions.length} transactions
        </Text>

        <Button 
          onClick={loadMore} 
          size="sm" 
          variant="outline"
          disabled={transactions.length < pageSize}
        >
          Next
        </Button>
      </Flex>
    </Box>
  );
};