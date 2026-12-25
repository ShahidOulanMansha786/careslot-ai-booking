import { cn } from '@/lib/utils';

export function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(
        'min-h-24 w-full resize-y rounded-xl border border-input bg-card px-3.5 py-2.5 text-[0.95rem] transition-colors hover:border-stone/50 focus-visible:border-forest aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  );
}
