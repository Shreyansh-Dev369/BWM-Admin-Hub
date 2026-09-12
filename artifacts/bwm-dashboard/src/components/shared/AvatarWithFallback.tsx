import { Avatar as AvatarPrimitive, AvatarFallback as AvatarFallbackPrimitive, AvatarImage as AvatarImagePrimitive } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface AvatarWithFallbackProps {
  name: string;
  src?: string;
  color?: string;
  className?: string;
  fallbackClassName?: string;
}

export function AvatarWithFallback({ name, src, color, className, fallbackClassName }: AvatarWithFallbackProps) {
  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const fallbackStyle = color ? { backgroundColor: color, color: '#fff' } : undefined;

  return (
    <AvatarPrimitive className={cn("border border-border", className)}>
      <AvatarImagePrimitive src={src} alt={name} />
      <AvatarFallbackPrimitive 
        className={cn("font-medium", fallbackClassName)}
        style={fallbackStyle}
      >
        {initials}
      </AvatarFallbackPrimitive>
    </AvatarPrimitive>
  );
}
