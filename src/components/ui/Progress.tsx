import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "@/lib/utils";

export function Progress({ value, className, indicatorClassName }: { value: number; className?: string; indicatorClassName?: string }) {
  return (
    <ProgressPrimitive.Root className={cn("relative h-2 w-full overflow-hidden rounded-full bg-muted", className)}>
      <ProgressPrimitive.Indicator
        className={cn("h-full flex-1 bg-gradient-to-r from-primary-600 to-accent-500 transition-all duration-700 ease-out rounded-full", indicatorClassName)}
        style={{ transform: `translateX(-${100 - Math.min(value, 100)}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}
