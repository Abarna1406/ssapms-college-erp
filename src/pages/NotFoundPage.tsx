import { Link } from "react-router-dom";
import { Compass, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface p-6 text-center dark:bg-background">
      <div className="relative">
        <p className="font-display text-[120px] font-black leading-none text-primary-100 dark:text-primary-900/40">404</p>
        <Compass className="absolute inset-0 m-auto h-14 w-14 text-primary-600" />
      </div>
      <h1 className="mt-4 font-display text-2xl font-bold">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        The page you're looking for doesn't exist or may have been moved. Let's get you back on track.
      </p>
      <Button className="mt-6" onClick={() => history.back()}>
        <ArrowLeft className="h-4 w-4" /> Go back
      </Button>
      <Link to="/dashboard" className="mt-3 text-sm font-medium text-primary-600 hover:underline">
        Return to Dashboard
      </Link>
    </div>
  );
}
