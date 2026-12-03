import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { Clock } from "lucide-react";

const IDLE_WARNING_MS = 14 * 60 * 1000; // warn after 14 min idle
const IDLE_LOGOUT_MS = 15 * 60 * 1000; // auto logout after 15 min idle

export function SessionTimeoutWatcher() {
  const { logout } = useAuth();
  const [warn, setWarn] = useState(false);
  const warnTimer = useRef<ReturnType<typeof setTimeout>>();
  const logoutTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const reset = () => {
      setWarn(false);
      clearTimeout(warnTimer.current);
      clearTimeout(logoutTimer.current);
      warnTimer.current = setTimeout(() => setWarn(true), IDLE_WARNING_MS);
      logoutTimer.current = setTimeout(() => logout(), IDLE_LOGOUT_MS);
    };
    const events = ["mousemove", "keydown", "click", "scroll"];
    events.forEach((e) => window.addEventListener(e, reset));
    reset();
    return () => {
      events.forEach((e) => window.removeEventListener(e, reset));
      clearTimeout(warnTimer.current);
      clearTimeout(logoutTimer.current);
    };
  }, [logout]);

  return (
    <Dialog open={warn} onOpenChange={setWarn}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-5 w-5" />
          </div>
          <DialogTitle>Still there?</DialogTitle>
          <DialogDescription>You've been idle for a while. For your security, you'll be signed out in 60 seconds.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={logout}>Log out now</Button>
          <Button onClick={() => setWarn(false)}>Stay signed in</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
