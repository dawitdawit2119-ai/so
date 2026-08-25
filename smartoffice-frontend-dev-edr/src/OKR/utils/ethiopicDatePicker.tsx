// components/EthiopicDatePicker.tsx
import React, { useState } from "react";
import { Calendar } from "lucide-react";

import { DayPicker } from "react-day-picker";
import { Button } from "@/shared/common/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/common/ui/popover";
import { format } from "date-fns";
import { enUS } from "date-fns/locale";
import i18n from "@/i18n";
import { cn } from "@/shared/lib/utils";

interface EthiopicDatePickerProps {
  selected: Date | undefined;
  onSelect: (date: Date | undefined) => void;
  placeholder?: string;
}

export default function EthiopicDatePicker({
  selected,
  onSelect,
  placeholder,
}: EthiopicDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Format date based on current locale
  const formatDate = (date: Date | undefined) => {
    if (!date) return "";
    
    try {
      // For Ethiopic calendar display
      if (i18n.language === "am") {
        // Ethiopian date formatting
        const ethDate = new Intl.DateTimeFormat("am-ET", {
          year: "numeric",
          month: "long",
          day: "numeric",
          calendar: "ethiopic",
        }).format(date);
        return ethDate;
      } else {
        // Gregorian date for English
        return format(date, "PPP", { locale: enUS });
      }
    } catch (error) {
      console.error("Error formatting date:", error);
      return date.toLocaleDateString();
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !selected && "text-muted-foreground"
          )}
        >
          <Calendar className="mr-2 h-4 w-4" />
          {selected ? formatDate(selected) : placeholder || "Select a date"}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <DayPicker
          mode="single"
          selected={selected}
          onSelect={(date) => {
            onSelect(date);
            setIsOpen(false);
          }}
          locale={i18n.language === "am" ? undefined : enUS}
          className="rounded-md border"
        />
      </PopoverContent>
    </Popover>
  );
}