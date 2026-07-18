import { ReactNode } from "react";
import { Switch } from "@/components/ui/switch";

interface SettingsToggleRowProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export function SettingsToggleRow({
  title,
  description,
  icon,
  checked = false,
  onCheckedChange,
}: SettingsToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-background/60 px-4 py-3">
      <div className="flex items-start gap-3">
        {icon && <div className="mt-0.5 text-muted-foreground">{icon}</div>}
        <div>
          <p className="text-sm font-medium text-foreground">{title}</p>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}
