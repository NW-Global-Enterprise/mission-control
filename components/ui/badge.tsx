import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", {
  variants: {
    variant: {
      default: "border-border bg-muted text-foreground",
      success: "border-success/30 bg-success/15 text-green-300",
      warning: "border-warning/30 bg-warning/15 text-amber-300",
      danger: "border-danger/30 bg-danger/15 text-red-300",
      info: "border-accent/30 bg-accent/15 text-sky-300"
    }
  },
  defaultVariants: {
    variant: "default"
  }
});

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export const Badge = ({ className, variant, ...props }: BadgeProps) => {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
};
