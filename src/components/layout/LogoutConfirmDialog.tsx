import { LogOut } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";

export function LogoutConfirmDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { logout } = useAuth();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
            <LogOut className="h-5 w-5" />
          </div>
          <DialogTitle>Log out of SSAPMS?</DialogTitle>
          <DialogDescription>You'll need to sign in again to access your dashboard and records.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="destructive" onClick={logout}>Log out</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
