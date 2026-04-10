import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { accountApi, ApiError, customerApi } from "@/lib/api";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";

export default function Accounts() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [accountType, setAccountType] = useState("");

  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: customerApi.getAll,
  });

  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ["accounts"],
    queryFn: accountApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: () => accountApi.create(Number(customerId), accountType),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      setCustomerId("");
      setAccountType("");
      setOpen(false);
      toast.success("Account created");
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Failed to create account"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => accountApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      toast.success("Account deleted");
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Unable to delete account"),
  });

  return (
    <div>
      <PageHeader
        title="Accounts"
        description="Create and manage bank accounts"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" />New Account</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create Account</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <Select onValueChange={setCustomerId}>
                  <SelectTrigger><SelectValue placeholder="Select Customer" /></SelectTrigger>
                  <SelectContent>
                    {customers.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select onValueChange={setAccountType}>
                  <SelectTrigger><SelectValue placeholder="Account Type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SAVINGS">Savings</SelectItem>
                    <SelectItem value="CURRENT">Current</SelectItem>
                  </SelectContent>
                </Select>
                <Button className="w-full" onClick={() => createMutation.mutate()} disabled={!customerId || !accountType}>
                  Create Account
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="bg-card border border-border rounded-xl overflow-hidden animate-fade-in">
        {isLoading ? (
          <p className="p-6 text-sm text-muted-foreground">Loading accounts...</p>
        ) : accounts.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">
            No accounts found. Create an account for an existing customer to see it here.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-secondary text-secondary-foreground">
              <tr>
                <th className="p-4 text-left font-medium">Account Number</th>
                <th className="p-4 text-left font-medium">Customer</th>
                <th className="p-4 text-left font-medium">Type</th>
                <th className="p-4 text-left font-medium">Balance</th>
                <th className="p-4 text-left font-medium">Status</th>
                <th className="p-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => (
                <tr key={account.id} className="border-t border-border hover:bg-muted/50 transition-colors">
                  <td className="p-4 font-medium text-card-foreground">{account.accountNumber}</td>
                  <td className="p-4 text-muted-foreground">{account.customer?.name ?? "Unknown customer"}</td>
                  <td className="p-4 text-muted-foreground">{account.type}</td>
                  <td className="p-4 text-muted-foreground">Rs. {account.balance.toFixed(2)}</td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      account.active ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                    }`}>
                      {account.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => account.id && deleteMutation.mutate(account.id)}
                      disabled={!account.id || deleteMutation.isPending}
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
