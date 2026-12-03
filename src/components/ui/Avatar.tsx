import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cn } from "@/lib/utils";
import { getInitials } from "@/lib/utils";

export function Avatar({ src, name, className, size = 40 }: { src?: string; name: string; className?: string; size?: number }) {
  return (
    <AvatarPrimitive.Root
      className={cn("relative inline-flex shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-primary-500 to-accent-500 items-center justify-center text-white font-medium", className)}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      <AvatarPrimitive.Image src={src} alt={name} className="h-full w-full object-cover" />
      <AvatarPrimitive.Fallback delayMs={300}>{getInitials(name)}</AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
