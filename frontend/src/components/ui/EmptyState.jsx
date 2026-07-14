import { motion } from "framer-motion";
import { Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const EmptyState = ({
  icon: Icon = Sprout,
  title = "Nothing here yet",
  description = "Get started by adding your first item.",
  actionLabel,
  onAction,
  className,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    className={cn(
      "flex flex-col items-center justify-center text-center py-14 px-6 rounded-2xl border border-dashed border-border bg-muted/30",
      className,
    )}
  >
    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
      <Icon className="w-8 h-8 text-primary" />
    </div>
    <h3 className="text-lg font-semibold text-foreground mb-1">{title}</h3>
    <p className="text-sm text-muted-foreground max-w-sm mb-5">{description}</p>
    {actionLabel && onAction && (
      <Button onClick={onAction} className="rounded-xl">
        {actionLabel}
      </Button>
    )}
  </motion.div>
);

export default EmptyState;
