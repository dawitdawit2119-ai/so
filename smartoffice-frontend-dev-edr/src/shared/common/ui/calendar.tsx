import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";

import { cn } from "@/shared/lib/utils";
import { buttonVariants } from "@/shared/common/ui/button";

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "dropdown",
  startMonth,
  endMonth,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  const currentYear = new Date().getFullYear();
  const defaultStartMonth = startMonth ?? new Date(currentYear - 100, 0);
  const defaultEndMonth = endMonth ?? new Date(currentYear + 10, 11);

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      navLayout="around"
      captionLayout={captionLayout}
      startMonth={defaultStartMonth}
      endMonth={defaultEndMonth}
      {...props}
      className={cn(
        "rdp w-full rounded-xl border border-slate-200 bg-white p-3 shadow-[0_10px_30px_-20px_rgba(15,23,42,0.5)] dark:border-slate-700 dark:bg-slate-900",
        className,
      )}
      classNames={{
        months: "relative flex flex-col gap-4 sm:flex-row sm:gap-6",
        month: "flex w-full flex-col gap-4",
        month_caption:
          "relative flex h-9 w-full items-center justify-center px-8",
        caption_label:
          "text-sm font-semibold tracking-wide text-slate-800 dark:text-slate-100",
        dropdowns: "flex items-center justify-center gap-2",
        dropdown_root:
          "relative inline-flex items-center rounded-md border border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700",
        dropdown:
          "absolute inset-0 z-10 cursor-pointer opacity-0 appearance-none",
        months_dropdown:
          "h-8 min-w-[6.5rem] rounded-md px-2 text-sm font-medium text-slate-800 dark:text-slate-100",
        years_dropdown:
          "h-8 min-w-[4.5rem] rounded-md px-2 text-sm font-medium text-slate-800 dark:text-slate-100",
        nav: "absolute inset-x-0 top-0 flex items-center justify-between px-1",
        button_previous: cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "h-8 w-8 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100",
        ),
        button_next: cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "h-8 w-8 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100",
        ),
        month_grid: "w-full border-collapse",
        weekdays: "grid w-full grid-cols-7",
        weekday:
          "h-9 w-full select-none text-center text-[0.8rem] font-normal text-slate-500 dark:text-slate-400",
        weeks: "grid w-full",
        week: "mt-1 grid w-full grid-cols-7",
        day: cn(
          "relative h-9 w-full p-0 text-center text-sm focus-within:relative focus-within:z-10",
          props.mode === "range"
            ? "[&:has([aria-selected].rdp-range_end)]:rounded-r-lg [&:has([aria-selected].rdp-range_start)]:rounded-l-lg [&:has([aria-selected].rdp-range_middle)]:bg-primary-50 dark:[&:has([aria-selected].rdp-range_middle)]:bg-primary-900/30"
            : "",
        ),
        day_button: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 rounded-lg p-0 font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-primary-500/30 aria-selected:opacity-100 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white",
        ),
        selected:
          "bg-primary-600 text-white hover:bg-primary-600 hover:text-white focus:bg-primary-600 focus:text-white dark:bg-primary-500 dark:hover:bg-primary-500 [&_button]:bg-primary-600 [&_button]:text-white [&_button]:hover:bg-primary-600 [&_button]:hover:text-white",
        today:
          "border border-primary-300 bg-primary-50 text-primary-700 dark:border-primary-500/50 dark:bg-primary-900/30 dark:text-primary-300",
        outside:
          "text-slate-400 opacity-60 aria-selected:bg-primary-100 aria-selected:text-primary-700 dark:text-slate-600 dark:aria-selected:bg-primary-900/40 dark:aria-selected:text-primary-300",
        disabled: "text-slate-300 opacity-50 dark:text-slate-600",
        range_middle:
          "aria-selected:bg-primary-100 aria-selected:text-primary-800 dark:aria-selected:bg-primary-900/40 dark:aria-selected:text-primary-200",
        range_start: "aria-selected:bg-primary-600 aria-selected:text-white",
        range_end: "aria-selected:bg-primary-600 aria-selected:text-white",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className: chevronClassName, ...chevronProps }) => {
          if (orientation === "left") {
            return (
              <ChevronLeft
                className={cn("h-4 w-4", chevronClassName)}
                {...chevronProps}
              />
            );
          }
          if (orientation === "right") {
            return (
              <ChevronRight
                className={cn("h-4 w-4", chevronClassName)}
                {...chevronProps}
              />
            );
          }
          // Dropdown chevron (down)
          return (
            <ChevronRight
              className={cn("h-3.5 w-3.5 rotate-90", chevronClassName)}
              {...chevronProps}
            />
          );
        },
        ...props.components,
      }}
    />
  );
}

export { Calendar };
