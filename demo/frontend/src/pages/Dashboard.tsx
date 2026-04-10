import { useQuery } from "@tanstack/react-query";
import { Users, Wallet, ArrowLeftRight, Landmark } from "lucide-react";
import { accountApi, customerApi, loanApi, transactionApi } from "@/lib/api";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";

export default function Dashboard() {
  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: customerApi.getAll,
  });

  const { data: accounts = [] } = useQuery({
    queryKey: ["accounts"],
    queryFn: accountApi.getAll,
  });

  const { data: loans = [] } = useQuery({
    queryKey: ["loans"],
    queryFn: loanApi.getAll,
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ["transactions"],
    queryFn: transactionApi.getAll,
  });

  const activeAccounts = accounts.filter((account) => account.active).length;
  const pendingLoans = loans.filter((loan) => loan.status === "PENDING").length;
  const totalTransactions = transactions.length;

  return (
    <div>
      <PageHeader title="Dashboard" description="Overview of your banking operations" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Customers" value={customers.length} icon={Users} variant="primary" />
        <StatCard label="Active Accounts" value={activeAccounts} icon={Wallet} variant="accent" />
        <StatCard label="Total Transactions" value={totalTransactions} icon={ArrowLeftRight} variant="default" />
        <StatCard label="Pending Loans" value={pendingLoans} icon={Landmark} variant="warning" />
      </div>

      <div className="mt-8 bg-card border border-border rounded-xl p-6 animate-fade-in">
        <h2 className="text-lg font-semibold font-display text-card-foreground mb-4">Recent Customers</h2>
        {customers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No customers yet. Add your first customer to get started.</p>
        ) : (
          <div className="space-y-3">
            {customers.slice(0, 5).map((c) => (
              <div key={c.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="font-medium text-card-foreground">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.phone}</p>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full font-medium ${
                    c.kycVerified ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                  }`}
                >
                  {c.kycVerified ? "KYC Verified" : "Pending KYC"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
