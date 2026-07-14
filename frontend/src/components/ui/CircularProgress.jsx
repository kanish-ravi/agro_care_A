import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const CircularProgress = ({
  value = 0,
  size = 140,
  strokeWidth = 10,
  className,
  label,
  status,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  const offset = circumference - (clamped / 100) * circumference;

  const color =
    clamped >= 80 ? "#16A34A" : clamped >= 50 ? "#F59E0B" : "#EF4444";

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-3xl font-bold text-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          key={clamped}
        >
          {Math.round(clamped)}
        </motion.span>
        <span className="text-xs text-muted-foreground">{label || "/100"}</span>
        {status && (
          <span className="text-[11px] font-medium mt-0.5" style={{ color }}>
            {status}
          </span>
        )}
      </div>
    </div>
  );
};

export default CircularProgress;
