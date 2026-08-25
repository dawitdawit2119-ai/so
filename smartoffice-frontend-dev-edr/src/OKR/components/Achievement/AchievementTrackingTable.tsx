import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Save, Plus, Trash2, TrendingUp, Target, ChevronDown, ChevronRight, ChevronLeft, ChevronRight as RightIcon, Maximize2, Minimize2, Check, X } from "lucide-react";
import { useParams } from "react-router-dom";

import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Textarea } from "@/shared/common/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";

import { Badge } from "@/shared/common/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/shared/common/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/shared/common/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/common/ui/alert-dialog";
import { toast } from "sonner";

import { useAchievementMutations } from "../../hooks/useAchievement";
import { EmployeeExpectation } from "../../services/api/employeeExpectationService";
import {
  getCurrentFiscalPeriod,
  getCurrentFiscalQuarter,
  getFiscalQuarterMonths,
  getMonthName,
  isCurrentPeriod as isCurrentFiscalPeriod,
  isFuturePeriod as isFutureFiscalPeriod,
  isPastPeriod as isPastFiscalPeriod,
} from "../../utils/fiscalPeriod";

const sanitizeAchievementNumericInput = (raw: string): string => {
  let sanitized = raw.replace(/[^\d.]/g, "");
  const dotIndex = sanitized.indexOf(".");
  if (dotIndex !== -1) {
    sanitized =
      sanitized.slice(0, dotIndex + 1) +
      sanitized.slice(dotIndex + 1).replace(/\./g, "");
  }
  return sanitized;
};

// Support for both weekly and monthly expectations
interface Achievement {
  id?: string;
  expectationId?: string;
  value: number;
  remark: string;
  overachievementRemark?: string;
  isNew?: boolean;
  isModified?: boolean;
  toDelete?: boolean;
  sourceMonth?: number;
  sourceWeek?: number;
  createdAt?: string;
  validationError?: string;
  valueInput?: string;
}

interface WeeklyCell {
  expectationId?: string;
  expectationValue: number;
  overachievementRemark?: string;
  achievements: Achievement[];
  isExpanded: boolean;
}

interface MonthlyCell {
  expectationId?: string;
  expectationValue: number;
  overachievementRemark?: string;
  achievements: Achievement[];
  isExpanded: boolean;
}

interface DetailTaskData {
  detailTaskId: string;
  detailTaskName: string;
  weekly: {
    [month: number]: {
      [week: number]: WeeklyCell;
    };
  };
  monthly: {
    [month: number]: MonthlyCell;
  };
}

interface AchievementTrackingTableProps {
  detailTasks: Array<{
    id: string;
    name: {
      en: string;
      am: string;
    };
  }>;
  existingExpectations: EmployeeExpectation[];
  existingAchievements?: any[];
  year?: number;
  viewType?: 'weekly' | 'monthly'; // Add viewType prop
  month?: number; // Selected month to filter by (1-12)
  activeQuarter?: number; // Controlled active quarter from parent
}

interface PendingDelete {
  taskIndex: number;
  month: number;
  period: number;
  achIndex: number;
  isMonthly: boolean;
  achievementId?: string;
  isNew?: boolean;
}

export const AchievementTrackingTable = ({
  detailTasks,
  existingExpectations,
  existingAchievements = [],
  year = new Date().getFullYear(),
  viewType = 'weekly', // Default to weekly
  month, // Selected month to filter by
  activeQuarter: controlledActiveQuarter, // Controlled from parent
}: AchievementTrackingTableProps) => {
  const { t } = useTranslation();
  const { yearId } = useParams<{ yearId: string }>();
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const [isNearLeft, setIsNearLeft] = useState(false);
  const [isNearRight, setIsNearRight] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollBounds = () => {
    const el = tableContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  };

  const handleContainerMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const edgeZone = 80;
    setIsNearLeft(x < edgeZone);
    setIsNearRight(x > rect.width - edgeZone);
  };
  const [activeQuarter, setActiveQuarter] = useState<number>(
    controlledActiveQuarter || getCurrentFiscalQuarter(),
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [visibleMonths, setVisibleMonths] = useState<number[]>(
    getFiscalQuarterMonths(controlledActiveQuarter || getCurrentFiscalQuarter()),
  );

  const {
    create: createAchievement,
    update: updateAchievement,
    delete: deleteAchievement,
  } = useAchievementMutations();

  const [taskData, setTaskData] = useState<DetailTaskData[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [isMonthlyView, setIsMonthlyView] = useState<boolean>(viewType === 'monthly');
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [overAchievementModal, setOverAchievementModal] = useState<{
    expectationValue: number;
    totalAchievedValue: number;
    onConfirm: (remark: string) => Promise<void>;
  } | null>(null);
  const [overAchievementRemark, setOverAchievementRemark] = useState('');
  const lastHoverToastAtRef = useRef(0);

  const isFuturePeriod = (month: number, period: number) =>
    isFutureFiscalPeriod(month, period, { monthly: isMonthlyView });

  const isPastPeriod = (month: number, period: number) =>
    isPastFiscalPeriod(month, period, { monthly: isMonthlyView });

  const isCurrentPeriod = (month: number, period: number) =>
    isCurrentFiscalPeriod(month, period);

  const getFiscalPeriodForDate = (dateInput?: string | Date) => {
    if (!dateInput) return getCurrentFiscalPeriod();
    const date = new Date(dateInput);
    if (Number.isNaN(date.getTime())) return getCurrentFiscalPeriod();
    return getCurrentFiscalPeriod(date);
  };

  const isCurrentMonth = (month: number) => {
    const { fiscalMonth } = getCurrentFiscalPeriod();
    return month === fiscalMonth;
  };

  // Update view type when prop changes
  useEffect(() => {
    setIsMonthlyView(viewType === 'monthly');
  }, [viewType]);

  // Sync controlled activeQuarter from parent
  useEffect(() => {
    if (controlledActiveQuarter) {
      setActiveQuarter(controlledActiveQuarter);
    }
  }, [controlledActiveQuarter]);

  // Initialize data structure
  useEffect(() => {
    const initialData: DetailTaskData[] = detailTasks.map((task) => {
      // Initialize weekly data (4 weeks per month)
      const weeklyData: { [month: number]: { [week: number]: WeeklyCell } } = {};
      const monthlyData: { [month: number]: MonthlyCell } = {};
      
      // Initialize 12 months
      for (let month = 1; month <= 12; month++) {
        // Weekly data - 4 weeks per month
        weeklyData[month] = {};
        for (let week = 1; week <= 4; week++) {
          weeklyData[month][week] = {
            expectationValue: 0,
            achievements: [],
            isExpanded: false,
          };
        }
        
        // Monthly data - one cell per month
        monthlyData[month] = {
          expectationValue: 0,
          achievements: [],
          isExpanded: false,
        };
      }
      
      return {
        detailTaskId: task.id,
        detailTaskName: `${task.name?.en || "Unknown"} (${task.name?.am || "Unknown"})`,
        weekly: weeklyData,
        monthly: monthlyData,
      };
    });

    // Load existing expectations based on timeframe
    existingExpectations.forEach((expectation: EmployeeExpectation) => {
      if (Number(expectation.year) !== Number(year)) return;
      
      const taskIndex = initialData.findIndex(
        (task) => task.detailTaskId === expectation.detailTaskId
      );

      if (taskIndex === -1) return;

      if (expectation.timeframe === "weekly" && expectation.month && expectation.week) {
        // Weekly expectations
        initialData[taskIndex].weekly[expectation.month][expectation.week] = {
          expectationId: expectation.id,
          expectationValue: expectation.expectedValue,
          overachievementRemark: expectation.overachievementRemark || undefined,
          achievements: [],
          isExpanded: false,
        };
      } else if (expectation.timeframe === "monthly" && expectation.month) {
        // Monthly expectations
        initialData[taskIndex].monthly[expectation.month] = {
          expectationId: expectation.id,
          expectationValue: expectation.expectedValue,
          overachievementRemark: expectation.overachievementRemark || undefined,
          achievements: [],
          isExpanded: false,
        };
      }
    });

      // Load achievements for weekly view
      existingAchievements.forEach((achievement: any) => {
        const relatedExpectation = existingExpectations.find(
          (exp) => exp.id === achievement.expectationId
        );

      // If no matching expectation, resolve month from expectation id when possible
      if (!relatedExpectation) {
        const taskIndex = initialData.findIndex(
          (task) => task.detailTaskId === achievement.detailTaskId
        );

        if (taskIndex === -1) return;

        const expById = achievement.expectationId
          ? existingExpectations.find((exp) => exp.id === achievement.expectationId)
          : undefined;
        const targetMonth = expById?.month ? Number(expById.month) : 1;
        const resolvedExpectationId = achievement.expectationId || expById?.id;

        if (
          resolvedExpectationId &&
          !initialData[taskIndex].monthly[targetMonth].expectationId
        ) {
          initialData[taskIndex].monthly[targetMonth].expectationId =
            resolvedExpectationId;
          if (!initialData[taskIndex].monthly[targetMonth].expectationValue) {
            initialData[taskIndex].monthly[targetMonth].expectationValue =
              expById?.expectedValue || 0;
          }
        }

        initialData[taskIndex].monthly[targetMonth].achievements.push({
          id: achievement.id,
          expectationId: resolvedExpectationId,
          value: achievement.value,
          remark: achievement.remark || "",
          overachievementRemark: achievement.overachievementRemark || undefined,
          isNew: false,
          isModified: false,
        });
        return;
      }

      const taskIndex = initialData.findIndex(
        (task) => task.detailTaskId === relatedExpectation.detailTaskId
      );

      if (taskIndex === -1) return;

      if (relatedExpectation.timeframe === "weekly" && relatedExpectation.month && relatedExpectation.week) {
        // Weekly achievements
        const month = relatedExpectation.month;
        const week = relatedExpectation.week;
        const { fiscalMonth, fiscalWeek } = getCurrentFiscalPeriod();
        const achievementPeriod = getFiscalPeriodForDate(achievement.createdAt);
        const isExpectationPast = month < fiscalMonth || (month === fiscalMonth && week < fiscalWeek);
        const isCreatedInCurrentPeriod =
          achievementPeriod.fiscalMonth === fiscalMonth &&
          achievementPeriod.fiscalWeek === fiscalWeek;
        const shouldShowInCurrentWeek =
          isExpectationPast && isCreatedInCurrentPeriod;

        const targetMonth = shouldShowInCurrentWeek ? fiscalMonth : month;
        const targetWeek = shouldShowInCurrentWeek ? fiscalWeek : week;

        initialData[taskIndex].weekly[targetMonth][targetWeek].achievements.push({
          id: achievement.id,
          expectationId: achievement.expectationId || relatedExpectation.id,
          value: achievement.value,
          remark: achievement.remark || "",
          overachievementRemark: achievement.overachievementRemark || undefined,
          isNew: false,
          isModified: false,
          createdAt: achievement.createdAt,
          ...(shouldShowInCurrentWeek && { sourceMonth: month, sourceWeek: week }),
        });
      } else if (relatedExpectation.timeframe === "monthly" && relatedExpectation.month) {
        const month = Number(relatedExpectation.month);
        const { fiscalMonth } = getCurrentFiscalPeriod();
        const achievementPeriod = getFiscalPeriodForDate(achievement.createdAt);
        const isExpectationPast = month < fiscalMonth;
        const isCreatedInCurrentMonth =
          achievementPeriod.fiscalMonth === fiscalMonth;
        const shouldShowInCurrentMonth =
          isExpectationPast && isCreatedInCurrentMonth;

        const targetMonth = shouldShowInCurrentMonth ? fiscalMonth : month;
        const resolvedExpectationId =
          achievement.expectationId || relatedExpectation.id;

        if (
          resolvedExpectationId &&
          !initialData[taskIndex].monthly[month].expectationId
        ) {
          initialData[taskIndex].monthly[month].expectationId = resolvedExpectationId;
          if (!initialData[taskIndex].monthly[month].expectationValue) {
            initialData[taskIndex].monthly[month].expectationValue =
              relatedExpectation.expectedValue;
          }
        }
        if (
          resolvedExpectationId &&
          !initialData[taskIndex].monthly[targetMonth].expectationId &&
          targetMonth !== month
        ) {
          initialData[taskIndex].monthly[targetMonth].expectationId =
            resolvedExpectationId;
        }
        if (
          !initialData[taskIndex].monthly[targetMonth].expectationValue &&
          relatedExpectation.expectedValue &&
          targetMonth === month
        ) {
          initialData[taskIndex].monthly[targetMonth].expectationValue =
            relatedExpectation.expectedValue;
        }

        initialData[taskIndex].monthly[targetMonth].achievements.push({
          id: achievement.id,
          expectationId: resolvedExpectationId,
          value: achievement.value,
          remark: achievement.remark || "",
          overachievementRemark: achievement.overachievementRemark || undefined,
          isNew: false,
          isModified: false,
          createdAt: achievement.createdAt,
          ...(shouldShowInCurrentMonth && { sourceMonth: month }),
        });
      }
    });

    // Move carried achievements out of passed-week cells into the current week
    initialData.forEach((task) => {
      const { fiscalMonth, fiscalWeek } = getCurrentFiscalPeriod();
      const currentCell = task.weekly[fiscalMonth]?.[fiscalWeek];
      if (!currentCell) return;

      for (let m = 1; m <= 12; m++) {
        for (let w = 1; w <= 4; w++) {
          if (!isPastPeriod(m, w)) continue;
          const cell = task.weekly[m]?.[w];
          if (!cell?.achievements.length) continue;

          const remaining: Achievement[] = [];
          cell.achievements.forEach((ach) => {
            const period = getFiscalPeriodForDate(ach.createdAt);
            const createdThisWeek =
              period.fiscalMonth === fiscalMonth &&
              period.fiscalWeek === fiscalWeek;
            if (createdThisWeek) {
              currentCell.achievements.push({
                ...ach,
                sourceMonth: ach.sourceMonth ?? m,
                sourceWeek: ach.sourceWeek ?? w,
              });
            } else {
              remaining.push(ach);
            }
          });
          cell.achievements = remaining;
        }
      }
    });

    // Assign carried achievements in current week to passed weeks (keep current-week entries first)
    const { fiscalMonth, fiscalWeek } = getCurrentFiscalPeriod();
    initialData.forEach((task) => {
      const currentCell = task.weekly[fiscalMonth]?.[fiscalWeek];
      if (!currentCell || currentCell.achievements.length === 0) {
        return;
      }

      const pastWeeks: Array<{ month: number; week: number; expectationValue: number }> = [];
      for (let m = 1; m <= 12; m++) {
        for (let w = 1; w <= 4; w++) {
          const cell = task.weekly[m]?.[w];
          const isPast = m < fiscalMonth || (m === fiscalMonth && w < fiscalWeek);
          if (isPast && cell?.expectationId && (cell.expectationValue || 0) > 0) {
            const directTotal = (cell.achievements || [])
              .filter((a) => !a.toDelete)
              .reduce((sum, a) => sum + (a.value || 0), 0);
            const isFilled =
              directTotal > 0 &&
              (cell.expectationValue <= 0 ||
                directTotal >= cell.expectationValue - 0.001);
            if (!isFilled) {
              pastWeeks.push({
                month: m,
                week: w,
                expectationValue: cell.expectationValue,
              });
            }
          }
        }
      }

      const currentExpectationId = currentCell.expectationId;
      let reserveCurrentWeekEntry =
        !!(currentExpectationId && (currentCell.expectationValue || 0) > 0);
      const toAssign: Achievement[] = [];

      currentCell.achievements.forEach((ach) => {
        if (currentExpectationId && ach.expectationId === currentExpectationId) {
          ach.sourceMonth = undefined;
          ach.sourceWeek = undefined;
          return;
        }
        if (
          reserveCurrentWeekEntry &&
          ach.sourceMonth === undefined &&
          ach.sourceWeek === undefined
        ) {
          reserveCurrentWeekEntry = false;
          return;
        }
        toAssign.push(ach);
      });

      const sortedCarried = [...toAssign].sort(
        (a, b) =>
          new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime(),
      );
      const usedPastWeeks = new Set<string>();

      sortedCarried.forEach((ach) => {
        ach.sourceMonth = undefined;
        ach.sourceWeek = undefined;
      });

      sortedCarried.forEach((ach) => {
        const valueMatch = pastWeeks.find((pw) => {
          const key = `${pw.month}-${pw.week}`;
          if (usedPastWeeks.has(key)) return false;
          return Math.abs(pw.expectationValue - ach.value) < 0.01;
        });
        if (valueMatch) {
          ach.sourceMonth = valueMatch.month;
          ach.sourceWeek = valueMatch.week;
          usedPastWeeks.add(`${valueMatch.month}-${valueMatch.week}`);
        }
      });

      sortedCarried.forEach((ach) => {
        if (ach.sourceMonth !== undefined) return;
        const nextWeek = pastWeeks.find(
          (pw) => !usedPastWeeks.has(`${pw.month}-${pw.week}`),
        );
        if (nextWeek) {
          ach.sourceMonth = nextWeek.month;
          ach.sourceWeek = nextWeek.week;
          usedPastWeeks.add(`${nextWeek.month}-${nextWeek.week}`);
        }
      });
    });

    // Move carried achievements out of passed-month cells into the current month
    const { fiscalMonth: currentFiscalMonth } = getCurrentFiscalPeriod();
    initialData.forEach((task) => {
      const currentCell = task.monthly[currentFiscalMonth];
      if (!currentCell) return;

      for (let m = 1; m <= 12; m++) {
        if (m >= currentFiscalMonth) continue;
        const cell = task.monthly[m];
        if (!cell?.achievements.length) continue;

        const remaining: Achievement[] = [];
        cell.achievements.forEach((ach) => {
          const period = getFiscalPeriodForDate(ach.createdAt);
          const createdThisMonth = period.fiscalMonth === currentFiscalMonth;
          if (createdThisMonth) {
            currentCell.achievements.push({
              ...ach,
              sourceMonth: ach.sourceMonth ?? m,
            });
          } else {
            remaining.push(ach);
          }
        });
        cell.achievements = remaining;
      }
    });

    // Assign carried achievements in current month to passed months (keep current-month entries first)
    initialData.forEach((task) => {
      const currentCell = task.monthly[currentFiscalMonth];
      if (!currentCell || currentCell.achievements.length === 0) {
        return;
      }

      const pastMonths: Array<{ month: number; expectationValue: number }> = [];
      for (let m = 1; m <= 12; m++) {
        if (m >= currentFiscalMonth) continue;
        const cell = task.monthly[m];
        if (cell?.expectationId && (cell.expectationValue || 0) > 0) {
          const directTotal = (cell.achievements || [])
            .filter((a) => !a.toDelete)
            .reduce((sum, a) => sum + (a.value || 0), 0);
          const isFilled =
            directTotal > 0 &&
            (cell.expectationValue <= 0 ||
              directTotal >= cell.expectationValue - 0.001);
          if (!isFilled) {
            pastMonths.push({
              month: m,
              expectationValue: cell.expectationValue,
            });
          }
        }
      }

      const currentExpectationId = currentCell.expectationId;
      let reserveCurrentMonthEntry =
        !!(currentExpectationId && (currentCell.expectationValue || 0) > 0);
      const toAssign: Achievement[] = [];

      currentCell.achievements.forEach((ach) => {
        if (currentExpectationId && ach.expectationId === currentExpectationId) {
          ach.sourceMonth = undefined;
          return;
        }
        if (reserveCurrentMonthEntry && ach.sourceMonth === undefined) {
          reserveCurrentMonthEntry = false;
          return;
        }
        toAssign.push(ach);
      });

      const sortedCarried = [...toAssign].sort(
        (a, b) =>
          new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime(),
      );
      const usedPastMonths = new Set<number>();

      sortedCarried.forEach((ach) => {
        ach.sourceMonth = undefined;
      });

      sortedCarried.forEach((ach) => {
        const valueMatch = pastMonths.find((pm) => {
          if (usedPastMonths.has(pm.month)) return false;
          return Math.abs(pm.expectationValue - ach.value) < 0.01;
        });
        if (valueMatch) {
          ach.sourceMonth = valueMatch.month;
          usedPastMonths.add(valueMatch.month);
        }
      });

      sortedCarried.forEach((ach) => {
        if (ach.sourceMonth !== undefined) return;
        const nextMonth = pastMonths.find((pm) => !usedPastMonths.has(pm.month));
        if (nextMonth) {
          ach.sourceMonth = nextMonth.month;
          usedPastMonths.add(nextMonth.month);
        }
      });
    });

    setTaskData(initialData);
  }, [detailTasks, existingExpectations, existingAchievements, year]);

  // Toggle fullscreen
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  // Navigation functions
  const scrollLeft = () => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollBy({ left: -300, behavior: 'smooth' });
      setTimeout(updateScrollBounds, 320);
    }
  };

  const scrollRight = () => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollBy({ left: 300, behavior: 'smooth' });
      setTimeout(updateScrollBounds, 320);
    }
  };

  // Toggle cell expansion
  const toggleCellExpansion = (
    taskIndex: number,
    month: number,
    period: number // week for weekly, not used for monthly
  ) => {
    if (isFuturePeriod(month, period)) {
      toast.error(t("achievement.futureWeekLocked", "Future period locked"), {
        description: t(
          "achievement.futureWeekLocked",
          "This week is in a future period. Achievements cannot be added yet.",
        ),
      });
      return;
    }

    if (isPastPeriod(month, period)) {
      toast.error(t("achievement.pastWeekLocked", "Passed period locked"), {
        description: isMonthlyView
          ? t(
              "achievement.pastMonthCardClickMessage",
              "You cannot add achievement in a passed month. Please use the current month.",
            )
          : t(
              "achievement.pastWeekCardClickMessage",
              "You cannot add achievement in passed week. Please use the current week.",
            ),
      });
      return;
    }

    const newData = [...taskData];

    if (isMonthlyView) {
      newData[taskIndex].monthly[month].isExpanded =
        !newData[taskIndex].monthly[month].isExpanded;
    } else {
      newData[taskIndex].weekly[month][period].isExpanded =
        !newData[taskIndex].weekly[month][period].isExpanded;
    }

    setTaskData(newData);
  };

  // Add new achievement
  const addAchievement = (taskIndex: number, month: number, period: number) => {
    const newData = [...taskData];

    if (isMonthlyView) {
      const { fiscalMonth } = getCurrentFiscalPeriod();
      let targetMonth = month;
      let sourceMonth: number | undefined;

      if (isPastPeriod(month, period)) {
        sourceMonth = month;
        targetMonth = fiscalMonth;
        newData[taskIndex].monthly[targetMonth].isExpanded = true;

        toast.info(t("achievement.carriedToCurrentMonth", "Recorded in current month"), {
          description: t(
            "achievement.carriedFromMonthMessage",
            "This achievement is for work done in {{period}} and will be saved under the current month ({{currentPeriod}}).",
            {
              period: getMonthName(sourceMonth),
              currentPeriod: getMonthName(targetMonth),
            },
          ),
        });
      } else if (isCurrentMonth(targetMonth)) {
        const currentCell = newData[taskIndex].monthly[targetMonth];
        const hasOwnExpectation = hasOwnMonthlyExpectation(currentCell);
        const unfilledPast = getUnfilledPastExpectationMonths(newData[taskIndex]);
        const hasDirectCurrentMonthEntry = (currentCell.achievements || []).some(
          (a) => !a.toDelete && a.sourceMonth === undefined,
        );

        newData[taskIndex].monthly[targetMonth].isExpanded = true;

        if (!hasOwnExpectation && unfilledPast.length === 0) {
          toast.error(t(
            "achievement.noExpectationForCurrentMonth",
            "Current month has no expectation. You can only add achievements for unfilled passed months.",
          ));
          return;
        }

        if (hasOwnExpectation && !hasDirectCurrentMonthEntry) {
          // Current month achievement first
        } else {
          const nextSource = getNextPastMonthSourceForAdd(newData[taskIndex]);
          if (nextSource) {
            sourceMonth = nextSource.sourceMonth;
          } else if (!hasOwnExpectation) {
            toast.error(t(
              "achievement.allPastMonthsHaveEntry",
              "Each passed month with expectation already has an achievement entry.",
            ));
            return;
          }
        }
      }

      newData[taskIndex].monthly[targetMonth].achievements.push({
        value: 0,
        remark: "",
        isNew: true,
        isModified: false,
        ...(sourceMonth !== undefined && { sourceMonth }),
      });
    } else {
      const { fiscalMonth, fiscalWeek } = getCurrentFiscalPeriod();
      let targetMonth = month;
      let targetWeek = period;
      let sourceMonth: number | undefined;
      let sourceWeek: number | undefined;

      if (isPastPeriod(month, period)) {
        sourceMonth = month;
        sourceWeek = period;
        targetMonth = fiscalMonth;
        targetWeek = fiscalWeek;
        newData[taskIndex].weekly[targetMonth][targetWeek].isExpanded = true;

        toast.info(t("achievement.carriedToCurrentWeek", "Recorded in current week"), {
          description: t(
            "achievement.carriedFromWeekMessage",
            "This achievement is for work done in {{period}} and will be saved under the current week ({{currentPeriod}}).",
            {
              period: `${getMonthName(sourceMonth)} W${sourceWeek}`,
              currentPeriod: `${getMonthName(targetMonth)} W${targetWeek}`,
            },
          ),
        });
      } else if (isCurrentPeriod(targetMonth, targetWeek)) {
        const currentCell = newData[taskIndex].weekly[targetMonth][targetWeek];
        const hasOwnExpectation = hasOwnWeeklyExpectation(currentCell);
        const unfilledPast = getUnfilledPastExpectationWeeks(newData[taskIndex]);
        const hasDirectCurrentWeekEntry = (currentCell.achievements || []).some(
          (a) =>
            !a.toDelete &&
            a.sourceMonth === undefined &&
            a.sourceWeek === undefined,
        );

        newData[taskIndex].weekly[targetMonth][targetWeek].isExpanded = true;

        if (!hasOwnExpectation && unfilledPast.length === 0) {
          toast.error(t(
            "achievement.noExpectationForCurrentWeek",
            "Current week has no expectation. You can only add achievements for unfilled passed weeks.",
          ));
          return;
        }

        if (hasOwnExpectation && !hasDirectCurrentWeekEntry) {
          // Current week achievement first
        } else {
          const nextSource = getNextPastWeekSourceForAdd(newData[taskIndex]);
          if (nextSource) {
            sourceMonth = nextSource.sourceMonth;
            sourceWeek = nextSource.sourceWeek;
          } else if (!hasOwnExpectation) {
            toast.error(t(
              "achievement.allPastWeeksHaveEntry",
              "Each passed week with expectation already has an achievement entry.",
            ));
            return;
          }
        }
      }

      newData[taskIndex].weekly[targetMonth][targetWeek].achievements.push({
        value: 0,
        remark: "",
        isNew: true,
        isModified: false,
        ...(sourceMonth !== undefined && { sourceMonth, sourceWeek }),
      });
    }

    setTaskData(newData);
    setHasChanges(true);
  };

  const getAchievementValueDisplay = (achievement: Achievement) =>
    achievement.valueInput ??
    (achievement.value > 0 ? String(achievement.value) : "");

  const resolveAchievementValue = (achievement: Achievement): number => {
    if (achievement.valueInput !== undefined) {
      const trimmed = achievement.valueInput.trim();
      if (!trimmed || trimmed === ".") return 0;
      const parsed = Number(trimmed);
      return Number.isNaN(parsed) ? 0 : parsed;
    }
    return achievement.value;
  };

  // Update achievement
  const updateAchievementValue = (
    taskIndex: number,
    month: number,
    period: number,
    achIndex: number,
    field: "value" | "remark",
    value: string | number
  ) => {
    const newData = [...taskData];
    let achievement;
    
    if (isMonthlyView) {
      achievement = newData[taskIndex].monthly[month].achievements[achIndex];
    } else {
      achievement = newData[taskIndex].weekly[month][period].achievements[achIndex];
    }
    
    if (!achievement) return;
    
    if (field === "value") {
      const raw = sanitizeAchievementNumericInput(String(value));
      achievement.valueInput = raw;
      const trimmed = raw.trim();
      if (!trimmed || trimmed === ".") {
        achievement.value = 0;
      } else {
        const parsed = Number(trimmed);
        achievement.value = Number.isNaN(parsed) ? 0 : parsed;
      }
    } else {
      achievement.remark = String(value);
    }

    achievement.validationError = undefined;
    achievement.isModified = true;
    setTaskData(newData);
    setHasChanges(true);
  };

  // Mark achievement for deletion
  const markAchievementForDeletion = (
    taskIndex: number,
    month: number,
    period: number,
    achIndex: number
  ) => {
    let achievement;

    const currentData = [...taskData];

    if (isMonthlyView) {
      const achievementArray = currentData[taskIndex].monthly[month].achievements;
      achievement = achievementArray[achIndex];
    } else {
      const achievementArray = currentData[taskIndex].weekly[month][period].achievements;
      achievement = achievementArray[achIndex];
    }

    if (!achievement) return;
    setPendingDelete({
      taskIndex,
      month,
      period,
      achIndex,
      isMonthly: isMonthlyView,
      achievementId: achievement.id,
      isNew: achievement.isNew,
    });
  };

  const confirmDeleteAchievement = async () => {
    if (!pendingDelete) return;

    const newData = [...taskData];
    const { taskIndex, month, period, achIndex, isMonthly, achievementId, isNew } =
      pendingDelete;

    if (isNew) {
      if (isMonthly) {
        newData[taskIndex].monthly[month].achievements.splice(achIndex, 1);
      } else {
        newData[taskIndex].weekly[month][period].achievements.splice(achIndex, 1);
      }
      setTaskData(newData);
      setHasChanges(true);
      setPendingDelete(null);
      return;
    }

    if (!achievementId) {
      setPendingDelete(null);
      return;
    }

    try {
      await deleteAchievement.mutateAsync(achievementId);

      // Remove all duplicate visual entries with same id.
      newData.forEach((taskRow) => {
        Object.values(taskRow.monthly).forEach((monthCell) => {
          monthCell.achievements = monthCell.achievements.filter(
            (ach) => ach.id !== achievementId,
          );
        });
        Object.values(taskRow.weekly).forEach((monthWeeks) => {
          Object.values(monthWeeks).forEach((weekCell) => {
            weekCell.achievements = weekCell.achievements.filter(
              (ach) => ach.id !== achievementId,
            );
          });
        });
      });

      setTaskData(newData);
      setHasChanges(false);
    } catch {
      // Toast already handled by mutation onError.
    } finally {
      setPendingDelete(null);
    }
  };

  // Calculate totals for WEEKLY view
  const calculateWeeklyAchievementTotal = (
    taskIndex: number,
    month: number,
    week: number
  ) => {
    if (isPastPeriod(month, week)) {
      return 0;
    }
    return taskData[taskIndex]?.weekly[month][week].achievements
      .filter((ach) => !ach.toDelete)
      .reduce((sum, ach) => sum + ach.value, 0);
  };

  // Calculate totals for MONTHLY view
  const calculateMonthlyAchievementTotal = (
    taskIndex: number,
    month: number
  ) => {
    return taskData[taskIndex]?.monthly[month].achievements
      .filter((ach) => !ach.toDelete)
      .reduce((sum, ach) => sum + ach.value, 0);
  };

  // Calculate yearly total based on view type
  const calculateYearlyAchievementTotal = (taskIndex: number) => {
    let total = 0;
    
    if (isMonthlyView) {
      for (let month = 1; month <= 12; month++) {
        total += calculateMonthlyAchievementTotal(taskIndex, month);
      }
    } else {
      for (let month = 1; month <= 12; month++) {
        for (let week = 1; week <= 4; week++) {
          total += calculateWeeklyAchievementTotal(taskIndex, month, week);
        }
      }
    }
    
    return total;
  };

  // Calculate expectation totals
  const calculateMonthlyExpectationTotal = (
    taskIndex: number,
    month: number
  ) => {
    if (isMonthlyView) {
      return taskData[taskIndex]?.monthly[month].expectationValue || 0;
    } else {
      return Object.values(taskData[taskIndex]?.weekly[month] || {}).reduce(
        (sum, week) => sum + week.expectationValue,
        0
      );
    }
  };

  const calculateYearlyExpectationTotal = (taskIndex: number) => {
    let total = 0;
    for (let month = 1; month <= 12; month++) {
      total += calculateMonthlyExpectationTotal(taskIndex, month);
    }
    return total;
  };

  // Save all changes
  const handleSave = async () => {
    const operations: Array<{
      type: 'create' | 'update' | 'delete';
      promise: Promise<unknown>;
      description: string;
    }> = [];

    for (const task of taskData) {
      if (isMonthlyView) {
        // Handle monthly achievements
        for (const [month, monthData] of Object.entries(task.monthly)) {
          const monthNum = Number(month);
          
          for (const achievement of monthData.achievements) {
            const expectationId = getMonthlyExpectationId(
              task,
              monthNum,
              achievement,
            );

            if (achievement.toDelete && achievement.id) {
              operations.push({
                type: 'delete',
                promise: deleteAchievement.mutateAsync(achievement.id),
                description: `Deleting monthly achievement (${achievement.value}) for ${getMonthName(monthNum)}`,
              });
            } else if (achievement.isNew && achievement.value > 0) {
              if (!expectationId) {
                console.warn(
                  "Cannot create achievement without expectation ID. Please set expectations first."
                );
                continue;
              }
              const isOverMonthlyExpectation = !isMonthlyValueWithinExpectation(
                task,
                monthNum,
                achievement,
                achievement.value,
              );
              if (isOverMonthlyExpectation && !achievement.remark?.trim()) {
                toast.error(t(
                  "achievement.remarkRequiredForOverAchievement",
                  "A remark is required when the achievement exceeds the expectation.",
                ));
                continue;
              }
              operations.push({
                type: 'create',
                promise: createAchievement.mutateAsync({
                  value: achievement.value,
                  remark: achievement.remark,
                  expectationId,
                }),
                description: `Creating monthly achievement: ${achievement.value} for ${getMonthName(monthNum)}`,
              });
            } else if (achievement.isModified && achievement.id) {
              if (!expectationId) {
                console.warn(
                  "Cannot update achievement without expectation ID. Please set expectations first."
                );
                continue;
              }
              const isOverMonthlyExpectationUpdate = !isMonthlyValueWithinExpectation(
                task,
                monthNum,
                achievement,
                achievement.value,
                achievement.id,
              );
              if (isOverMonthlyExpectationUpdate && !achievement.remark?.trim()) {
                toast.error(t(
                  "achievement.remarkRequiredForOverAchievement",
                  "A remark is required when the achievement exceeds the expectation.",
                ));
                continue;
              }
              operations.push({
                type: 'update',
                promise: updateAchievement.mutateAsync({
                  id: achievement.id,
                  data: {
                    value: achievement.value,
                    remark: achievement.remark,
                    expectationId,
                  },
                }),
                description: `Updating monthly achievement: ${achievement.value} for ${getMonthName(monthNum)}`,
              });
            }
          }
        }
      } else {
        // Handle weekly achievements (original logic)
        for (const [month, monthData] of Object.entries(task.weekly)) {
          for (const [week, weekData] of Object.entries(monthData)) {
            for (const achievement of weekData.achievements) {
              if (achievement.toDelete && achievement.id) {
                operations.push({
                  type: 'delete',
                  promise: deleteAchievement.mutateAsync(achievement.id),
                  description: `Deleting achievement (${achievement.value})`,
                });
              } else if (achievement.isNew && achievement.value > 0) {
                const expectationId = getWeeklyExpectationId(
                  task,
                  Number(month),
                  Number(week),
                  achievement,
                );
                const isOverWeeklyExpectation = !isWeeklyValueWithinExpectation(
                  task,
                  Number(month),
                  Number(week),
                  achievement,
                  achievement.value,
                );
                if (!expectationId) {
                  console.warn(
                    "Cannot create achievement without expectation ID. Please set expectations first."
                  );
                  continue;
                }
                if (isOverWeeklyExpectation && !achievement.remark?.trim()) {
                  toast.error(t(
                    "achievement.remarkRequiredForOverAchievement",
                    "A remark is required when the achievement exceeds the expectation.",
                  ));
                  continue;
                }
                operations.push({
                  type: 'create',
                  promise: createAchievement.mutateAsync({
                    value: achievement.value,
                    remark: achievement.remark,
                    expectationId,
                  }),
                  description: achievement.sourceMonth
                    ? `Creating achievement: ${achievement.value} (from ${formatWeekPeriod(achievement.sourceMonth, achievement.sourceWeek!)})`
                    : `Creating achievement: ${achievement.value} (${getMonthName(Number(month))} W${week})`,
                });
              } else if (achievement.isModified && achievement.id) {
                const expectationId = getWeeklyExpectationId(
                  task,
                  Number(month),
                  Number(week),
                  achievement,
                );
                const isOverWeeklyExpectationUpdate = !isWeeklyValueWithinExpectation(
                  task,
                  Number(month),
                  Number(week),
                  achievement,
                  achievement.value,
                  achievement.id,
                );
                if (isOverWeeklyExpectationUpdate && !achievement.remark?.trim()) {
                  toast.error(t(
                    "achievement.remarkRequiredForOverAchievement",
                    "A remark is required when the achievement exceeds the expectation.",
                  ));
                  continue;
                }
                operations.push({
                  type: 'update',
                  promise: updateAchievement.mutateAsync({
                    id: achievement.id,
                    data: {
                      value: achievement.value,
                      remark: achievement.remark,
                      expectationId: expectationId!,
                    },
                  }),
                  description: `Updating achievement: ${achievement.value} (${getMonthName(Number(month))} W${week})`,
                });
              }
            }
          }
        }
      }
    }

    if (operations.length === 0) {
      return;
    }

    try {
      const results = await Promise.allSettled(operations.map(op => op.promise));
      
      let failureCount = 0;

      results.forEach((result) => {
        if (result.status === 'rejected') {
          failureCount++;
        }
      });

      if (failureCount === 0) {
        setHasChanges(false);
        // Reset modified flags
        const newData = taskData.map((task) => {
          if (isMonthlyView) {
            return {
              ...task,
              monthly: Object.fromEntries(
                Object.entries(task.monthly).map(([month, monthData]) => [
                  month,
                  {
                    ...monthData,
                    achievements: monthData.achievements
                      .filter((ach) => !ach.toDelete)
                      .map((ach) => ({ ...ach, isNew: false, isModified: false })),
                  },
                ])
              ),
            };
          } else {
            return {
              ...task,
              weekly: Object.fromEntries(
                Object.entries(task.weekly).map(([month, monthData]) => [
                  month,
                  Object.fromEntries(
                    Object.entries(monthData).map(([week, weekData]) => [
                      week,
                      {
                        ...weekData,
                        achievements: weekData.achievements
                          .filter((ach) => !ach.toDelete)
                          .map((ach) => ({ ...ach, isNew: false, isModified: false })),
                      },
                    ])
                  ),
                ])
              ),
            };
          }
        });
        setTaskData(newData);
      }
    } catch (error: unknown) {
      console.error("Error saving achievements:", error);
      toast.error(t("achievement.saveFailed", "An unexpected error occurred while saving achievements"));
    }
  };

  const getAmharicMonthName = (month: number) => {
    const fiscalAmharicMonths = [
      "ሐምሌ", "ነሐሴ", "መስከረም", "ጥቅምት", "ህዳር", "ታህሳስ",
      "ጥር", "የካቲት", "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ",
    ];
    return fiscalAmharicMonths[month - 1] || "";
  };

  // Update visible months when quarter changes or month prop is provided
  useEffect(() => {
    if (month) {
      // If a specific month is selected from parent, show only that month
      setVisibleMonths([month]);
    } else {
      // Otherwise show all months for the current quarter
      setVisibleMonths(getFiscalQuarterMonths(activeQuarter));
    }
  }, [activeQuarter, month]);

  const getWeeklyExpectationId = (
    task: DetailTaskData,
    month: number,
    week: number,
    achievement: Achievement,
  ) => {
    const getLatestPastExpectationId = () => {
      const { fiscalMonth, fiscalWeek } = getCurrentFiscalPeriod();
      let bestMonth = -1;
      let bestWeek = -1;
      let bestId: string | undefined;

      for (let m = 1; m <= 12; m++) {
        for (let w = 1; w <= 4; w++) {
          if (!isPastPeriod(m, w)) continue;
          const candidateId = task.weekly[m]?.[w]?.expectationId;
          if (!candidateId) continue;

          const isBeforeOrAtCurrentMonth = m < fiscalMonth || (m === fiscalMonth && w < fiscalWeek);
          if (!isBeforeOrAtCurrentMonth) continue;

          if (m > bestMonth || (m === bestMonth && w > bestWeek)) {
            bestMonth = m;
            bestWeek = w;
            bestId = candidateId;
          }
        }
      }

      return bestId;
    };

    if (achievement.sourceMonth !== undefined && achievement.sourceWeek !== undefined) {
      const sourceCell =
        task.weekly[achievement.sourceMonth]?.[achievement.sourceWeek];
      if (sourceCell?.expectationId) {
        return sourceCell.expectationId;
      }
      const { fiscalMonth, fiscalWeek } = getCurrentFiscalPeriod();
      return (
        task.weekly[fiscalMonth]?.[fiscalWeek]?.expectationId ??
        getLatestPastExpectationId()
      );
    }
    return task.weekly[month]?.[week]?.expectationId ?? getLatestPastExpectationId();
  };

  const getMonthlyExpectationId = (
    task: DetailTaskData,
    month: number,
    achievement?: Achievement,
  ): string | undefined => {
    if (achievement?.sourceMonth !== undefined) {
      const sourceCell = task.monthly[achievement.sourceMonth];
      if (sourceCell?.expectationId) return sourceCell.expectationId;

      const { fiscalMonth } = getCurrentFiscalPeriod();
      return task.monthly[fiscalMonth]?.expectationId;
    }

    const cellExpectationId = task.monthly[month]?.expectationId;
    if (cellExpectationId) return cellExpectationId;

    if (achievement?.expectationId) return achievement.expectationId;

    if (achievement?.id) {
      const apiAchievement = existingAchievements.find(
        (item) => item.id === achievement.id,
      );
      if (apiAchievement?.expectationId) return apiAchievement.expectationId;
    }

    const monthlyExpectation = existingExpectations.find(
      (exp) =>
        exp.detailTaskId === task.detailTaskId &&
        exp.timeframe === "monthly" &&
        Number(exp.month) === month,
    );
    if (monthlyExpectation?.id) return monthlyExpectation.id;

    if (achievement?.expectationId) {
      const linkedExpectation = existingExpectations.find(
        (exp) => exp.id === achievement.expectationId,
      );
      if (linkedExpectation?.id) return linkedExpectation.id;
    }

    return undefined;
  };

  const formatWeekPeriod = (m: number, w: number) =>
    `${getMonthName(m)} W${w}`;

  const hasOwnWeeklyExpectation = (cell?: WeeklyCell) =>
    !!(cell?.expectationId && (cell.expectationValue || 0) > 0);

  const hasOwnMonthlyExpectation = (cell?: MonthlyCell) =>
    !!(cell?.expectationId && (cell.expectationValue || 0) > 0);

  const formatCarriedAchievementMonthsList = (achievements: Achievement[]) =>
    achievements
      .filter((a) => !a.toDelete && a.sourceMonth !== undefined)
      .map(
        (a) =>
          `${getMonthName(a.sourceMonth!)} (${(a.value || 0).toFixed(2)})`,
      )
      .join(", ");

  const formatCompletionDisplay = (achieved: number, expected: number) => {
    if (expected <= 0) {
      return t("achievement.emptyExpectation", "Empty expectation");
    }
    const percentage = (achieved / expected) * 100;
    if (percentage > 100) {
      return t("achievement.completionExceeded", "100+");
    }
    return `${percentage.toFixed(1)}%`;
  };

  const formatCompletionDisplayShort = (achieved: number, expected: number) => {
    if (expected <= 0) return "0";
    const percentage = (achieved / expected) * 100;
    if (percentage > 100) return "100+";
    return `${percentage.toFixed(0)}%`;
  };

  const formatCarriedAchievementWeeksList = (achievements: Achievement[]) =>
    achievements
      .filter(
        (a) =>
          !a.toDelete &&
          a.sourceMonth !== undefined &&
          a.sourceWeek !== undefined,
      )
      .map(
        (a) =>
          `${formatWeekPeriod(a.sourceMonth!, a.sourceWeek!)} (${(a.value || 0).toFixed(2)})`,
      )
      .join(", ");

  const resolveWeeklyExpectationContext = (
    task: DetailTaskData,
    month: number,
    week: number,
    achievement: Achievement,
  ) => {
    if (achievement.sourceMonth !== undefined && achievement.sourceWeek !== undefined) {
      const sourceCell = task.weekly[achievement.sourceMonth]?.[achievement.sourceWeek];
      if (sourceCell?.expectationId) {
        return {
          expectationId: sourceCell.expectationId,
          expectationValue: sourceCell.expectationValue,
        };
      }

      // Fallback: if the source expectation doesn't exist anymore, fall back to current week.
      const { fiscalMonth, fiscalWeek } = getCurrentFiscalPeriod();
      const currentWeekCell = task.weekly[fiscalMonth]?.[fiscalWeek];
      return {
        expectationId: currentWeekCell?.expectationId,
        expectationValue: currentWeekCell?.expectationValue || 0,
      };
    }

    const directCell = task.weekly[month]?.[week];
    return {
      expectationId: directCell?.expectationId,
      expectationValue: directCell?.expectationValue || 0,
    };
  };

  const isWeeklyValueWithinExpectation = (
    task: DetailTaskData,
    month: number,
    week: number,
    achievement: Achievement,
    candidateValue: number,
    currentAchievementId?: string,
  ) => {
    const context = resolveWeeklyExpectationContext(task, month, week, achievement);
    const limit = context.expectationValue || 0;
    if (limit <= 0) return true;

    // Carried achievements are validated against their source week only.
    if (
      achievement.sourceMonth !== undefined &&
      achievement.sourceWeek !== undefined
    ) {
      return candidateValue <= limit + 0.001;
    }

    const currentCell = task.weekly[month]?.[week];
    const totalWithoutCurrent = (currentCell?.achievements || [])
      .filter((a) => !a.toDelete && a.id !== currentAchievementId)
      .reduce((sum, a) => sum + (a.value || 0), 0);

    return totalWithoutCurrent + candidateValue <= limit + 0.001;
  };

  const getWeeklyExpectationExceededMessage = (
    task: DetailTaskData,
    month: number,
    week: number,
    achievement: Achievement,
  ) => {
    const context = resolveWeeklyExpectationContext(task, month, week, achievement);
    const limit = context.expectationValue || 0;

    if (
      achievement.sourceMonth !== undefined &&
      achievement.sourceWeek !== undefined
    ) {
      return t(
        "achievement.exceedsPassedWeekExpectation",
        "Achievement exceeds the passed week expectation ({{limit}}).",
        {
          limit: limit.toFixed(2),
          period: formatWeekPeriod(achievement.sourceMonth, achievement.sourceWeek),
        },
      );
    }

    return t(
      "achievement.exceedsExpectationLimit",
      "Achievement exceeds the week expectation ({{limit}}).",
      { limit: limit.toFixed(2) },
    );
  };

  const extractAchievementId = (result: unknown): string | undefined => {
    if (!result || typeof result !== "object") return undefined;
    const payload = result as Record<string, unknown>;
    if (typeof payload.id === "string") return payload.id;
    if (payload.data && typeof payload.data === "object") {
      const nested = payload.data as Record<string, unknown>;
      if (typeof nested.id === "string") return nested.id;
    }
    return undefined;
  };

  const getAllPastExpectationWeeks = (task: DetailTaskData) => {
    const weeks: Array<{ month: number; week: number; expectationValue: number }> = [];
    for (let m = 1; m <= 12; m++) {
      for (let w = 1; w <= 4; w++) {
        const cell = task.weekly[m]?.[w];
        if (
          isPastPeriod(m, w) &&
          cell?.expectationId &&
          (cell.expectationValue || 0) > 0
        ) {
          weeks.push({
            month: m,
            week: w,
            expectationValue: cell.expectationValue,
          });
        }
      }
    }
    return weeks;
  };

  const isPastWeekFilled = (task: DetailTaskData, month: number, week: number) => {
    const cell = task.weekly[month]?.[week];
    if (!cell) return false;

    const directTotal = (cell.achievements || [])
      .filter((a) => !a.toDelete)
      .reduce((sum, a) => sum + (a.value || 0), 0);

    if (directTotal > 0) {
      const expectation = cell.expectationValue || 0;
      return expectation <= 0 || directTotal >= expectation - 0.001;
    }

    const { fiscalMonth, fiscalWeek } = getCurrentFiscalPeriod();
    const currentAchievements =
      task.weekly[fiscalMonth]?.[fiscalWeek]?.achievements || [];
    return currentAchievements.some(
      (a) =>
        !a.toDelete &&
        a.sourceMonth === month &&
        a.sourceWeek === week,
    );
  };

  const getUnfilledPastExpectationWeeks = (task: DetailTaskData) =>
    getAllPastExpectationWeeks(task).filter(
      (w) => !isPastWeekFilled(task, w.month, w.week),
    );

  const getPastWeeklyExpectationTotal = (task: DetailTaskData) => {
    return getUnfilledPastExpectationWeeks(task).reduce(
      (sum, w) => sum + w.expectationValue,
      0,
    );
  };

  const formatPastExpectationWeeksList = (task: DetailTaskData) =>
    getUnfilledPastExpectationWeeks(task)
      .map(
        (w) =>
          `${formatWeekPeriod(w.month, w.week)} (${w.expectationValue.toFixed(2)})`,
      )
      .join(", ");

  const getNextPastWeekSourceForAdd = (task: DetailTaskData) => {
    const { fiscalMonth, fiscalWeek } = getCurrentFiscalPeriod();
    const currentAchievements =
      task.weekly[fiscalMonth]?.[fiscalWeek]?.achievements || [];

    for (const pastWeek of getUnfilledPastExpectationWeeks(task)) {
      const hasEntryInCurrentWeek = currentAchievements.some(
        (a) =>
          !a.toDelete &&
          a.sourceMonth === pastWeek.month &&
          a.sourceWeek === pastWeek.week,
      );
      if (!hasEntryInCurrentWeek) {
        return {
          sourceMonth: pastWeek.month,
          sourceWeek: pastWeek.week,
          expectationValue: pastWeek.expectationValue,
        };
      }
    }
    return null;
  };

  const getAllPastExpectationMonths = (task: DetailTaskData) => {
    const months: Array<{ month: number; expectationValue: number }> = [];
    for (let m = 1; m <= 12; m++) {
      const cell = task.monthly[m];
      if (
        isPastPeriod(m, 1) &&
        cell?.expectationId &&
        (cell.expectationValue || 0) > 0
      ) {
        months.push({
          month: m,
          expectationValue: cell.expectationValue,
        });
      }
    }
    return months;
  };

  const isPastMonthFilled = (task: DetailTaskData, month: number) => {
    const cell = task.monthly[month];
    if (!cell) return false;

    const directTotal = (cell.achievements || [])
      .filter((a) => !a.toDelete)
      .reduce((sum, a) => sum + (a.value || 0), 0);

    if (directTotal > 0) {
      const expectation = cell.expectationValue || 0;
      return expectation <= 0 || directTotal >= expectation - 0.001;
    }

    const { fiscalMonth } = getCurrentFiscalPeriod();
    const currentAchievements = task.monthly[fiscalMonth]?.achievements || [];
    return currentAchievements.some(
      (a) => !a.toDelete && a.sourceMonth === month,
    );
  };

  const getUnfilledPastExpectationMonths = (task: DetailTaskData) =>
    getAllPastExpectationMonths(task).filter(
      (m) => !isPastMonthFilled(task, m.month),
    );

  const formatPastExpectationMonthsList = (task: DetailTaskData) =>
    getUnfilledPastExpectationMonths(task)
      .map((m) => `${getMonthName(m.month)} (${m.expectationValue.toFixed(2)})`)
      .join(", ");

  const getNextPastMonthSourceForAdd = (task: DetailTaskData) => {
    const { fiscalMonth } = getCurrentFiscalPeriod();
    const currentAchievements = task.monthly[fiscalMonth]?.achievements || [];

    for (const pastMonth of getUnfilledPastExpectationMonths(task)) {
      const hasEntryInCurrentMonth = currentAchievements.some(
        (a) => !a.toDelete && a.sourceMonth === pastMonth.month,
      );
      if (!hasEntryInCurrentMonth) {
        return {
          sourceMonth: pastMonth.month,
          expectationValue: pastMonth.expectationValue,
        };
      }
    }
    return null;
  };

  const canAddMonthlyAchievement = (task: DetailTaskData, month: number) => {
    if (isPastPeriod(month, 1) || isFuturePeriod(month, 1)) {
      return false;
    }
    if (!isCurrentMonth(month)) return true;

    const cell = task.monthly[month];
    if (hasOwnMonthlyExpectation(cell)) return true;
    return getNextPastMonthSourceForAdd(task) !== null;
  };

  const resolveMonthlyExpectationContext = (
    task: DetailTaskData,
    month: number,
    achievement: Achievement,
  ) => {
    if (achievement.sourceMonth !== undefined) {
      const sourceCell = task.monthly[achievement.sourceMonth];
      if (sourceCell?.expectationId) {
        return {
          expectationId: sourceCell.expectationId,
          expectationValue: sourceCell.expectationValue,
        };
      }

      const { fiscalMonth } = getCurrentFiscalPeriod();
      const currentMonthCell = task.monthly[fiscalMonth];
      return {
        expectationId: currentMonthCell?.expectationId,
        expectationValue: currentMonthCell?.expectationValue || 0,
      };
    }

    const directCell = task.monthly[month];
    return {
      expectationId: directCell?.expectationId,
      expectationValue: directCell?.expectationValue || 0,
    };
  };

  const isMonthlyValueWithinExpectation = (
    task: DetailTaskData,
    month: number,
    achievement: Achievement,
    candidateValue: number,
    currentAchievementId?: string,
  ) => {
    const context = resolveMonthlyExpectationContext(task, month, achievement);
    const limit = context.expectationValue || 0;
    if (limit <= 0) return true;

    if (achievement.sourceMonth !== undefined) {
      return candidateValue <= limit + 0.001;
    }

    const currentCell = task.monthly[month];
    const totalWithoutCurrent = (currentCell?.achievements || [])
      .filter((a) => !a.toDelete && a.id !== currentAchievementId)
      .reduce((sum, a) => sum + (a.value || 0), 0);

    return totalWithoutCurrent + candidateValue <= limit + 0.001;
  };

  const getMonthlyExpectationExceededMessage = (
    task: DetailTaskData,
    month: number,
    achievement: Achievement,
  ) => {
    const context = resolveMonthlyExpectationContext(task, month, achievement);
    const limit = context.expectationValue || 0;

    if (achievement.sourceMonth !== undefined) {
      return t(
        "achievement.exceedsPassedMonthExpectation",
        "Achievement exceeds the passed month expectation ({{limit}}).",
        {
          limit: limit.toFixed(2),
          period: getMonthName(achievement.sourceMonth),
        },
      );
    }

    return t(
      "achievement.exceedsMonthlyExpectationLimit",
      "Achievement exceeds the month expectation ({{limit}}).",
      { limit: limit.toFixed(2) },
    );
  };

  const canAddWeeklyAchievement = (
    task: DetailTaskData,
    month: number,
    week: number,
  ) => {
    if (isPastPeriod(month, week) || isFuturePeriod(month, week)) {
      return false;
    }
    if (!isCurrentPeriod(month, week)) return true;

    const cell = task.weekly[month]?.[week];
    if (hasOwnWeeklyExpectation(cell)) return true;
    return getNextPastWeekSourceForAdd(task) !== null;
  };

  const showHoverInfoToast = (title: string, description: string) => {
    const now = Date.now();
    if (now - lastHoverToastAtRef.current < 1500) return;
    lastHoverToastAtRef.current = now;
    toast.info(title, { description });
  };

  if (detailTasks.length === 0 && existingAchievements.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <p className="text-gray-500">
            {t(
              "achievement.noTasks",
              "No detail tasks found. Please set expectations first."
            )}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`w-full ${isFullscreen ? 'fixed inset-0 z-50 m-0 rounded-none' : ''}`}>
      <CardHeader className="pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary-600" />
              {isMonthlyView 
                ? t("achievement.monthlyTrackingTitle", "Monthly Achievement Tracking") 
                : t("achievement.trackingTitle", "Achievement Tracking")} - {year}
              <Badge variant={isMonthlyView ? "default" : "outline"} className="ml-2">
                {isMonthlyView ? t("achievement.monthlyView", "Monthly View") : t("achievement.weeklyView", "Weekly View")}
              </Badge>
            </CardTitle>
            <p className="text-sm text-gray-600">
              {isMonthlyView
                ? t(
                    "achievement.monthlyTrackingDescription",
                    "Track achievements against monthly expectations. Click on cells to add achievements."
                  )
                : t(
                    "achievement.trackingDescription",
                    "Track achievements against weekly expectations. Click on cells to add achievements."
                  )}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-center gap-2">
              {hasChanges && (
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                  {t("common.unsavedChanges", "Unsaved Changes")}
                </Badge>
              )}
              
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={toggleFullscreen}
                      className="hidden sm:flex"
                    >
                      {isFullscreen ? (
                        <Minimize2 className="w-4 h-4" />
                      ) : (
                        <Maximize2 className="w-4 h-4" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {isFullscreen ? t("achievement.exitFullscreen", "Exit Fullscreen") : t("achievement.fullscreen", "Fullscreen")}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Button
                onClick={handleSave}
                disabled={
                  !hasChanges ||
                  createAchievement.isPending ||
                  updateAchievement.isPending ||
                  deleteAchievement.isPending
                }
                className="bg-primary hover:bg-primary-700"
              >
                <Save className="w-4 h-4 mr-2" />
                {createAchievement.isPending || updateAchievement.isPending || deleteAchievement.isPending ? (
                  <>
                    <span className="inline-block animate-spin mr-2">⏳</span>
                    {t("common.saving", "Saving")}
                  </>
                ) : (
                  t("common.save", "Save All")
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Horizontal Navigation */}
        <div className={month ? "hidden" : "flex items-center justify-between mt-4"}>
          <Button
            variant="outline"
            size="sm"
            onClick={scrollLeft}
            className="flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            Scroll Left
          </Button>
          
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="px-3 py-1">
              Showing: Q{activeQuarter} ({getMonthName(visibleMonths[0])} - {getMonthName(visibleMonths[2])})
            </Badge>
            <span className="text-sm text-gray-500">
              {taskData.length} tasks | {isMonthlyView ? visibleMonths.length : visibleMonths.length * 4} {isMonthlyView ? 'months' : 'weeks'} visible
            </span>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={scrollRight}
            className="flex items-center gap-1"
          >
            Scroll Right
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className={isFullscreen ? "h-[calc(100vh-180px)]" : ""}>
        <div
          className="relative"
          onMouseMove={handleContainerMouseMove}
          onMouseLeave={() => { setIsNearLeft(false); setIsNearRight(false); }}
        >
          {/* Scroll Indicators — shown only when hovering near the edge and scroll is possible */}
          {!month && isNearLeft && canScrollLeft && (
            <div className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10">
              <Button
                variant="secondary"
                size="icon"
                onClick={scrollLeft}
                className="rounded-full shadow-lg"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </div>
          )}

          {!month && isNearRight && canScrollRight && (
            <div className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10">
              <Button
                variant="secondary"
                size="icon"
                onClick={scrollRight}
                className="rounded-full shadow-lg"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}

          <div
            ref={tableContainerRef}
            className={month ? "pb-4" : "overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"}
            onScroll={updateScrollBounds}
          >
            <div className={month ? "" : "min-w-max"}>
              {/* When month selected: Sidebar + Grid layout */}
              {month ? (
                <div className="space-y-0">
                  {/* Task Week Rows - Each row shows task sidebar + 4 week cards aligned horizontally */}
                  {taskData.map((task, taskIndex) => {
                    const monthExpectation = [1, 2, 3, 4].reduce((sum, w) => sum + (task.weekly[month]?.[w]?.expectationValue || 0), 0);
                    const monthAchievement = [1, 2, 3, 4].reduce((sum, w) => sum + ((task.weekly[month]?.[w]?.achievements?.reduce((s, a) => s + (a.value || 0), 0) || 0)), 0);

                    return (
                      <div key={task.detailTaskId} className="mb-6">
                        {/* Header - Only show for first task */}
                        {taskIndex === 0 && (
                          <div className="flex gap-6 mb-4 pb-4 border-b">
                            <div className="w-80 flex-shrink-0"></div>
                            <div className="flex-1">
                              <div className="grid grid-cols-4 gap-3">
                                {[1, 2, 3, 4].map((week) => (
                                  <div key={week} className="text-center">
                                    <div className="text-sm font-semibold text-gray-900 dark:text-white">Week {week}</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">W{week}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Task Row: Sidebar + Week Cards aligned horizontally */}
                        <div className="flex gap-6">
                          {/* Left: Task Card */}
                          <div className="w-80 flex-shrink-0">
                            <div className="p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 h-full">
                              {/* Task Name */}
                              <div className="mb-2">
                                <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                                  {task.detailTaskName.split("(")[0].trim()}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                                  {task.detailTaskName.match(/\((.*?)\)/)?.[1] || ""}
                                </p>
                              </div>

                              {/* Stats */}
                              <div className="space-y-1.5 pt-2 border-t border-gray-200 dark:border-gray-700 text-xs">
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-400">Exp:</span>
                                  <span className="font-semibold text-gray-900 dark:text-white">{monthExpectation.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-400">Ach:</span>
                                  <span className="font-semibold text-blue-600 dark:text-blue-400">{monthAchievement.toFixed(2)}</span>
                                </div>
                              </div>

                              {/* Yearly Total Section with Full Details */}
                              {(() => {
                                const taskExp = existingExpectations.find(
                                  (exp) => exp.detailTaskId === task.detailTaskId && exp.detailTask,
                                );
                                const taskWeight = taskExp?.detailTask?.weight ?? 0;
                                const taskCurrentWeight = taskExp?.detailTask?.currentWeight ?? 0;
                                const perf = taskExp?.performanceByTimeframe;
                                const overAch = taskExp?.overAchievedValues;

                                const perfColor = (val: number) =>
                                  val >= 1
                                    ? "text-green-600"
                                    : val >= 0.75
                                      ? "text-primary"
                                      : val >= 0.5
                                        ? "text-yellow-600"
                                        : "text-red-500";

                                return (
                                  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 bg-green-50 dark:bg-green-900/20 rounded-md p-2">
                                    <div className="text-center mb-2">
                                      <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">Year Total</div>
                                      <div className="font-bold text-lg text-green-700 dark:text-green-400">
                                        {calculateYearlyAchievementTotal(taskIndex).toFixed(2)}
                                      </div>
                                    </div>
                                    
                                    <div className="space-y-1">
                                      <div className="flex justify-between text-xs">
                                        <span className="text-gray-600 dark:text-gray-400">Expectation:</span>
                                        <span className="font-medium">
                                          {calculateYearlyExpectationTotal(taskIndex).toFixed(2)}
                                        </span>
                                      </div>
                                      <div className="flex justify-between text-xs">
                                        <span className="text-gray-600 dark:text-gray-400">Achievement:</span>
                                        <span className="font-medium text-blue-600 dark:text-blue-400">
                                          {calculateYearlyAchievementTotal(taskIndex).toFixed(2)}
                                        </span>
                                      </div>
                                      <div className="flex justify-between text-xs">
                                        <span className="text-gray-600 dark:text-gray-400">Completion:</span>
                                        <span className="font-medium">
                                          {formatCompletionDisplay(
                                            calculateYearlyAchievementTotal(taskIndex),
                                            calculateYearlyExpectationTotal(taskIndex),
                                          )}
                                        </span>
                                      </div>

                                      {taskWeight > 0 && (
                                        <>
                                          <div className="border-t border-green-200 dark:border-green-700 my-1" />
                                          <div className="flex justify-between text-xs">
                                            <span className="text-gray-600 dark:text-gray-400">Weight:</span>
                                            <span className="font-medium">{taskWeight.toFixed(2)}</span>
                                          </div>
                                          <div className="flex justify-between text-xs">
                                            <span className="text-gray-600 dark:text-gray-400">Earned:</span>
                                            <span className="font-medium text-blue-600 dark:text-blue-400">
                                              {taskCurrentWeight.toFixed(2)}
                                            </span>
                                          </div>
                                        </>
                                      )}

                                      {perf && (
                                        <>
                                          <div className="border-t border-green-200 dark:border-green-700 my-1" />
                                          <div className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-0.5">Performance</div>
                                          {perf.weekly != null && (
                                            <div className="flex justify-between text-xs">
                                              <span className="text-gray-500 dark:text-gray-400">W:</span>
                                              <span className={`font-bold ${perfColor(perf.weekly)}`}>
                                                {(perf.weekly * 100).toFixed(1)}%
                                              </span>
                                            </div>
                                          )}
                                          {perf.monthly != null && (
                                            <div className="flex justify-between text-xs">
                                              <span className="text-gray-500 dark:text-gray-400">M:</span>
                                              <span className={`font-bold ${perfColor(perf.monthly)}`}>
                                                {(perf.monthly * 100).toFixed(1)}%
                                              </span>
                                            </div>
                                          )}
                                          {perf.quarterly != null && (
                                            <div className="flex justify-between text-xs">
                                              <span className="text-gray-500 dark:text-gray-400">Q:</span>
                                              <span className={`font-bold ${perfColor(perf.quarterly)}`}>
                                                {(perf.quarterly * 100).toFixed(1)}%
                                              </span>
                                            </div>
                                          )}
                                          {perf.yearly != null && (
                                            <div className="flex justify-between text-xs">
                                              <span className="text-gray-500 dark:text-gray-400">Y:</span>
                                              <span className={`font-bold ${perfColor(perf.yearly)}`}>
                                                {(perf.yearly * 100).toFixed(1)}%
                                              </span>
                                            </div>
                                          )}
                                        </>
                                      )}

                                      {overAch && (
                                        <>
                                          <div className="border-t border-green-200 dark:border-green-700 my-1" />
                                          <div className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-0.5">Over Achievement</div>
                                          {overAch.weekly != null && (
                                            <div className="flex justify-between text-xs">
                                              <span className="text-gray-500 dark:text-gray-400">W:</span>
                                              <span className="font-bold text-purple-600 dark:text-purple-400">
                                                {overAch.weekly.toFixed(2)}
                                              </span>
                                            </div>
                                          )}
                                          {overAch.monthly != null && (
                                            <div className="flex justify-between text-xs">
                                              <span className="text-gray-500 dark:text-gray-400">M:</span>
                                              <span className="font-bold text-purple-600 dark:text-purple-400">
                                                {overAch.monthly.toFixed(2)}
                                              </span>
                                            </div>
                                          )}
                                          {overAch.quarterly != null && (
                                            <div className="flex justify-between text-xs">
                                              <span className="text-gray-500 dark:text-gray-400">Q:</span>
                                              <span className="font-bold text-purple-600 dark:text-purple-400">
                                                {overAch.quarterly.toFixed(2)}
                                              </span>
                                            </div>
                                          )}
                                          {overAch.yearly != null && (
                                            <div className="flex justify-between text-xs">
                                              <span className="text-gray-500 dark:text-gray-400">Y:</span>
                                              <span className="font-bold text-purple-600 dark:text-purple-400">
                                                {overAch.yearly.toFixed(2)}
                                              </span>
                                            </div>
                                          )}
                                        </>
                                      )}
                                    </div>
                                  </div>
                                );
                              })()}

                            </div>
                          </div>

                          {/* Right: 4 Week Cards */}
                          <div className="flex-1">
                            <div className="grid grid-cols-4 gap-3">
                              {[1, 2, 3, 4].map((week) => {
                                const weekData = task.weekly[month]?.[week];
                                if (!weekData) return null;

                                const totalAchieved = weekData.achievements?.reduce((sum, a) => sum + (a.value || 0), 0) || 0;
                                const isFuture = isFuturePeriod(month, week);
                                const isPast = isPastPeriod(month, week);
                                const isCurrentWeek = isCurrentPeriod(month, week);
                                const canEdit = isCurrentWeek && !isFuture;

                                return (
                                  <div
                                    key={`${month}-${week}`}
                                    className={`rounded-lg border-2 p-3 transition-all cursor-pointer min-h-[140px] flex flex-col ${
                                      isFuture
                                        ? "border-gray-200 bg-gray-50 opacity-60 dark:bg-gray-900/30"
                                        : week === 1 && isCurrentWeek && !isPast
                                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                                        : weekData.achievements && weekData.achievements.length > 0
                                        ? "border-green-400 bg-green-50 dark:bg-green-900/20"
                                        : "border-gray-300 bg-white dark:bg-gray-800 hover:border-blue-400"
                                    }`}
                                    onClick={() => {
                                      if (!isFuture && !isPast && canEdit) {
                                        toggleCellExpansion(taskIndex, month, week);
                                      } else if (isFuture) {
                                        toast.error(t("achievement.futureWeekLocked", "Future week locked"));
                                      }
                                    }}
                                  >
                                    {/* Week Label */}
                                    <div className="mb-2">
                                      <div className="text-sm font-bold text-gray-900 dark:text-white">
                                        W{week}
                                      </div>
                                    </div>

                                    {/* Expectation */}
                                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                                      <span className="font-semibold">Expectation</span>
                                      <div className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">
                                        {weekData.expectationValue > 0 ? weekData.expectationValue.toFixed(1) : "Empty expectation"}
                                      </div>
                                    </div>

                                    {/* Achievement Value */}
                                    <div className="flex-1 flex flex-col justify-end pt-2 border-t border-gray-200 dark:border-gray-700">
                                      <div className="text-base font-bold text-blue-600 dark:text-blue-400">
                                        {totalAchieved.toFixed(1)}
                                      </div>
                                    </div>

                                    {/* Add Button */}
                                    {canEdit && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="mt-2 w-full h-7 text-xs"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          addAchievement(taskIndex, month, week);
                                        }}
                                      >
                                        <Plus className="w-3 h-3 mr-1" />
                                        Add
                                      </Button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            {/* Expanded Achievement Details */}
                            {[1, 2, 3, 4].map((week) => {
                              const weekData = task.weekly[month]?.[week];
                              if (!weekData?.isExpanded || !weekData?.achievements?.length) return null;

                              return (
                                <div
                                  key={`expanded-${month}-${week}`}
                                  className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-2 border-blue-300 dark:border-blue-700"
                                >
                                  <h4 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                    {getMonthName(month)} - Week {week} Achievements
                                  </h4>

                                  <div className="space-y-2">
                                    {weekData.achievements.map((achievement, achIndex) => (
                                      <div
                                        key={achIndex}
                                        className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                                      >
                                        <div className="grid grid-cols-12 gap-2 items-start">
                                          {/* Value */}
                                          <div className="col-span-2">
                                            <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">
                                              Value
                                            </label>
                                            <Input
                                              type="number"
                                              inputMode="decimal"
                                              min={0}
                                              step="any"
                                              value={getAchievementValueDisplay(achievement)}
                                              onChange={(e) =>
                                                updateAchievementValue(
                                                  taskIndex,
                                                  month,
                                                  week,
                                                  achIndex,
                                                  "value",
                                                  e.target.value
                                                )
                                              }
                                              placeholder="0"
                                              className="h-9 text-sm"
                                            />
                                          </div>

                                          {/* Remark */}
                                          <div className="col-span-8">
                                            <label className="text-xs font-medium text-gray-600 dark:text-gray-400 block mb-1">
                                              Remark
                                            </label>
                                            <Textarea
                                              value={achievement.remark}
                                              onChange={(e) =>
                                                updateAchievementValue(
                                                  taskIndex,
                                                  month,
                                                  week,
                                                  achIndex,
                                                  "remark",
                                                  e.target.value
                                                )
                                              }
                                              placeholder="Add description..."
                                              className="min-h-[36px] text-sm"
                                            />
                                          </div>

                                          {/* Actions */}
                                          <div className="col-span-2 flex gap-1 pt-6">
                                            <Button
                                              size="sm"
                                              onClick={handleSave}
                                              disabled={createAchievement.isPending || updateAchievement.isPending}
                                              className="flex-1 h-9 bg-blue-600 hover:bg-blue-700 text-white"
                                            >
                                              <Check className="w-4 h-4" />
                                            </Button>
                                            <Button
                                              size="sm"
                                              variant="outline"
                                              onClick={() => markAchievementForDeletion(taskIndex, month, week, achIndex)}
                                              className="flex-1 h-9 text-red-600 hover:bg-red-50"
                                            >
                                              <X className="w-4 h-4" />
                                            </Button>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Original quarterly view */
                <>
              {/* Quarter Header */}
              <div className={`grid gap-2 mb-3 ${
                month
                  ? 'grid-cols-[400px_repeat(4,_minmax(200px,_1fr))_180px]'
                  : isMonthlyView
                    ? 'grid-cols-[400px_repeat(3,_minmax(150px,_1fr))_150px]'
                    : 'grid-cols-[400px_repeat(3,_minmax(300px,_1fr))_150px]'
              }`}>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="font-semibold text-center">
                    {t("detailTask.detailTask", "Detail Task")}
                  </div>
                </div>
                {visibleMonths.map(month => (
                  <div
                    key={month}
                    className={`text-center font-semibold p-3 ${
                      isMonthlyView ? 'col-span-1' : ''
                    } bg-blue-50 rounded-lg border`}
                  >
                    <div className="text-sm">{getMonthName(month)}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {getAmharicMonthName(month)}
                    </div>
                  </div>
                ))}
                <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                  <div className="font-semibold text-center text-sm">
                    {t("common.yearlyTotal", "Yearly Total")}
                  </div>
                </div>
              </div>

              {/* Week Headers (only for weekly view) */}
              {!isMonthlyView && (
                <div className={`grid gap-2 mb-4 ${
                  month
                    ? 'grid-cols-[400px_repeat(4,_minmax(200px,_1fr))_180px]'
                    : 'grid-cols-[400px_repeat(3,_minmax(300px,_1fr))_150px]'
                }`}>
                  <div></div>
                  {visibleMonths.map(month => (
                    <div key={month} className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map(week => (
                        <div
                          key={week}
                          className="text-xs text-center p-2 bg-gray-50 rounded border font-medium"
                        >
                          <div>Week {week}</div>
                          <div className="text-gray-500 text-xs mt-1">W{week}</div>
                        </div>
                      ))}
                    </div>
                  ))}
                  <div></div>
                </div>
              )}

              {/* Data Rows */}
              {taskData.map((task, taskIndex) => (
                <div key={task.detailTaskId} className="mb-6">
                  {/* Task Name and Cells */}
                  <div className={`grid gap-2 mb-3 ${
                    month
                      ? 'grid-cols-[400px_repeat(4,_minmax(200px,_1fr))_180px]'
                      : isMonthlyView
                        ? 'grid-cols-[400px_repeat(3,_minmax(150px,_1fr))_150px]'
                        : 'grid-cols-[400px_repeat(3,_minmax(300px,_1fr))_150px]'
                  }`}>
                    {/* Task Name */}
                    <div className="p-3 bg-gray-50 rounded-lg border">
                      <div className="font-medium text-sm mb-1 truncate">
                        {task.detailTaskName.split('(')[0].trim()}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {task.detailTaskName.match(/\((.*?)\)/)?.[1] || ''}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className="text-xs">
                          Exp: {calculateYearlyExpectationTotal(taskIndex).toFixed(2)}
                        </Badge>
                        <Badge variant="outline" className="text-xs bg-blue-50">
                          Ach: {calculateYearlyAchievementTotal(taskIndex).toFixed(2)}
                        </Badge>
                      </div>
                    </div>

                    {/* Cells for Visible Months */}
                    {visibleMonths.map(month => {
                      if (isMonthlyView) {
                        // MONTHLY VIEW - Show one cell per month
                        const monthData = task.monthly[month];
                        const achievementTotal = calculateMonthlyAchievementTotal(taskIndex, month);
                        const hasExpectation = monthData.expectationValue > 0;
                        const isFuture = isFuturePeriod(month, 1);
                        const isPast = isPastPeriod(month, 1);
                        const isCurrent = isCurrentMonth(month);
                        const carriedAchievementMonthsLabel =
                          formatCarriedAchievementMonthsList(monthData.achievements);
                        const pastExpectationMonths = getUnfilledPastExpectationMonths(task);
                        const pastExpectationMonthsLabel =
                          formatPastExpectationMonthsList(task);
                        const hasAchievements =
                          !isPast &&
                          monthData.achievements.filter((a) => !a.toDelete).length > 0;
                        const achievementPercentage = hasExpectation
                          ? (achievementTotal / monthData.expectationValue) * 100
                          : 0;
                        const canOpenMonthCell = isCurrent && !isFuture;
                        const canEditMonth = canAddMonthlyAchievement(task, month);

                        return (
                          <TooltipProvider key={month}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div
                                  className={`relative rounded-lg p-2 transition-all border-2 min-h-[80px] flex flex-col justify-between ${
                                    isFuture || (isPast && hasExpectation)
                                      ? "border-gray-200 bg-gray-100 cursor-not-allowed opacity-60"
                                      : monthData.isExpanded
                                      ? "border-blue-500 bg-blue-50 cursor-pointer"
                                      : hasAchievements
                                      ? "border-green-400 bg-green-50 hover:border-primary-500 cursor-pointer"
                                      : canOpenMonthCell
                                      ? "border-gray-300 bg-white hover:border-blue-400 cursor-pointer"
                                      : "border-gray-200 bg-gray-50 cursor-default"
                                  }`}
                                  onClick={() => {
                                    if (isFuture) {
                                      toast.error(
                                        t(
                                          "achievement.futureMonthLocked",
                                          "Future month locked",
                                        ),
                                        {
                                          description: t(
                                            "achievement.futureMonthLocked",
                                            "This month is in a future period. Achievements cannot be added yet.",
                                          ),
                                        },
                                      );
                                      return;
                                    }
                                    if (isPast && hasExpectation) {
                                      toast.info(
                                        t("achievement.pastMonthLocked", "Passed month locked"),
                                        {
                                          description: t(
                                            "achievement.pastMonthCardClickMessage",
                                            "You cannot add achievement in a passed month. Please use the current month.",
                                          ),
                                        },
                                      );
                                      return;
                                    }
                                    if (canOpenMonthCell && canEditMonth) {
                                      toggleCellExpansion(taskIndex, month, 1);
                                    }
                                  }}
                                >
                                  {/* Month Label */}
                                  <div className="text-xs text-gray-500 font-medium">
                                    {getMonthName(month)}
                                    {isFuture && (
                                      <span className="ml-1 text-xs text-red-500">🔒</span>
                                    )}
                                  </div>

                                  {/* Expectation Value */}
                                  <div className="text-center">
                                    <div className="text-xs text-gray-600 mb-1">{t("achievement.monthlyExpectation", "Monthly Expectation")}</div>
                                    <div className="text-sm font-bold text-gray-800">
                                      {monthData.expectationValue > 0
                                        ? monthData.expectationValue.toFixed(2)
                                        : t("achievement.emptyExpectation", "Empty expectation")}
                                    </div>
                                  </div>

                                  {/* Achievement Total */}
                                  {hasAchievements && (
                                    <div className="text-center mt-1">
                                      <div className="text-xs text-gray-600">{t("achievement.achieved", "Achieved")}</div>
                                      <div className="text-sm font-bold text-primary-600">
                                        {achievementTotal.toFixed(2)}
                                      </div>
                                    </div>
                                  )}

                                  {/* Progress Indicator */}
                                  {hasExpectation && (
                                    <div className="mt-2">
                                      <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                        <div
                                          className={`h-full ${
                                            achievementPercentage >= 100
                                              ? "bg-green-500"
                                              : achievementPercentage >= 70
                                              ? "bg-yellow-500"
                                              : "bg-red-500"
                                          }`}
                                          style={{
                                            width: `${Math.min(achievementPercentage, 100)}%`,
                                          }}
                                        />
                                      </div>
                                      <div className="text-xs text-gray-500 text-center mt-0.5">
                                        {formatCompletionDisplayShort(
                                          achievementTotal,
                                          monthData.expectationValue,
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  {/* Status Indicators */}
                                  <div className="absolute top-1 right-1">
                                    {hasAchievements && (
                                      <div className="bg-green-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                        {monthData.achievements.filter((a) => !a.toDelete).length}
                                      </div>
                                    )}
                                  </div>

                                  {/* Expand Indicator */}
                                  {(hasExpectation || isCurrent) && (
                                    <div className="absolute bottom-1 right-1">
                                      {monthData.isExpanded ? (
                                        <ChevronDown className="w-4 h-4 text-blue-600" />
                                      ) : (
                                        <ChevronRight className="w-4 h-4 text-gray-400" />
                                      )}
                                    </div>
                                  )}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <div className="text-sm">
                                  <div>
                                    <strong>{getMonthName(month)}</strong>
                                  </div>
                                  {isFuture ? (
                                    <div className="text-red-500 font-medium">
                                      🔒 Future month - Cannot add achievements yet
                                    </div>
                                  ) : isPast && hasExpectation ? (
                                    <>
                                      <div>{t("achievement.monthlyExpectation", "Monthly Expectation")}: {monthData.expectationValue}</div>
                                      <div>{t("achievement.achieved", "Achieved")}: {achievementTotal.toFixed(2)}</div>
                                      <div className="mt-1 text-amber-600 font-medium">
                                        {t(
                                          "achievement.pastMonthCardClickMessage",
                                          "You cannot add achievement in a passed month. Please use the current month.",
                                        )}
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <div>{t("achievement.monthlyExpectation", "Monthly Expectation")}: {monthData.expectationValue}</div>
                                      <div>{t("achievement.achieved", "Achieved")}: {achievementTotal.toFixed(2)}</div>
                                      <div>
                                        {t("achievement.progress", "Progress")}:{" "}
                                        {formatCompletionDisplay(
                                          achievementTotal,
                                          monthData.expectationValue,
                                        )}
                                      </div>
                                      {isCurrent && pastExpectationMonths.length > 0 && (
                                        <div className="mt-1 text-amber-700">
                                          {t(
                                            "achievement.unfilledPastMonths",
                                            "Unfilled passed months: {{months}}",
                                            { months: pastExpectationMonthsLabel },
                                          )}
                                        </div>
                                      )}
                                      {carriedAchievementMonthsLabel && (
                                        <div className="mt-1 text-blue-700">
                                          {t(
                                            "achievement.carriedFromMonths",
                                            "Recorded for: {{months}}",
                                            { months: carriedAchievementMonthsLabel },
                                          )}
                                        </div>
                                      )}
                                      {hasAchievements && (
                                        <div>
                                          {t("achievement.achievements", "Achievements")}: {monthData.achievements.filter((a) => !a.toDelete).length}
                                        </div>
                                      )}
                                      {canEditMonth && !monthData.isExpanded && (
                                        <div className="mt-1 text-blue-500">
                                          {t("achievement.clickCellsHint", "Click on cells to add achievements")}
                                        </div>
                                      )}
                                    </>
                                  )}
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        );
                      } else {
                        // WEEKLY VIEW - Show 4 weeks per month
                        return (
                          <div key={month} className="grid grid-cols-4 gap-1">
                            {[1, 2, 3, 4].map(week => {
                              const weekData = task.weekly[month][week];
                              const achievementTotal = calculateWeeklyAchievementTotal(taskIndex, month, week);
                              const hasExpectation = weekData.expectationValue > 0;
                              const isCurrent = isCurrentPeriod(month, week);
                              const carriedAchievementWeeksLabel =
                                formatCarriedAchievementWeeksList(weekData.achievements);
                              const canOpenWeekCell =
                                isCurrent && !isFuturePeriod(month, week);
                              const pastExpectationWeeks = getUnfilledPastExpectationWeeks(task);
                              const pastExpectationWeeksLabel =
                                formatPastExpectationWeeksList(task);
                              const isPast = isPastPeriod(month, week);
                              const hasAchievements =
                                !isPast &&
                                weekData.achievements.filter((a) => !a.toDelete).length > 0;
                              const achievementPercentage = hasExpectation
                                ? (achievementTotal / weekData.expectationValue) * 100
                                : 0;
                              const isFuture = isFuturePeriod(month, week);

                              return (
                                <TooltipProvider key={week}>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <div
                                        className={`relative rounded-lg p-2 transition-all border-2 min-h-[80px] flex flex-col justify-between ${
                                          isFuture
                                            ? "border-gray-200 bg-gray-100 cursor-not-allowed opacity-60"
                                            : weekData.isExpanded
                                            ? "border-blue-500 bg-blue-50 cursor-pointer"
                                            : hasAchievements
                                            ? "border-green-400 bg-green-50 hover:border-primary-500 cursor-pointer"
                                            : canOpenWeekCell
                                            ? "border-gray-300 bg-white hover:border-blue-400 cursor-pointer"
                                            : "border-gray-200 bg-gray-50 cursor-default"
                                        }`}
                                        onClick={() => {
                                          if (isFuture) {
                                            toast.error(
                                              t(
                                                "achievement.futureWeekLocked",
                                                "Future period locked",
                                              ),
                                              {
                                                description: t(
                                                  "achievement.futureWeekLocked",
                                                  "This week is in a future period. Achievements cannot be added yet.",
                                                ),
                                              },
                                            );
                                            return;
                                          }
                                          if (isPast && hasExpectation) {
                                            toast.info(t("achievement.pastWeekLocked", "Passed week locked"), {
                                              description: t(
                                                "achievement.pastWeekCardClickMessage",
                                                "You cannot add achievement in passed week. Please use the current week.",
                                              ),
                                            });
                                            return;
                                          }
                                          if (canOpenWeekCell) {
                                            toggleCellExpansion(taskIndex, month, week);
                                          }
                                        }}
                                      >
                                        {/* Week Label */}
                                        <div className="text-xs text-gray-500 font-medium">
                                          W{week}
                                          {isFuture && (
                                            <span className="ml-1 text-xs text-red-500">🔒</span>
                                          )}
                                        </div>

                                        {/* Expectation Value */}
                                        <div className="text-center">
                                          <div className="text-xs text-gray-600 mb-1">{t("achievement.expectation", "Expectation")}</div>
                                          <div className="text-sm font-bold text-gray-800">
                                            {weekData.expectationValue > 0
                                              ? weekData.expectationValue.toFixed(2)
                                              : t("achievement.emptyExpectation", "Empty expectation")}
                                          </div>
                                        </div>

                                        {/* Achievement Total */}
                                        {hasAchievements && (
                                          <div className="text-center mt-1">
                                            <div className="text-xs text-gray-600">{t("achievement.achieved", "Achieved")}</div>
                                            <div className="text-sm font-bold text-primary-600">
                                              {achievementTotal.toFixed(2)}
                                            </div>
                                          </div>
                                        )}

                                        {/* Progress Indicator */}
                                        {hasExpectation && (
                                          <div className="mt-2">
                                            <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                              <div
                                                className={`h-full ${
                                                  achievementPercentage >= 100
                                                    ? "bg-green-500"
                                                    : achievementPercentage >= 70
                                                    ? "bg-yellow-500"
                                                    : "bg-red-500"
                                                }`}
                                                style={{
                                                  width: `${Math.min(achievementPercentage, 100)}%`,
                                                }}
                                              />
                                            </div>
                                            <div className="text-xs text-gray-500 text-center mt-0.5">
                                              {formatCompletionDisplayShort(
                                                achievementTotal,
                                                weekData.expectationValue,
                                              )}
                                            </div>
                                          </div>
                                        )}

                                        {/* Status Indicators */}
                                        <div className="absolute top-1 right-1">
                                          {hasAchievements && (
                                            <div className="bg-green-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                              {weekData.achievements.filter((a) => !a.toDelete).length}
                                            </div>
                                          )}
                                        </div>

                                        {/* Expand Indicator */}
                                        {(hasExpectation || isCurrent) && (
                                          <div className="absolute bottom-1 right-1">
                                            {weekData.isExpanded ? (
                                              <ChevronDown className="w-4 h-4 text-blue-600" />
                                            ) : (
                                              <ChevronRight className="w-4 h-4 text-gray-400" />
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    </TooltipTrigger>
                                    <TooltipContent className="bg-slate-900 text-white border-slate-700">
                                      <div className="text-sm">
                                        <div>
                                          <strong>Week {week}</strong>
                                        </div>
                                        {isFuture ? (
                                          <div className="text-red-500 font-medium">
                                            🔒 Future week - Cannot add achievements yet
                                          </div>
                                        ) : isPast && hasExpectation ? (
                                          <>
                                            <div>Expectation: {weekData.expectationValue}</div>
                                            <div>Achieved: {achievementTotal.toFixed(2)}</div>
                                            <div className="mt-1 text-amber-600 font-medium">
                                              {t(
                                                "achievement.pastWeekHint",
                                                "Week passed — Add Achievement is disabled for this week. Use current week.",
                                              )}
                                            </div>
                                          </>
                                        ) : (
                                          <>
                                            <div>Expectation: {weekData.expectationValue}</div>
                                            <div>Achieved: {achievementTotal.toFixed(2)}</div>
                                            <div>
                                              Progress:{" "}
                                              {formatCompletionDisplay(
                                                achievementTotal,
                                                weekData.expectationValue,
                                              )}
                                            </div>
                                            {hasAchievements && (
                                              <div>
                                                Achievements: {weekData.achievements.filter((a) => !a.toDelete).length}
                                              </div>
                                            )}
                                            {canOpenWeekCell && !weekData.isExpanded && (
                                              <div className="mt-1 text-white">
                                                Click to add achievements
                                              </div>
                                            )}
                                            {isCurrent && pastExpectationWeeks.length > 0 && (
                                              <div className="mt-1 text-white font-medium">
                                                {t(
                                                  "achievement.pastWeeksWithExpectation",
                                                  "Passed weeks with expectation:",
                                                )}
                                                <span className="block mt-0.5">
                                                  {pastExpectationWeeksLabel}
                                                </span>
                                                <span className="block mt-0.5">
                                                  {t("common.total", "Total")}:{" "}
                                                  {getPastWeeklyExpectationTotal(task).toFixed(2)}
                                                </span>
                                              </div>
                                            )}
                                            {isCurrent && carriedAchievementWeeksLabel && (
                                              <div className="mt-1 text-white font-medium">
                                                {t(
                                                  "achievement.carriedFromWeeks",
                                                  "Carried from passed weeks:",
                                                )}
                                                <span className="block mt-0.5">
                                                  {carriedAchievementWeeksLabel}
                                                </span>
                                              </div>
                                            )}
                                          </>
                                        )}
                                      </div>
                                    </TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>
                              );
                            })}
                          </div>
                        );
                      }
                    })}

                    {/* Yearly Total Summary */}
                    {(() => {
                      const taskExp = existingExpectations.find(
                        (exp) => exp.detailTaskId === task.detailTaskId && exp.detailTask,
                      );
                      const taskWeight = taskExp?.detailTask?.weight ?? 0;
                      const taskCurrentWeight = taskExp?.detailTask?.currentWeight ?? 0;
                      const perf = taskExp?.performanceByTimeframe;
                      const overAch = taskExp?.overAchievedValues;

                      const perfColor = (val: number) =>
                        val >= 1
                          ? "text-green-600"
                          : val >= 0.75
                            ? "text-primary"
                            : val >= 0.5
                              ? "text-yellow-600"
                              : "text-red-500";

                      return (
                        <div className={`p-3 rounded-lg border ${
                          month
                            ? 'bg-gradient-to-br from-teal-50 to-cyan-50 border-teal-200'
                            : 'bg-green-50 border-green-200'
                        }`}>
                          <div className="text-center mb-2">
                            <div className="text-xs text-gray-600 mb-1">{month ? "Month Total" : "Year Total"}</div>
                            <div className={`font-bold ${month ? "text-xl text-teal-700" : "text-lg text-primary-700"}`}>
                              {calculateYearlyAchievementTotal(taskIndex).toFixed(2)}
                            </div>
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-600">{month ? "Exp:" : "Expectation:"}</span>
                              <span className="font-medium">
                                {calculateYearlyExpectationTotal(taskIndex).toFixed(2)}
                              </span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-600">{month ? "Ach:" : "Achievement:"}</span>
                              <span className="font-medium text-blue-600">
                                {calculateYearlyAchievementTotal(taskIndex).toFixed(2)}
                              </span>
                            </div>
                            {!month && (
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-600">Completion:</span>
                                <span className="font-medium">
                                  {formatCompletionDisplay(
                                    calculateYearlyAchievementTotal(taskIndex),
                                    calculateYearlyExpectationTotal(taskIndex),
                                  )}
                                </span>
                              </div>
                            )}
                            {taskWeight > 0 && (
                              <>
                                <div className="border-t border-green-200 my-1" />
                                <div className="flex justify-between text-xs">
                                  <span className="text-gray-600">Weight:</span>
                                  <span className="font-medium">{taskWeight.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                  <span className="text-gray-600">Earned:</span>
                                  <span className="font-medium text-blue-600">
                                    {taskCurrentWeight.toFixed(2)}
                                  </span>
                                </div>
                              </>
                            )}
                            {perf && (
                              <>
                                <div className="border-t border-green-200 my-1" />
                                <div className="text-xs font-medium text-gray-700 mb-0.5">Performance</div>
                                {perf.weekly != null && (
                                  <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">W:</span>
                                    <span className={`font-bold ${perfColor(perf.weekly)}`}>
                                      {(perf.weekly * 100).toFixed(1)}%
                                    </span>
                                  </div>
                                )}
                                {perf.monthly != null && (
                                  <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">M:</span>
                                    <span className={`font-bold ${perfColor(perf.monthly)}`}>
                                      {(perf.monthly * 100).toFixed(1)}%
                                    </span>
                                  </div>
                                )}
                                {perf.quarterly != null && (
                                  <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">Q:</span>
                                    <span className={`font-bold ${perfColor(perf.quarterly)}`}>
                                      {(perf.quarterly * 100).toFixed(1)}%
                                    </span>
                                  </div>
                                )}
                                {perf.yearly != null && (
                                  <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">Y:</span>
                                    <span className={`font-bold ${perfColor(perf.yearly)}`}>
                                      {(perf.yearly * 100).toFixed(1)}%
                                    </span>
                                  </div>
                                )}
                              </>
                            )}
                            {overAch && (
                              <>
                                <div className="border-t border-green-200 my-1" />
                                <div className="text-xs font-medium text-gray-700 mb-0.5">Over Achievement</div>
                                {overAch.weekly != null && (
                                  <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">W:</span>
                                    <span className="font-bold text-purple-600">
                                      {overAch.weekly.toFixed(2)}
                                    </span>
                                  </div>
                                )}
                                {overAch.monthly != null && (
                                  <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">M:</span>
                                    <span className="font-bold text-purple-600">
                                      {overAch.monthly.toFixed(2)}
                                    </span>
                                  </div>
                                )}
                                {overAch.quarterly != null && (
                                  <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">Q:</span>
                                    <span className="font-bold text-purple-600">
                                      {overAch.quarterly.toFixed(2)}
                                    </span>
                                  </div>
                                )}
                                {overAch.yearly != null && (
                                  <div className="flex justify-between text-xs">
                                    <span className="text-gray-500">Y:</span>
                                    <span className="font-bold text-purple-600">
                                      {overAch.yearly.toFixed(2)}
                                    </span>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Expanded Achievement Forms */}
                  {visibleMonths.map(month => {
                    if (isMonthlyView) {
                      // Monthly expanded forms
                      const monthData = task.monthly[month];
                      if (!monthData.isExpanded) return null;
                      const isFutureMonth = isFuturePeriod(month, 1);
                      const isPastMonth = isPastPeriod(month, 1);
                      const isCurrent = isCurrentMonth(month);
                      const pastExpectationMonths = getUnfilledPastExpectationMonths(task);
                      const pastExpectationMonthsLabel =
                        formatPastExpectationMonthsList(task);
                      const canEditMonthAchievements = canAddMonthlyAchievement(task, month);

                      if (isFutureMonth || isPastMonth) {
                        return (
                          <div
                            key={`${month}-month-locked`}
                            className="ml-0 mt-3 mb-4 p-4 bg-gray-50 rounded-xl border-2 border-gray-200"
                          >
                            <p className="text-sm text-gray-600">
                              {isFutureMonth
                                ? t(
                                    "achievement.futureMonthLocked",
                                    "This month is in a future period. Achievements cannot be added yet.",
                                  )
                                : t(
                                    "achievement.pastMonthLocked",
                                    "This month has passed. Achievements cannot be added for passed months.",
                                  )}{" "}
                              ({getMonthName(month)})
                            </p>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={`${month}-month-ach`}
                          className="ml-0 mt-3 mb-4 p-4 bg-blue-50 rounded-xl border-2 border-blue-200"
                        >
                          {isCurrent && pastExpectationMonths.length > 0 && (
                            <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                              {t(
                                "achievement.recordPassedMonthsInCurrentMonth",
                                "Record achievements for passed months here in the current month: {{months}}",
                                { months: pastExpectationMonthsLabel },
                              )}
                            </div>
                          )}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                            <div>
                              <h4 className="text-sm font-semibold text-blue-900">
                                {getMonthName(month)} Achievements
                              </h4>
                              <div className="flex items-center gap-4 mt-1">
                                <span className="text-xs text-gray-600">
                                  {t("achievement.monthlyExpectation", "Monthly Expectation")}: <strong>{monthData.expectationValue}</strong>
                                </span>
                                <span className="text-xs text-gray-600">
                                  {t("achievement.totalAchievements", "Total Achievements")}:{" "}
                                  <strong className="text-primary-600">
                                    {calculateMonthlyAchievementTotal(taskIndex, month).toFixed(2)}
                                  </strong>
                                </span>
                                <span className="text-xs text-gray-600">
                                  {t("achievement.progress", "Progress")}:{" "}
                                  <strong>
                                    {formatCompletionDisplay(
                                      calculateMonthlyAchievementTotal(taskIndex, month),
                                      monthData.expectationValue,
                                    )}
                                  </strong>
                                </span>
                              </div>
                            </div>
                            {canEditMonthAchievements && (
                              <Button
                                size="sm"
                                onClick={() => addAchievement(taskIndex, month, 1)}
                                className="bg-primary hover:bg-primary-700"
                              >
                                <Plus className="w-3 h-3 mr-2" />
                                {t("achievement.addMonthlyAchievement", "Add Monthly Achievement")}
                              </Button>
                            )}
                          </div>

                          {monthData.overachievementRemark && (
                            <div className="mb-3 rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-xs">
                              <div className="flex items-center gap-1.5 text-primary font-semibold mb-1">
                                <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                                {t("achievement.overAchievementRemark", "Over-Achievement Justification")}
                              </div>
                              <p className="text-gray-700">{monthData.overachievementRemark}</p>
                            </div>
                          )}
                          {(() => {
                            const monthlyTotal = calculateMonthlyAchievementTotal(taskIndex, month);
                            const isMonthlyOverAchieved = monthData.expectationValue > 0 && monthlyTotal > monthData.expectationValue;
                            return isMonthlyOverAchieved ? (
                              <div className="mb-3 flex items-center gap-2 rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-xs text-primary font-medium">
                                <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                                {t("achievement.overAchievementBanner", "Over Achievement")} — {t("achievement.totalAchieved", "Total Achieved")}: <strong>{monthlyTotal.toFixed(2)}</strong> / {t("achievement.expectation", "Expectation")}: <strong>{monthData.expectationValue}</strong> (+{(monthlyTotal - monthData.expectationValue).toFixed(2)})
                              </div>
                            ) : null;
                          })()}
                          {monthData.achievements.filter((a) => !a.toDelete).length === 0 ? (
                            <div className="text-center py-6 text-gray-500 text-sm bg-white rounded-lg border">
                              {t("achievement.noMonthlyAchievementsYet", "No achievements yet. Click \"Add Monthly Achievement\" to get started.")}
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {monthData.achievements.map((achievement, achIndex) => {
                                if (achievement.toDelete) return null;
                                const monthlyTotal = calculateMonthlyAchievementTotal(taskIndex, month);
                                const isOverAchievedCell = monthData.expectationValue > 0 && monthlyTotal > monthData.expectationValue;

                                const handleSaveAchievement = async () => {
                                    try {
                                      const liveAchievement =
                                        taskData[taskIndex].monthly[month].achievements[
                                          achIndex
                                        ];
                                      if (!liveAchievement) return;

                                      const valueToSave =
                                        resolveAchievementValue(liveAchievement);

                                      if (!liveAchievement.isNew && !liveAchievement.isModified) {
                                        toast.info(t("common.info", "No changes"), {
                                          description: t(
                                            "achievement.noChangesToSave",
                                            "No changes to save.",
                                          ),
                                        });
                                        return;
                                      }

                                      if (valueToSave <= 0) {
                                        toast.error(t("common.error", "Error"), {
                                          description: t(
                                            "achievement.valueRequired",
                                            "Please enter an achievement value greater than 0.",
                                          ),
                                        });
                                        return;
                                      }

                                      const isOverMonthly = !isMonthlyValueWithinExpectation(
                                        taskData[taskIndex],
                                        month,
                                        liveAchievement,
                                        valueToSave,
                                        liveAchievement.id,
                                      );
                                      if (isOverMonthly && !liveAchievement.remark?.trim()) {
                                        const monthlyCtx = resolveMonthlyExpectationContext(
                                          taskData[taskIndex],
                                          month,
                                          liveAchievement,
                                        );
                                        const monthlyExistingSum = liveAchievement.sourceMonth !== undefined
                                          ? 0
                                          : (taskData[taskIndex].monthly[month]?.achievements || [])
                                              .filter((a) => !a.toDelete && a.id !== liveAchievement.id)
                                              .reduce((sum, a) => sum + (Number(a.value) || 0), 0);
                                        setOverAchievementRemark('');
                                        setOverAchievementModal({
                                          expectationValue: monthlyCtx.expectationValue,
                                          totalAchievedValue: monthlyExistingSum + valueToSave,
                                          onConfirm: async (remark: string) => {
                                            try {
                                              const expectationId = getMonthlyExpectationId(
                                                taskData[taskIndex],
                                                month,
                                                liveAchievement,
                                              );
                                              if (!expectationId) {
                                                toast.error(t("common.error", "Error"), {
                                                  description: t(
                                                    "achievement.missingExpectationId",
                                                    "Cannot save achievement without an expectation. Please set expectations first.",
                                                  ),
                                                });
                                                return;
                                              }
                                              let created: any = null;
                                              if (liveAchievement.isNew) {
                                                created = await createAchievement.mutateAsync({
                                                  value: valueToSave,
                                                  remark: liveAchievement.remark?.trim() || '',
                                                  overachievementRemark: remark,
                                                  expectationId,
                                                });
                                                toast.success(t("achievement.success", "Success"), {
                                                  description: t(
                                                    "achievement.monthlyCreated",
                                                    "Monthly achievement ({{value}}) created successfully",
                                                    { value: valueToSave },
                                                  ),
                                                });
                                              } else if (liveAchievement.id) {
                                                await updateAchievement.mutateAsync({
                                                  id: liveAchievement.id,
                                                  data: { value: valueToSave, remark: liveAchievement.remark?.trim() || '', overachievementRemark: remark, expectationId },
                                                });
                                                toast.success(t("achievement.success", "Success"), {
                                                  description: t(
                                                    "achievement.monthlyUpdated",
                                                    "Monthly achievement ({{value}}) updated successfully",
                                                    { value: valueToSave },
                                                  ),
                                                });
                                              }
                                              const savedId = extractAchievementId(created) || liveAchievement.id;
                                              setTaskData((prev) => {
                                                const updated = [...prev];
                                                if (expectationId) {
                                                  updated[taskIndex].monthly[month].expectationId = expectationId;
                                                }
                                                updated[taskIndex].monthly[month].overachievementRemark = remark;
                                                updated[taskIndex].monthly[month].achievements[achIndex] = {
                                                  ...liveAchievement,
                                                  value: valueToSave,
                                                  remark: liveAchievement.remark?.trim() || '',
                                                  id: savedId,
                                                  expectationId,
                                                  isNew: false,
                                                  isModified: false,
                                                  valueInput: undefined,
                                                };
                                                return updated;
                                              });
                                              setHasChanges(false);
                                            } catch {
                                              // hook's onError handles error display
                                            }
                                          },
                                        });
                                        return;
                                      }

                                      const expectationId = getMonthlyExpectationId(
                                        taskData[taskIndex],
                                        month,
                                        liveAchievement,
                                      );

                                      let created: any = null;
                                      if (liveAchievement.isNew) {
                                        if (!expectationId) {
                                          toast.error(t("common.error", "Error"), {
                                            description: t(
                                              "achievement.missingExpectationId",
                                              "Cannot save achievement without an expectation. Please set expectations first.",
                                            ),
                                          });
                                          return;
                                        }
                                        created = await createAchievement.mutateAsync({
                                          value: valueToSave,
                                          remark: liveAchievement.remark,
                                          expectationId,
                                        });
                                        toast.success(t("achievement.success", "Success"), {
                                          description: t(
                                            "achievement.monthlyCreated",
                                            "Monthly achievement ({{value}}) created successfully",
                                            { value: valueToSave },
                                          ),
                                        });
                                      } else if (liveAchievement.id) {
                                        if (!expectationId) {
                                          toast.error(t("common.error", "Error"), {
                                            description: t(
                                              "achievement.missingExpectationId",
                                              "Cannot update achievement without an expectation. Please set expectations first.",
                                            ),
                                          });
                                          return;
                                        }
                                        await updateAchievement.mutateAsync({
                                          id: liveAchievement.id,
                                          data: {
                                            value: valueToSave,
                                            remark: liveAchievement.remark,
                                            expectationId,
                                          },
                                        });
                                        toast.success(t("achievement.success", "Success"), {
                                          description: t(
                                            "achievement.monthlyUpdated",
                                            "Monthly achievement ({{value}}) updated successfully",
                                            { value: valueToSave },
                                          ),
                                        });
                                      }

                                      const newData = [...taskData];
                                      const savedId =
                                        extractAchievementId(created) || liveAchievement.id;
                                      if (expectationId) {
                                        newData[taskIndex].monthly[month].expectationId =
                                          expectationId;
                                      }
                                      newData[taskIndex].monthly[month].achievements[achIndex] = {
                                        ...liveAchievement,
                                        value: valueToSave,
                                        id: savedId,
                                        expectationId,
                                        isNew: false,
                                        isModified: false,
                                        valueInput: undefined,
                                      };
                                      setTaskData(newData);
                                      setHasChanges(false);
                                    } catch {
                                      // hook's onError handles error display
                                    }
                                  };

                                  return (
                                    <div
                                      key={achievement.id || `new-monthly-${achIndex}`}
                                      className={`grid grid-cols-1 md:grid-cols-12 gap-3 p-3 bg-white rounded-lg border ${isOverAchievedCell ? "border-primary-300" : ""}`}
                                    >
                                      {isOverAchievedCell && (
                                        <div className="md:col-span-12">
                                          <Badge className="bg-primary-100 text-primary border-primary-200 text-[10px] px-1.5 py-0.5">
                                            <TrendingUp className="w-3 h-3 mr-1" />
                                            {t("achievement.overAchievement", "Over Achievement")}
                                          </Badge>
                                        </div>
                                      )}
                                      {achievement.sourceMonth !== undefined && (
                                        <div className="md:col-span-12 text-xs text-blue-700 font-medium">
                                          {t(
                                            "achievement.forPassedMonth",
                                            "For passed month: {{month}}",
                                            { month: getMonthName(achievement.sourceMonth) },
                                          )}
                                        </div>
                                      )}
                                      <div className="md:col-span-2">
                                        <label className="text-xs font-medium text-gray-700 block mb-2">
                                          Value
                                        </label>
                                        <Input
                                          type="number"
                                          inputMode="decimal"
                                          min={0}
                                          step="any"
                                          value={getAchievementValueDisplay(achievement)}
                                          onFocus={(e) => e.target.select()}
                                          onChange={(e) =>
                                            updateAchievementValue(
                                              taskIndex,
                                              month,
                                              1, // period is 1 for monthly
                                              achIndex,
                                              "value",
                                              e.target.value
                                            )
                                          }
                                          placeholder=""
                                          className="h-10"
                                        />
                                      </div>
                                      <div className="md:col-span-7">
                                        <label className="text-xs font-medium text-gray-700 block mb-2">
                                          Remark
                                        </label>
                                        <Textarea
                                          value={achievement.remark}
                                          onChange={(e) =>
                                            updateAchievementValue(
                                              taskIndex,
                                              month,
                                              1, // period is 1 for monthly
                                              achIndex,
                                              "remark",
                                              e.target.value
                                            )
                                          }
                                          placeholder={t("achievement.monthlyPlaceholder", "Describe what was accomplished this month...")}
                                          className="min-h-[40px]"
                                        />
                                      </div>
                                      <div className="md:col-span-3 flex items-end gap-2">
                                        <Button
                                          size="sm"
                                          onClick={handleSaveAchievement}
                                          disabled={
                                            (!achievement.isNew && !achievement.isModified) ||
                                            createAchievement.isPending ||
                                            updateAchievement.isPending
                                          }
                                          className="bg-primary hover:bg-primary-700 text-white"
                                        >
                                          <Check className="w-4 h-4" />
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={() =>
                                            markAchievementForDeletion(
                                              taskIndex,
                                              month,
                                              1, // period is 1 for monthly
                                              achIndex
                                            )
                                          }
                                          className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200"
                                        >
                                          <X className="w-4 h-4" />
                                        </Button>
                                      </div>
                                    </div>
                                  );
                                })}
                            </div>
                          )}
                        </div>
                      );
                    } else {
                      // Weekly expanded forms (original)
                      return [1, 2, 3, 4].map(week => {
                        const weekData = task.weekly[month][week];
                        if (!weekData.isExpanded) return null;
                        const isFuture = isFuturePeriod(month, week);
                        const isPast = isPastPeriod(month, week);
                        const isCurrent = isCurrentPeriod(month, week);
                        const pastExpectationWeeks = getUnfilledPastExpectationWeeks(task);
                        const pastExpectationWeeksLabel =
                          formatPastExpectationWeeksList(task);

                        if (isFuture) {
                          return (
                            <div
                              key={`${month}-${week}-future`}
                              className="ml-0 mt-3 mb-4 p-4 bg-gray-50 rounded-xl border-2 border-gray-200"
                            >
                              <p className="text-sm text-gray-600">
                                {t(
                                  "achievement.futureWeekLocked",
                                  "This week is in a future period. Achievements cannot be added yet.",
                                )}{" "}
                                ({formatWeekPeriod(month, week)})
                              </p>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={`${month}-${week}-ach`}
                            className="ml-0 mt-3 mb-4 p-4 bg-blue-50 rounded-xl border-2 border-blue-200"
                          >
                            {isCurrent && pastExpectationWeeks.length > 0 && (
                              <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                                {t(
                                  "achievement.pastWeeksWithExpectation",
                                  "Passed weeks with expectation:",
                                )}{" "}
                                {pastExpectationWeeksLabel}
                                <span className="block mt-1 font-medium">
                                  {t("common.total", "Total")}:{" "}
                                  {getPastWeeklyExpectationTotal(task).toFixed(2)}
                                </span>
                              </div>
                            )}
                            {isPast && weekData.expectationValue > 0 && (
                              <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                                {t(
                                  "achievement.pastWeekBanner",
                                  "This week has passed. Add Achievement is disabled here. Please add it in the current week.",
                                  { period: formatWeekPeriod(month, week) },
                                )}
                              </div>
                            )}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                              <div>
                                <h4 className="text-sm font-semibold text-blue-900">
                                  {getMonthName(month)} - Week {week} Achievements
                                </h4>
                                <div className="flex items-center gap-4 mt-1">
                                  <span className="text-xs text-gray-600">
                                    Expectation: <strong>{weekData.expectationValue}</strong>
                                  </span>
                                  <span className="text-xs text-gray-600">
                                    Total Achievement:{" "}
                                    <strong className="text-primary-600">
                                      {calculateWeeklyAchievementTotal(taskIndex, month, week).toFixed(2)}
                                    </strong>
                                  </span>
                                  <span className="text-xs text-gray-600">
                                    Progress:{" "}
                                    <strong>
                                      {formatCompletionDisplay(
                                        calculateWeeklyAchievementTotal(taskIndex, month, week),
                                        weekData.expectationValue,
                                      )}
                                    </strong>
                                  </span>
                                </div>
                              </div>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span
                                      onMouseEnter={() => {
                                        if (isPast && weekData.expectationValue > 0) {
                                          showHoverInfoToast(
                                            t("achievement.pastWeekLocked", "Passed week locked"),
                                            t(
                                              "achievement.pastWeekAddDisabled",
                                              "You cannot add achievement in passed week. Add it in the current week.",
                                            ),
                                          );
                                        }
                                      }}
                                    >
                                      <Button
                                        size="sm"
                                        onClick={() => addAchievement(taskIndex, month, week)}
                                        className="bg-primary hover:bg-primary-700"
                                        disabled={
                                          !canAddWeeklyAchievement(task, month, week)
                                        }
                                      >
                                        <Plus className="w-3 h-3 mr-2" />
                                        Add Achievement
                                      </Button>
                                    </span>
                                  </TooltipTrigger>
                                  {isPast && (
                                    <TooltipContent className="bg-slate-900 text-white border-slate-700">
                                      <div className="text-sm">
                                        {t(
                                          "achievement.pastWeekAddDisabled",
                                          "You cannot add achievement in passed week. Add it in the current week.",
                                        )}
                                      </div>
                                    </TooltipContent>
                                  )}
                                </Tooltip>
                              </TooltipProvider>
                            </div>

                            {weekData.overachievementRemark && (
                              <div className="mb-3 rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-xs">
                                <div className="flex items-center gap-1.5 text-primary font-semibold mb-1">
                                  <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                                  {t("achievement.overAchievementRemark", "Over-Achievement Justification")}
                                </div>
                                <p className="text-gray-700">{weekData.overachievementRemark}</p>
                              </div>
                            )}
                            {(() => {
                              const weeklyTotal = calculateWeeklyAchievementTotal(taskIndex, month, week);
                              const isWeeklyOverAchieved = weekData.expectationValue > 0 && weeklyTotal > weekData.expectationValue;
                              return isWeeklyOverAchieved ? (
                                <div className="mb-3 flex items-center gap-2 rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-xs text-primary font-medium">
                                  <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                                  {t("achievement.overAchievementBanner", "Over Achievement")} — {t("achievement.totalAchieved", "Total Achieved")}: <strong>{weeklyTotal.toFixed(2)}</strong> / {t("achievement.expectation", "Expectation")}: <strong>{weekData.expectationValue}</strong> (+{(weeklyTotal - weekData.expectationValue).toFixed(2)})
                                </div>
                              ) : null;
                            })()}
                            {weekData.achievements.filter((a) => !a.toDelete).length === 0 ? (
                              <div className="text-center py-6 text-gray-500 text-sm bg-white rounded-lg border">
                                {t("achievement.noAchievementsYet", "No achievements yet. Click \"Add Achievement\" to get started.")}
                              </div>
                            ) : (
                              <div className="space-y-2">
                                {weekData.achievements.map((achievement, achIndex) => {
                                  if (achievement.toDelete) return null;
                                  const weeklyTotal = calculateWeeklyAchievementTotal(taskIndex, month, week);
                                  const isOverAchievedCell = weekData.expectationValue > 0 && weeklyTotal > weekData.expectationValue;

                                  const handleSaveAchievement = async () => {
                                      try {
                                        const liveAchievement =
                                          taskData[taskIndex].weekly[month][week].achievements[
                                            achIndex
                                          ];
                                        if (!liveAchievement) return;

                                        const valueToSave = resolveAchievementValue(liveAchievement);
                                        const newData = [...taskData];

                                        if (!liveAchievement.isNew && !liveAchievement.isModified) {
                                          toast.info(t("common.info", "No changes"), {
                                            description: t(
                                              "achievement.noChangesToSave",
                                              "No changes to save.",
                                            ),
                                          });
                                          return;
                                        }

                                        if (valueToSave <= 0) {
                                          if (liveAchievement.isNew) {
                                            toast.error(t("common.error", "Error"), {
                                              description: t(
                                                "achievement.valueRequired",
                                                "Please enter an achievement value greater than 0.",
                                              ),
                                            });
                                            return;
                                          }

                                          if (liveAchievement.id) {
                                            await deleteAchievement.mutateAsync(liveAchievement.id);
                                            newData[taskIndex].weekly[month][week].achievements.splice(
                                              achIndex,
                                              1,
                                            );
                                            setTaskData(newData);
                                          }
                                          return;
                                        }

                                        const isOverWeekly = !isWeeklyValueWithinExpectation(
                                          task,
                                          month,
                                          week,
                                          liveAchievement,
                                          valueToSave,
                                          liveAchievement.id,
                                        );
                                        if (isOverWeekly && !liveAchievement.remark?.trim()) {
                                          const weeklyCtx = resolveWeeklyExpectationContext(
                                            task,
                                            month,
                                            week,
                                            liveAchievement,
                                          );
                                          const weeklyExistingSum = (liveAchievement.sourceMonth !== undefined && liveAchievement.sourceWeek !== undefined)
                                            ? 0
                                            : (taskData[taskIndex].weekly[month]?.[week]?.achievements || [])
                                                .filter((a) => !a.toDelete && a.id !== liveAchievement.id)
                                                .reduce((sum, a) => sum + (Number(a.value) || 0), 0);
                                          setOverAchievementRemark('');
                                          setOverAchievementModal({
                                            expectationValue: weeklyCtx.expectationValue,
                                            totalAchievedValue: weeklyExistingSum + valueToSave,
                                            onConfirm: async (remark: string) => {
                                              try {
                                                const expectationId = getWeeklyExpectationId(
                                                  task,
                                                  month,
                                                  week,
                                                  liveAchievement,
                                                );
                                                if (!expectationId) {
                                                  toast.error(t(
                                                    "achievement.noCurrentWeekExpectation",
                                                    "No expectation found for the current week.",
                                                  ));
                                                  return;
                                                }
                                                let created: any = null;
                                                if (liveAchievement.isNew) {
                                                  created = await createAchievement.mutateAsync({
                                                    value: valueToSave,
                                                    remark: liveAchievement.remark?.trim() || '',
                                                    overachievementRemark: remark,
                                                    expectationId,
                                                  });
                                                } else if (liveAchievement.isModified && liveAchievement.id) {
                                                  await updateAchievement.mutateAsync({
                                                    id: liveAchievement.id,
                                                    data: { value: valueToSave, remark: liveAchievement.remark?.trim() || '', overachievementRemark: remark, expectationId },
                                                  });
                                                }
                                                const savedId = extractAchievementId(created) || liveAchievement.id;
                                                setTaskData((prev) => {
                                                  const updated = [...prev];
                                                  updated[taskIndex].weekly[month][week].overachievementRemark = remark;
                                                  updated[taskIndex].weekly[month][week].achievements[achIndex] = {
                                                    ...liveAchievement,
                                                    value: valueToSave,
                                                    remark: liveAchievement.remark?.trim() || '',
                                                    id: savedId,
                                                    isNew: false,
                                                    isModified: false,
                                                    validationError: undefined,
                                                    valueInput: undefined,
                                                  };
                                                  return updated;
                                                });
                                                setHasChanges(false);
                                              } catch {
                                                // hook's onError handles error display
                                              }
                                            },
                                          });
                                          return;
                                        }

                                        const currentCell =
                                          taskData[taskIndex].weekly[month][week];
                                        if (
                                          isCurrentPeriod(month, week) &&
                                          !hasOwnWeeklyExpectation(currentCell) &&
                                          (liveAchievement.sourceMonth === undefined ||
                                            liveAchievement.sourceWeek === undefined)
                                        ) {
                                          toast.error(t(
                                            "achievement.noExpectationForCurrentWeek",
                                            "Current week has no expectation. You can only add achievements for unfilled passed weeks.",
                                          ));
                                          return;
                                        }

                                        const expectationId = getWeeklyExpectationId(
                                          task,
                                          month,
                                          week,
                                          liveAchievement,
                                        );
                                        if (!expectationId) {
                                          toast.error(t(
                                            "achievement.noCurrentWeekExpectation",
                                            "No expectation found for the current week.",
                                          ));
                                          return;
                                        }

                                        let created: any = null;
                                        if (liveAchievement.isNew) {
                                          created = await createAchievement.mutateAsync({
                                            value: valueToSave,
                                            remark: liveAchievement.remark,
                                            expectationId,
                                          });
                                        } else if (liveAchievement.isModified && liveAchievement.id) {
                                          await updateAchievement.mutateAsync({
                                            id: liveAchievement.id,
                                            data: {
                                              value: valueToSave,
                                              remark: liveAchievement.remark,
                                              expectationId,
                                            },
                                          });
                                        } else {
                                          toast.info(t("common.info", "No changes"), {
                                            description: t(
                                              "achievement.noChangesToSave",
                                              "No changes to save.",
                                            ),
                                          });
                                          return;
                                        }

                                        const savedId =
                                          extractAchievementId(created) || liveAchievement.id;
                                        newData[taskIndex].weekly[month][week].achievements[achIndex] = {
                                          ...liveAchievement,
                                          value: valueToSave,
                                          id: savedId,
                                          isNew: false,
                                          isModified: false,
                                          validationError: undefined,
                                          valueInput: undefined,
                                        };
                                        setTaskData(newData);
                                        setHasChanges(false);
                                      } catch {
                                        // hook's onError handles error display
                                      }
                                    };

                                    return (
                                      <div
                                        key={achievement.id || `new-weekly-${achIndex}`}
                                        className={`grid grid-cols-1 md:grid-cols-12 gap-3 p-3 bg-white rounded-lg border ${isOverAchievedCell ? "border-primary-300" : ""}`}
                                      >
                                        {isOverAchievedCell && (
                                          <div className="md:col-span-12 flex items-center justify-between">
                                            <Badge className="bg-primary-100 text-primary border-primary-200 text-[10px] px-1.5 py-0.5">
                                              <TrendingUp className="w-3 h-3 mr-1" />
                                              {t("achievement.overAchievement", "Over Achievement")}
                                            </Badge>
                                          </div>
                                        )}
                                        {achievement.sourceMonth !== undefined &&
                                          achievement.sourceWeek !== undefined && (
                                            <div className="md:col-span-12 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                                              {t(
                                                "achievement.fromOtherWeek",
                                                "From {{period}} — recorded under the current week",
                                                {
                                                  period: formatWeekPeriod(
                                                    achievement.sourceMonth,
                                                    achievement.sourceWeek,
                                                  ),
                                                },
                                              )}
                                            </div>
                                          )}
                                        {achievement.validationError && (
                                          <div className="md:col-span-12 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                                            {achievement.validationError}
                                          </div>
                                        )}
                                        <div className="md:col-span-2">
                                          <label className="text-xs font-medium text-gray-700 block mb-2">
                                            Value
                                          </label>
                                          <Input
                                            type="number"
                                            inputMode="decimal"
                                            min={0}
                                            step="any"
                                            value={getAchievementValueDisplay(achievement)}
                                            onChange={(e) =>
                                              updateAchievementValue(
                                                taskIndex,
                                                month,
                                                week,
                                                achIndex,
                                                "value",
                                                e.target.value
                                              )
                                            }
                                            placeholder=""
                                            className="h-10"
                                          />
                                        </div>
                                        <div className="md:col-span-7">
                                          <label className="text-xs font-medium text-gray-700 block mb-2">
                                            Remark
                                          </label>
                                          <Textarea
                                            value={achievement.remark}
                                            onChange={(e) =>
                                              updateAchievementValue(
                                                taskIndex,
                                                month,
                                                week,
                                                achIndex,
                                                "remark",
                                                e.target.value
                                              )
                                            }
                                            placeholder={t("achievement.weeklyPlaceholder", "Describe what was accomplished...")}
                                            className="min-h-[40px]"
                                          />
                                        </div>
                                        <div className="md:col-span-3 flex items-end gap-2">
                                          <Button
                                            size="sm"
                                            onClick={handleSaveAchievement}
                                            disabled={
                                              createAchievement.isPending ||
                                              updateAchievement.isPending
                                            }
                                            className="bg-primary hover:bg-primary-700 text-white"
                                          >
                                            <Check className="w-4 h-4" />
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                              markAchievementForDeletion(
                                                taskIndex,
                                                month,
                                                week,
                                                achIndex
                                              )
                                            }
                                            className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200"
                                          >
                                            <X className="w-4 h-4" />
                                          </Button>
                                        </div>
                                      </div>
                                    );
                                  })}
                              </div>
                            )}
                          </div>
                        );
                      });
                    }
                  })}
                </div>
              ))}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Legend and Instructions */}
        <div className="mt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Legend */}
            <div className="p-4 bg-gray-50 rounded-lg border">
              <h4 className="text-sm font-semibold mb-3">{t("achievement.legend", "Legend")}</h4>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-gray-300 bg-white rounded"></div>
                  <span className="text-xs">{t("achievement.hasExpectation", "Has Expectation")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-green-400 bg-green-50 rounded"></div>
                  <span className="text-xs">{t("achievement.hasAchievements", "Has Achievements")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-blue-500 bg-blue-50 rounded"></div>
                  <span className="text-xs">{t("achievement.expanded", "Expanded")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-gray-200 bg-gray-50 rounded"></div>
                  <span className="text-xs">{t("achievement.noExpectation", "No Expectation")}</span>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="text-sm font-semibold text-blue-900 mb-2">
                {t("common.instructions", "Instructions")}
              </h4>
              <ul className="text-xs text-blue-800 space-y-1">
                <li>• {t("achievement.instruction1", "Use quarter tabs to navigate between quarters")}</li>
                <li>• {t("achievement.instruction2", "Click on cells with expectations to expand and add achievements")}</li>
                <li>
                  • <strong className="text-red-600">🔒 {t("achievement.instruction3", "Future periods are locked")}</strong> - {t("achievement.instruction3Detail", "You can only add achievements for current and past periods")}
                </li>
                <li>• {t("achievement.instruction4", "Use scroll buttons or drag to navigate horizontally")}</li>
                <li>• {t("achievement.instruction5", "Hover over cells for detailed information")}</li>
                <li>• {t("achievement.instruction6", "Click fullscreen button for better viewing experience")}</li>
              </ul>
            </div>
          </div>
        </div>
        <AlertDialog
          open={!!overAchievementModal}
          onOpenChange={(open) => {
            if (!open) {
              setOverAchievementModal(null);
              setOverAchievementRemark('');
            }
          }}
        >
          <AlertDialogContent className="sm:max-w-md">
            <AlertDialogHeader>
              <AlertDialogTitle>
                {t("achievement.overAchievementTitle", "Over Achievement — Justification Required")}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t(
                  "achievement.overAchievementDescription",
                  "The achievement value exceeds the expectation. Please provide a justification before saving.",
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="space-y-4 py-2">
              <div className="flex items-center justify-center gap-4 rounded-lg border border-primary-200 bg-primary-50 px-4 py-3">
                <div className="text-center">
                  <div className="text-xs text-gray-500 mb-0.5">
                    {t("achievement.expectation", "Expectation")}
                  </div>
                  <div className="text-xl font-bold text-gray-800">
                    {overAchievementModal?.expectationValue?.toFixed(2)}
                  </div>
                </div>
                <div className="text-primary font-bold text-xl">→</div>
                <div className="text-center">
                  <div className="text-xs text-gray-500 mb-0.5">
                    {t("achievement.totalAchieved", "Total Achieved")}
                  </div>
                  <div className="text-xl font-bold text-primary-700">
                    {overAchievementModal?.totalAchievedValue?.toFixed(2)}
                  </div>
                </div>
                <div className="text-primary font-bold text-xl">|</div>
                <div className="text-center">
                  <div className="text-xs text-gray-500 mb-0.5">
                    {t("achievement.overAchievementAmount", "Over by")}
                  </div>
                  <div className="text-xl font-bold text-primary">
                    +{((overAchievementModal?.totalAchievedValue ?? 0) - (overAchievementModal?.expectationValue ?? 0)).toFixed(2)}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1.5">
                  {t("achievement.overAchievementRemark", "Justification")} *
                </label>
                <Textarea
                  value={overAchievementRemark}
                  onChange={(e) => setOverAchievementRemark(e.target.value)}
                  placeholder={t(
                    "achievement.overAchievementRemarkPlaceholder",
                    "Explain why the achievement exceeded the expectation...",
                  )}
                  className="min-h-[100px] resize-none"
                  autoFocus
                />
              </div>
            </div>

            <AlertDialogFooter>
              <AlertDialogCancel>
                {t("common.cancel", "Cancel")}
              </AlertDialogCancel>
              <AlertDialogAction
                disabled={!overAchievementRemark.trim()}
                className="bg-primary hover:bg-primary-700 text-white disabled:opacity-50"
                onClick={async () => {
                  const remark = overAchievementRemark;
                  const callback = overAchievementModal?.onConfirm;
                  setOverAchievementModal(null);
                  setOverAchievementRemark('');
                  if (callback) await callback(remark);
                }}
              >
                {t("achievement.saveOverAchievement", "Save Over Achievement")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog
          open={!!pendingDelete}
          onOpenChange={(open) => {
            if (!open) setPendingDelete(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {t("achievement.confirmDeleteTitle", "Delete achievement")}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {pendingDelete?.isNew
                  ? t(
                      "achievement.confirmDeleteNew",
                      "Remove this unsaved achievement?",
                    )
                  : t(
                      "achievement.confirmDeleteSavedNow",
                      "This will delete the achievement immediately.",
                    )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("common.cancel", "Cancel")}</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDeleteAchievement}>
                {t("common.delete", "Delete")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
};