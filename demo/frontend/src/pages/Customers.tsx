import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { ApiError, customerApi, Customer } from "@/lib/api";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";

const emptyCustomer: Customer = {
  name: "", dob: "", address: "", phone: "", aadhaar: "", pan: "", kycVerified: false,
};

export default function Customers() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Customer>(emptyCustomer);

  const { data: customers = [], isLoading } = useQuery({
    queryKey: ["customers"],
    queryFn: customerApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: customerApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      setForm(emptyCustomer);
      setOpen(false);
      toast.success("Customer created");
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Failed to create customer"),
  });

  const deleteMutation = useMutation({
    mutationFn: customerApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast.success("Customer deleted");
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Failed to delete customer"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(form);
  };

  const update = (field: keyof Customer, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Manage your banking customers"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" />Add Customer</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New Customer</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-3">
                <Input placeholder="Full Name" value={form.name} onChange={(e) => update("name", e.target.value)} required />
                <Input placeholder="Date of Birth" type="date" value={form.dob} onChange={(e) => update("dob", e.target.value)} required />
                <Input placeholder="Address" value={form.address} onChange={(e) => update("address", e.target.value)} required />
                <Input placeholder="Phone" value={form.phone} onChange={(e) => update("phone", e.target.value)} required />
                <Input placeholder="Aadhaar Number" value={form.aadhaar} onChange={(e) => update("aadhaar", e.target.value)} required />
                <Input placeholder="PAN" value={form.pan} onChange={(e) => update("pan", e.target.value)} required />
                <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Creating..." : "Create Customer"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="bg-card border border-border rounded-xl overflow-hidden animate-fade-in">
        {isLoading ? (
          <p className="p-6 text-muted-foreground text-sm">Loading customers...</p>
        ) : customers.length === 0 ? (
          <p className="p-6 text-muted-foreground text-sm">No customers found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-secondary text-secondary-foreground">
              <tr>
                <th className="text-left p-4 font-medium">Name</th>
                <th className="text-left p-4 font-medium">Phone</th>
                <th className="text-left p-4 font-medium">PAN</th>
                <th className="text-left p-4 font-medium">KYC</th>
                <th className="text-right p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-t border-border hover:bg-muted/50 transition-colors">
                  <td className="p-4 font-medium text-card-foreground">{c.name}</td>
                  <td className="p-4 text-muted-foreground">{c.phone}</td>
                  <td className="p-4 text-muted-foreground">{c.pan}</td>
                  <td className="p-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      c.kycVerified ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                    }`}>
                      {c.kycVerified ? "Verified" : "Pending"}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <Button variant="ghost" size="sm" onClick={() => c.id && deleteMutation.mutate(c.id)}>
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
