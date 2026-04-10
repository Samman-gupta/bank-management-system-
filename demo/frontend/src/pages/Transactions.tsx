import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, transactionApi } from "@/lib/api";
import { Trash2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

function parsePositiveNumber(value: string): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function parseAccountReference(value: string): string | null {
  const normalized = value.trim();
  return normalized ? normalized : null;
}

export default function Transactions() {
  const queryClient = useQueryClient();
  const [depositId, setDepositId] = useState("");
  const [depositAmt, setDepositAmt] = useState("");
  const [withdrawId, setWithdrawId] = useState("");
  const [withdrawAmt, setWithdrawAmt] = useState("");
  const [transferFrom, setTransferFrom] = useState("");
  const [transferTo, setTransferTo] = useState("");
  const [transferAmt, setTransferAmt] = useState("");

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["transactions"],
    queryFn: transactionApi.getAll,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => transactionApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast.success("Transaction deleted");
    },
    onError: (error) =>
      toast.error(error instanceof Error || error instanceof ApiError ? error.message : "Delete failed"),
  });

  const depositMutation = useMutation({
    mutationFn: () => {
      const account = parseAccountReference(depositId);
      const amount = parsePositiveNumber(depositAmt);
      if (account == null || amount == null) {
        throw new Error("Enter a valid account ID or account number and amount for deposit");
      }
      return transactionApi.deposit(account, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast.success("Deposit successful");
      setDepositAmt("");
    },
    onError: (error) =>
      toast.error(error instanceof Error || error instanceof ApiError ? error.message : "Deposit failed"),
  });

  const withdrawMutation = useMutation({
    mutationFn: () => {
      const account = parseAccountReference(withdrawId);
      const amount = parsePositiveNumber(withdrawAmt);
      if (account == null || amount == null) {
        throw new Error("Enter a valid account ID or account number and amount for withdrawal");
      }
      return transactionApi.withdraw(account, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast.success("Withdrawal successful");
      setWithdrawAmt("");
    },
    onError: (error) =>
      toast.error(error instanceof Error || error instanceof ApiError ? error.message : "Withdrawal failed"),
  });

  const transferMutation = useMutation({
    mutationFn: () => {
      const from = parseAccountReference(transferFrom);
      const to = parseAccountReference(transferTo);
      const amount = parsePositiveNumber(transferAmt);
      if (from == null || to == null || amount == null) {
        throw new Error("Enter valid account IDs or account numbers and amount for transfer");
      }
      return transactionApi.transfer(from, to, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast.success("Transfer successful");
      setTransferAmt("");
    },
    onError: (error) =>
      toast.error(error instanceof Error || error instanceof ApiError ? error.message : "Transfer failed"),
  });

  return (
    <div>
      <PageHeader title="Transactions" description="Deposit, withdraw, or transfer funds" />

      <div className="bg-card border border-border rounded-xl p-6 animate-fade-in">
        <Tabs defaultValue="deposit">
          <TabsList className="mb-6">
            <TabsTrigger value="deposit">Deposit</TabsTrigger>
            <TabsTrigger value="withdraw">Withdraw</TabsTrigger>
            <TabsTrigger value="transfer">Transfer</TabsTrigger>
          </TabsList>

          <TabsContent value="deposit" className="space-y-3 max-w-md">
            <Input placeholder="Account ID or Number" value={depositId} onChange={(e) => setDepositId(e.target.value)} />
            <Input placeholder="Amount" type="number" value={depositAmt} onChange={(e) => setDepositAmt(e.target.value)} />
            <Button onClick={() => depositMutation.mutate()} disabled={depositMutation.isPending}>
              {depositMutation.isPending ? "Processing..." : "Deposit"}
            </Button>
          </TabsContent>

          <TabsContent value="withdraw" className="space-y-3 max-w-md">
            <Input placeholder="Account ID or Number" value={withdrawId} onChange={(e) => setWithdrawId(e.target.value)} />
            <Input placeholder="Amount" type="number" value={withdrawAmt} onChange={(e) => setWithdrawAmt(e.target.value)} />
            <Button onClick={() => withdrawMutation.mutate()} disabled={withdrawMutation.isPending}>
              {withdrawMutation.isPending ? "Processing..." : "Withdraw"}
            </Button>
          </TabsContent>

          <TabsContent value="transfer" className="space-y-3 max-w-md">
            <Input placeholder="From Account ID or Number" value={transferFrom} onChange={(e) => setTransferFrom(e.target.value)} />
            <Input placeholder="To Account ID or Number" value={transferTo} onChange={(e) => setTransferTo(e.target.value)} />
            <Input placeholder="Amount" type="number" value={transferAmt} onChange={(e) => setTransferAmt(e.target.value)} />
            <Button onClick={() => transferMutation.mutate()} disabled={transferMutation.isPending}>
              {transferMutation.isPending ? "Processing..." : "Transfer"}
            </Button>
          </TabsContent>
        </Tabs>
      </div>

      <div className="mt-6 bg-card border border-border rounded-xl overflow-hidden animate-fade-in">
        {isLoading ? (
          <p className="p-6 text-sm text-muted-foreground">Loading transactions...</p>
        ) : transactions.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No transactions recorded yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-secondary text-secondary-foreground">
              <tr>
                <th className="p-4 text-left font-medium">Txn ID</th>
                <th className="p-4 text-left font-medium">Type</th>
                <th className="p-4 text-left font-medium">Account</th>
                <th className="p-4 text-left font-medium">Amount</th>
                <th className="p-4 text-left font-medium">Date</th>
                <th className="p-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id} className="border-t border-border hover:bg-muted/50 transition-colors">
                  <td className="p-4 font-medium text-card-foreground">{transaction.id}</td>
                  <td className="p-4 text-muted-foreground">{transaction.type}</td>
                  <td className="p-4 text-muted-foreground">
                    {transaction.account?.accountNumber ?? transaction.account?.id ?? "Unknown"}
                  </td>
                  <td className="p-4 text-muted-foreground">Rs. {transaction.amount.toFixed(2)}</td>
                  <td className="p-4 text-muted-foreground">
                    {transaction.date ? new Date(transaction.date).toLocaleString() : "N/A"}
                  </td>
                  <td className="p-4 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => transaction.id && deleteMutation.mutate(transaction.id)}
                      disabled={!transaction.id || deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
