import * as React from "react";
import { Share2, User, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/shared/common/ui/dropdown-menu";
import { cn } from "@/shared/lib/utils";

const MOBILE_MENU_QUERY = "(max-width: 767px)";

export type ShareSubmenuProps = {
  onShareUser: () => void;
  onShareUnit: () => void;
  /** When true, submenu trigger is a full menu row (kebab). When false, inline trigger only. */
  variant?: "menuItem" | "trigger";
  className?: string;
  disabled?: boolean;
};

function useMobileShareMenu() {
  const [isMobile, setIsMobile] = React.useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia(MOBILE_MENU_QUERY).matches
      : false,
  );

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia(MOBILE_MENU_QUERY);
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}

export function ShareSubmenu({
  onShareUser,
  onShareUnit,
  variant = "menuItem",
  className,
  disabled,
}: ShareSubmenuProps) {
  const { t } = useTranslation();
  const isMobile = useMobileShareMenu();

  const itemClass = cn(
    "cursor-pointer text-dms-text-strong hover:bg-dms-hover",
    "text-dms-text hover:bg-dms-hover",
    className,
  );

  const mobileItemClass = cn(
    itemClass,
    "min-h-11 py-2.5 pl-8 text-[15px] leading-snug",
  );

  if (isMobile) {
    return (
      <>
        <DropdownMenuLabel
          className={cn(
            "flex items-center gap-2 px-2 py-2 text-xs font-semibold uppercase tracking-wide",
            "text-dms-text-secondary",
          )}
        >
          <Share2 className="h-4 w-4 shrink-0" />
          {t("dms.documents.shareMenu.share", { defaultValue: "Share" })}
        </DropdownMenuLabel>
        <ShareSubmenuItems
          onShareUser={onShareUser}
          onShareUnit={onShareUnit}
          itemClass={mobileItemClass}
          disabled={disabled}
        />
        <DropdownMenuSeparator className="bg-dms-surface-secondary" />
      </>
    );
  }

  const subContentClass =
    "w-[min(16rem,calc(100vw-1.5rem))] max-h-[min(50vh,16rem)] overflow-y-auto";

  if (variant === "trigger") {
    return (
      <DropdownMenuSub>
        <DropdownMenuSubTrigger
          disabled={disabled}
          className={cn(itemClass, "gap-2")}
        >
          <Share2 className="h-4 w-4" />
          {t("dms.documents.shareMenu.share", { defaultValue: "Share" })}
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent
          className={subContentClass}
          sideOffset={6}
          collisionPadding={12}
        >
          <ShareSubmenuItems
            onShareUser={onShareUser}
            onShareUnit={onShareUnit}
            itemClass={itemClass}
            disabled={disabled}
          />
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    );
  }

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger
        disabled={disabled}
        className={itemClass}
        onClick={(e) => e.stopPropagation()}
      >
        <Share2 className="mr-2 h-4 w-4" />
        {t("dms.documents.shareMenu.share", { defaultValue: "Share" })}
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent
        className={subContentClass}
        sideOffset={6}
        collisionPadding={12}
      >
        <ShareSubmenuItems
          onShareUser={onShareUser}
          onShareUnit={onShareUnit}
          itemClass={itemClass}
          disabled={disabled}
        />
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

function ShareSubmenuItems({
  onShareUser,
  onShareUnit,
  itemClass,
  disabled,
}: {
  onShareUser: () => void;
  onShareUnit: () => void;
  itemClass: string;
  disabled?: boolean;
}) {
  const { t } = useTranslation();

  return (
    <>
      <DropdownMenuItem
        disabled={disabled}
        className={cn(itemClass, "whitespace-normal")}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onShareUser();
        }}
      >
        <User className="mr-2 h-4 w-4 shrink-0" />
        <span className="min-w-0 flex-1">
          {t("dms.documents.shareMenu.shareToUser", {
            defaultValue: "Share to Single User",
          })}
        </span>
      </DropdownMenuItem>
      <DropdownMenuItem
        disabled={disabled}
        className={cn(itemClass, "whitespace-normal")}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onShareUnit();
        }}
      >
        <Users className="mr-2 h-4 w-4 shrink-0" />
        <span className="min-w-0 flex-1">
          {t("dms.documents.shareMenu.shareToUnit", {
            defaultValue: "Share to Entire Unit",
          })}
        </span>
      </DropdownMenuItem>
    </>
  );
}
