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
import type { InvestmentRecord } from "../types/pluggy";

interface InvestmentsListProps {
  itemId: string;
  onInvestmentSelect?: (investment: InvestmentRecord) => void;
}

const formatCurrency = (amount: number, currency: string = "BRL") => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
  }).format(amount);
};

const getInvestmentTypeLabel = (type?: string) => {
  if (!type) return "Investment";
  return type.replace(/_/g, " ");
};

const formatInvestmentSubtype = (subtype?: string) => {
  if (!subtype) return "";
  return subtype.replace(/_/g, " ");
};

const getStatusColor = (status?: string) => {
  switch (status) {
    case "ACTIVE":
      return "green";
    case "TOTAL_WITHDRAWAL":
      return "gray";
    default:
      return "blue";
  }
};

export const InvestmentsList = ({
  itemId,
  onInvestmentSelect,
}: InvestmentsListProps) => {
  const [investments, setInvestments] = useState<InvestmentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInvestments = async () => {
      if (!itemId) {
        setIsLoading(false);
        setInvestments([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        // pluggyApi.getInvestmentsFromDb already extracts response.data.data
        const investmentsData = await pluggyApi.getInvestmentsFromDb(itemId);
        
        // Ensure we always set an array
        setInvestments(Array.isArray(investmentsData) ? investmentsData : []);
      } catch (err) {
        console.error('Error fetching investments:', err);
        setError(
          err instanceof Error ? err.message : "Failed to load investments"
        );
        setInvestments([]); // Reset to empty array on error
      } finally {
        setIsLoading(false);
      }
    };

    fetchInvestments();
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

  if (investments.length === 0) {
    return (
      <Card.Root p={8}>
        <Text textAlign="center" color="gray.500">
          No investments found for this item.
        </Text>
      </Card.Root>
    );
  }

  return (
    <Stack gap={4}>
      {investments.map((investment) => {
        // Extract and type values safely
        const status = investment.status as string | undefined;
        const annualRate = investment.annual_rate as number | undefined | null;
        const lastMonthRate = investment.last_month_rate as number | undefined | null;
        const quantity = investment.quantity as number | undefined | null;
        const balance = investment.balance as number | undefined | null;
        const amount = investment.amount as number | undefined | null;
        const value = investment.value as number | undefined | null;
        const amountProfit = investment.amount_profit as number | undefined | null;
        const institution = investment.institution as { name?: string; number?: string } | undefined;

        return (
          <Card.Root key={investment.investment_id} p={4}>
            <Flex justify="space-between" align="start">
              <Box flex={1}>
                <Flex gap={2} align="center" mb={2} wrap="wrap">
                  <Text fontWeight="bold" fontSize="lg">
                    {investment.name}
                  </Text>
                  {investment.type && (
                    <Badge colorScheme="purple">
                      {investment.subtype 
                        ? formatInvestmentSubtype(investment.subtype)
                        : getInvestmentTypeLabel(investment.type)}
                    </Badge>
                  )}
                  {status && (
                    <Badge colorScheme={getStatusColor(status)} size="sm">
                      {status.replace(/_/g, " ")}
                    </Badge>
                  )}
                </Flex>

                <Stack gap={1}>
                  {investment.code && (
                    <Text fontSize="sm" color="gray.600">
                      Code: {investment.code}
                    </Text>
                  )}

                  {investment.isin && (
                    <Text fontSize="sm" color="gray.600">
                      ISIN: {investment.isin}
                    </Text>
                  )}

                  {investment.number && (
                    <Text fontSize="sm" color="gray.600">
                      Number: {investment.number}
                    </Text>
                  )}

                  {investment.owner && (
                    <Text fontSize="xs" color="gray.500">
                      Owner: {investment.owner}
                    </Text>
                  )}

                  {investment.issuer && (
                    <Text fontSize="xs" color="gray.500">
                      Issuer: {investment.issuer}
                    </Text>
                  )}

                  {quantity !== undefined && 
                   quantity !== null && 
                   quantity !== 0 && (
                    <Text fontSize="sm" color="gray.600">
                      Quantity: {quantity}
                    </Text>
                  )}

                  {annualRate !== undefined && 
                   annualRate !== null && (
                    <Text fontSize="sm" color="blue.600">
                      Annual Rate: {annualRate}%
                    </Text>
                  )}

                  {lastMonthRate !== undefined && 
                   lastMonthRate !== null && (
                    <Text fontSize="xs" color="gray.500">
                      Last Month: {lastMonthRate > 0 ? '+' : ''}{lastMonthRate}%
                    </Text>
                  )}
                </Stack>
              </Box>

              <Box textAlign="right" ml={4}>
                {balance !== undefined && balance !== null && (
                  <Text fontSize="2xl" fontWeight="bold" color="brand.600">
                    {formatCurrency(
                      balance,
                      investment.currency_code || "BRL"
                    )}
                  </Text>
                )}

                {amount !== undefined && amount !== null && (
                  <Text fontSize="sm" color="gray.600" mt={1}>
                    Amount: {formatCurrency(
                      amount,
                      investment.currency_code || "BRL"
                    )}
                  </Text>
                )}

                {value !== undefined && 
                 value !== null && 
                 value !== 0 && (
                  <Text fontSize="sm" color="gray.600" mt={1}>
                    Unit Value: {formatCurrency(
                      value,
                      investment.currency_code || "BRL"
                    )}
                  </Text>
                )}

                {amountProfit !== undefined && 
                 amountProfit !== null && (
                  <Text 
                    fontSize="xs" 
                    color={amountProfit >= 0 ? "green.600" : "red.600"} 
                    mt={1}
                  >
                    Profit: {amountProfit >= 0 ? '+' : ''}
                    {formatCurrency(
                      amountProfit,
                      investment.currency_code || "BRL"
                    )}
                  </Text>
                )}
              </Box>
            </Flex>

            {institution && institution.name && (
              <Box mt={2} pt={2} borderTop="1px solid" borderColor="gray.200">
                <Text fontSize="xs" color="gray.500">
                  Institution: {institution.name}
                  {institution.number && ` (${institution.number})`}
                </Text>
              </Box>
            )}

            {onInvestmentSelect && (
              <Button
                size="sm"
                variant="outline"
                mt={4}
                onClick={() => onInvestmentSelect(investment)}
              >
                View Transactions
              </Button>
            )}
          </Card.Root>
        );
      })}
    </Stack>
  );
};