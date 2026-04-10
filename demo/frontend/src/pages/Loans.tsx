import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, loanApi } from "@/lib/api";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function Loans() {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [tenure, setTenure] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [approveId, setApproveId] = useState("");

  const { data: loans = [], isLoading } = useQuery({
    queryKey: ["loans"],
    queryFn: loanApi.getAll,
  });

  const applyMutation = useMutation({
    mutationFn: () =>
      loanApi.apply({
        amount: Number(amount),
        interestRate: Number(rate),
        tenure: Number(tenure),
        customerReference: customerId.trim(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["loans"] });
      toast.success("Loan application submitted");
      setAmount(""); setRate(""); setTenure(""); setCustomerId("");
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Loan application failed"),
  });

  const approveMutation = useMutation({
    mutationFn: () => loanApi.approve(Number(approveId)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["loans"] });
      toast.success("Loan approved");
      setApproveId("");
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Approval failed"),
  });

  return (
    <div>
      <PageHeader title="Loans" description="Apply for and manage loans" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6 animate-fade-in">
          <h2 className="text-lg font-semibold font-display text-card-foreground mb-4">Apply for Loan</h2>
          <div className="space-y-3">
            <Input
              placeholder="Customer ID or Account Number"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
            />
            <Input placeholder="Amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <Input placeholder="Interest Rate (%)" type="number" value={rate} onChange={(e) => setRate(e.target.value)} />
            <Input placeholder="Tenure (months)" type="number" value={tenure} onChange={(e) => setTenure(e.target.value)} />
            <Button onClick={() => applyMutation.mutate()} disabled={applyMutation.isPending} className="w-full">
              {applyMutation.isPending ? "Submitting..." : "Submit Application"}
            </Button>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 animate-fade-in">
          <h2 className="text-lg font-semibold font-display text-card-foreground mb-4">Approve Loan</h2>
          <div className="space-y-3">
            <Input placeholder="Loan ID" value={approveId} onChange={(e) => setApproveId(e.target.value)} />
            <Button onClick={() => approveMutation.mutate()} disabled={approveMutation.isPending} className="w-full">
              {approveMutation.isPending ? "Approving..." : "Approve Loan"}
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-6 bg-card border border-border rounded-xl overflow-hidden animate-fade-in">
        {isLoading ? (
          <p className="p-6 text-sm text-muted-foreground">Loading loans...</p>
        ) : loans.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">No loans applied yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-secondary text-secondary-foreground">
              <tr>
                <th className="p-4 text-left font-medium">Loan ID</th>
                <th className="p-4 text-left font-medium">Customer</th>
                <th className="p-4 text-left font-medium">Amount</th>
                <th className="p-4 text-left font-medium">Rate</th>
                <th className="p-4 text-left font-medium">Tenure</th>
                <th className="p-4 text-left font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr key={loan.id} className="border-t border-border hover:bg-muted/50 transition-colors">
                  <td className="p-4 font-medium text-card-foreground">{loan.id}</td>
                  <td className="p-4 text-muted-foreground">{loan.customer?.name ?? "Unknown customer"}</td>
                  <td className="p-4 text-muted-foreground">Rs. {loan.amount.toFixed(2)}</td>
                  <td className="p-4 text-muted-foreground">{loan.interestRate}%</td>
                  <td className="p-4 text-muted-foreground">{loan.tenure} months</td>
                  <td className="p-4">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        loan.status === "APPROVED"
                          ? "bg-success/10 text-success"
                          : loan.status === "REJECTED"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-warning/10 text-warning"
                      }`}
                    >
                      {loan.status}
                    </span>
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
