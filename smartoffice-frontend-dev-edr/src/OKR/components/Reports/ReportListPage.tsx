// pages/OkrReportList.tsx
import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import i18n from "@/i18n";
import {
  PlusCircle,
  Filter,
  RefreshCw,
  FileText,
  Calendar,
  CalendarRange,
  Edit,
  Trash2,
  Search,
  List,
} from "lucide-react";

import { Button } from "@/shared/common/ui/button";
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
import { AdvancedTable } from "@/shared/common/ui/table/AdvancedTable";
import { Badge } from "@/shared/common/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Input } from "@/shared/common/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";

import { useOkrReports, useOkrReportMutations } from "../../hooks/useOkrReports";
import OkrReportForm from "../Reports/ReportForm";
import OkrReportDetailsModal from "../Reports/DetailReportModal";
import Loader from "@/record-management/components/Loader/loader";
import { useParams } from "react-router-dom";
import { usePageAccessLog } from "@/OKR/hooks/usePageAccessLog";
import { EPositionTypeKey } from "@/shared/dto/user/meDto";

export default function OkrReportList() {
  const { t } = useTranslation();
  const {yearId} = useParams()

  usePageAccessLog({
    page: "Reports",
    roles: ["super_admin", "unit_admin", ""],
    positionTypes: [EPositionTypeKey.EMPLOYEE],
  });
  // State for filtering
  const [pageIndex, setPageIndex] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [timeframeFilter, setTimeframeFilter] = useState<string>("all");
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [monthFilter, setMonthFilter] = useState<string>("all");
  const [weekFilter, setWeekFilter] = useState<string>("all");

  // State for modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);

  const pageSize = 10;

  // Build filter params
  const filterParams = useMemo(() => {
    const params: any = {
      skip: pageIndex * pageSize,
      take: pageSize,
      orderBy: "createdAt",
    };

    if (searchTerm) {
      params.search = searchTerm;
    }

    if (timeframeFilter && timeframeFilter !== "all") {
      params.timeframe = timeframeFilter;
    }

    if (yearFilter && yearFilter !== "all") {
      params.year = parseInt(yearFilter);
    }

    if (monthFilter && monthFilter !== "all") {
      params.month = parseInt(monthFilter);
    }

    if (weekFilter && weekFilter !== "all") {
      params.week = parseInt(weekFilter);
    }

    return params;
  }, [pageIndex, searchTerm, timeframeFilter, yearFilter, monthFilter, weekFilter]);

  // Fetch reports
  const {
    data: reportsResponse,
    isLoading,
    refetch,
    isRefetching,
  } = useOkrReports(yearId,filterParams);

  const mutations = useOkrReportMutations();

  // Extract reports from response
  const reports = useMemo(() => {
    if (!reportsResponse) return [];
    return reportsResponse.items || [];
  }, [reportsResponse]);

  // Get total count
  const totalCount = useMemo(() => {
    return reportsResponse?.count || 0;
  }, [reportsResponse]);

  // Column definitions
  const columns = [
    {
      header: t("okrReport.frame"),
      accessorKey: "timeframe",
      cell: ({ row }: any) => {
        const timeframe = row.original.timeframe;
        const getBadgeVariant = (timeframe: string) => {
          switch (timeframe) {
            case "weekly":
              return "bg-blue-50 text-blue-700 border-blue-200";
            case "monthly":
              return "bg-green-50 text-primary-700 border-green-200";
            case "yearly":
              return "bg-purple-50 text-purple-700 border-purple-200";
            default:
              return "bg-gray-50 text-gray-700";
          }
        };

        return (
          <Badge variant="outline" className={getBadgeVariant(timeframe)}>
            {t(`okrReport.timeframe.${timeframe}`)}
          </Badge>
        );
      },
      size: 100,
    },
    {
      header: t("okrReport.period"),
      accessorKey: "period",
      cell: ({ row }: any) => {
        const { timeframe, year, month, week } = row.original;
        
        const getPeriodText = () => {
          switch (timeframe) {
            case "weekly":
              return `${t("common.year")} ${year}, ${t("okrReport.week")} ${week}${
                month ? `, ${getMonthName(month)}` : ""
              }`;
            case "monthly":
              return `${t("common.year")} ${year}, ${getMonthName(month)}`;
            case "yearly":
              return `${t("common.year")} ${year}`;
            default:
              return "";
          }
        };

        const getMonthName = (month: number) => {
          const monthNames = [
            t("common.january"),
            t("common.february"),
            t("common.march"),
            t("common.april"),
            t("common.may"),
            t("common.june"),
            t("common.july"),
            t("common.august"),
            t("common.september"),
            t("common.october"),
            t("common.november"),
            t("common.december"),
          ];
          return monthNames[month - 1] || "";
        };

        return (
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span>{getPeriodText()}</span>
          </div>
        );
      },
      size: 150,
    },
    {
      header: t("okrReport.dateRange"),
      accessorKey: "dateRange",
      cell: ({ row }: any) => {
        const { startDate, endDate, amharicStartDate, amharicEndDate } = row.original;
        const isAmharic = i18n.language === "am";
        
        const formatDate = (dateStr: string) => {
          if (!dateStr) return "-";
          try {
            const date = new Date(dateStr);
            return date.toLocaleDateString();
          } catch {
            return "-";
          }
        };

        const displayStart = isAmharic ? amharicStartDate : formatDate(startDate);
        const displayEnd = isAmharic ? amharicEndDate : formatDate(endDate);

        return (
          <div className="text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <CalendarRange className="w-3 h-3" />
              <span>{displayStart}</span>
            </div>
            <div className="text-xs text-gray-500 ml-4">{t("okrReport.to")} {displayEnd}</div>
          </div>
        );
      },
      size: 180,
    },
    {
      header: t("okrReport.detailsCount"),
      accessorKey: "detailsCount",
      cell: ({ row }: any) => {
        const detailsCount = row.original.detailsCount || row.original.reportDetails?.length || 0;
        return (
          <Badge
            variant="outline"
            className="bg-gray-50 text-gray-700 border-gray-200">
            <List className="w-3 h-3 mr-1" />
            {detailsCount} {t("okrReport.details")}
          </Badge>
        );
      },
      size: 100,
    },
    {
      header: t("common.createdAt"),
      accessorKey: "createdAt",
      cell: ({ row }: any) => {
        const { createdAt, amharicCreatedAt } = row.original;
        const isAmharic = i18n.language === "am";
        
        if (isAmharic && amharicCreatedAt) {
          return (
            <div className="text-sm text-gray-600">
              {amharicCreatedAt}
            </div>
          );
        }

        const date = new Date(createdAt);
        return (
          <div className="text-sm text-gray-600">
            {date.toLocaleDateString()}
          </div>
        );
      },
      size: 140,
    },
    {
      header: t("common.actions"),
      accessorKey: "actions",
      cell: ({ row }: any) => {
        const report = row.original;
        return (
          <div className="flex space-x-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedReport(report);
                setIsDetailsModalOpen(true);
              }}
              title={t("okrReport.viewDetails")}
              className="h-8 w-8 hover:bg-blue-50 hover:text-blue-600">
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedReport(report);
                setIsEditModalOpen(true);
              }}
              title={t("common.edit")}
              className="h-8 w-8 hover:bg-primary-50 hover:text-primary-600">
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedReport(report);
                setIsDeleteDialogOpen(true);
              }}
              title={t("common.delete")}
              className="h-8 w-8 hover:bg-red-50 hover:text-red-600">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
      size: 140,
    },
  ];

  // Handle page change
  const handlePageChange = (newPage: number) => {
    setPageIndex(newPage);
  };

  // Handle delete
  const handleDelete = () => {
    if (!selectedReport) return;

    mutations.delete.mutate(selectedReport.id, {
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        setSelectedReport(null);
      },
    });
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSearchTerm("");
    setTimeframeFilter("all");
    setYearFilter("all");
    setMonthFilter("all");
    setWeekFilter("all");
    setPageIndex(0);
  };

  // Timeframe options
  const timeframeOptions = [
    { value: "all", label: t("okrReport.allTimeframes") },
    { value: "weekly", label: t("okrReport.timeframe.weekly") },
    { value: "monthly", label: t("okrReport.timeframe.monthly") },
    { value: "yearly", label: t("okrReport.timeframe.yearly") },
  ];

  // Year options (current year -5 to +5)
  const yearOptions = () => {
    const currentYear = new Date().getFullYear();
    const options = [{ value: "all", label: t("okrReport.allYears") }];
    for (let i = -5; i <= 5; i++) {
      options.push({
        value: (currentYear + i).toString(),
        label: (currentYear + i).toString(),
      });
    }
    return options;
  };

  // Month options
  const monthOptions = [
    { value: "all", label: t("okrReport.allMonths") },
    ...Array.from({ length: 12 }, (_, i) => ({
      value: (i + 1).toString(),
      label: new Date(2000, i).toLocaleString("default", { month: "long" }),
    })),
  ];

  // Week options - only show 4 weeks per month when month is selected
  const weekOptions = () => {
    const options = [{ value: "all", label: t("okrReport.allWeeks") }];
    
    // If a specific month is selected, show only 4 weeks for that month
    if (monthFilter && monthFilter !== "all") {
      for (let i = 1; i <= 4; i++) {
        options.push({
          value: i.toString(),
          label: t("okrReport.week") + " " + i,
        });
      }
    } else {
      // If no month selected, show all 52 weeks
      for (let i = 1; i <= 52; i++) {
        options.push({
          value: i.toString(),
          label: t("okrReport.week") + " " + i,
        });
      }
    }
    return options;
  };

  return (
    <div className="flex flex-col h-full w-full p-4 md:p-6 bg-gray-50">
      {/* Header Section */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                {t("okrReport.title")}
              </h1>
              <p className="text-sm text-gray-600">
                {t("okrReport.subtitle")}
              </p>
            </div>
          </div>
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all shadow-sm">
            <PlusCircle className="w-4 h-4" />
            <span>{t("okrReport.createReport")}</span>
          </Button>
        </div>
      </div>

      {/* Filters Section */}
      <Card className="mb-6 border">
        <CardHeader className="py-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Filter className="w-4 h-4" />
            {t("common.filters")}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder={t("okrReport.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPageIndex(0);
                }}
                className="pl-10"
              />
            </div>

            {/* Filter Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block lg:grid-cols-2">
                  {t("okrReport.frame")}
                </label>
                <Select
                  value={timeframeFilter}
                  onValueChange={(value) => {
                    setTimeframeFilter(value);
                    setPageIndex(0);
                  }}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("okrReport.selectTimeframe")} />
                  </SelectTrigger>
                  <SelectContent>
                    {timeframeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  {t("okrReport.year")}
                </label>
                <Select
                  value={yearFilter}
                  onValueChange={(value) => {
                    setYearFilter(value);
                    setPageIndex(0);
                  }}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("okrReport.selectYear")} />
                  </SelectTrigger>
                  <SelectContent>
                    {yearOptions().map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  {t("okrReport.month")}
                </label>
                <Select
                  value={monthFilter}
                  onValueChange={(value) => {
                    setMonthFilter(value);
                    setWeekFilter("all"); // Reset week filter when month changes
                    setPageIndex(0);
                  }}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("okrReport.selectMonth")} />
                  </SelectTrigger>
                  <SelectContent>
                    {monthOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  {t("okrReport.week")}
                </label>
                <Select
                  value={weekFilter}
                  onValueChange={(value) => {
                    setWeekFilter(value);
                    setPageIndex(0);
                  }}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("okrReport.selectWeek")} />
                  </SelectTrigger>
                  <SelectContent>
                    {weekOptions().map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end gap-2">
                <Button
                  variant="outline"
                  onClick={handleClearFilters}
                  className="w-full">
                  {t("common.clear")}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => refetch()}
                  disabled={isRefetching}
                  className="w-full">
                  <RefreshCw
                    className={`w-4 h-4 mr-2 ${
                      isRefetching ? "animate-spin" : ""
                    }`}
                  />
                  {t("common.refresh")}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Section */}
      <Card className="flex-1 border">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center items-center h-48">
              <Loader />
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {t("okrReport.noReportsFound")}
              </h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                {searchTerm || timeframeFilter !== "all"
                  ? t("okrReport.noResultsWithFilters")
                  : t("okrReport.getStarted")}
              </p>
              {!searchTerm && timeframeFilter === "all" && (
                <Button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700">
                  <PlusCircle className="w-4 h-4 mr-2" />
                  {t("okrReport.createFirstReport")}
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <AdvancedTable
                columns={columns}
                data={reports}
                tableName={t("okrReport.title")}
                itemCount={totalCount}
                pageIndex={pageIndex}
                onPageChange={handlePageChange}
                nextFunction={() => handlePageChange(pageIndex + 1)}
                prevFunction={() =>
                  handlePageChange(Math.max(pageIndex - 1, 0))
                }
                refresh={refetch}
                pageSize={pageSize}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Report Modal */}
      <OkrReportForm
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => {
          setIsCreateModalOpen(false);
          refetch();
        }}
      />

      {/* Edit Report Modal */}
      {selectedReport && (
        <OkrReportForm
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedReport(null);
          }}
          onSuccess={() => {
            setIsEditModalOpen(false);
            setSelectedReport(null);
            refetch();
          }}
          editData={selectedReport}
        />
      )}

      {/* Report Details Modal */}
      {selectedReport && (
        <OkrReportDetailsModal
          report={selectedReport}
          isOpen={isDetailsModalOpen}
          onClose={() => {
            setIsDetailsModalOpen(false);
            setSelectedReport(null);
          }}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("okrReport.confirmDelete")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("okrReport.deleteConfirmation")}
              <br />
              <span className="font-medium text-red-600">
                {t("okrReport.deleteWarning")}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setSelectedReport(null);
              }}
              disabled={mutations.delete.isPending}>
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={mutations.delete.isPending}
              className="bg-red-600 hover:bg-red-700">
              {mutations.delete.isPending ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                  {t("common.deleting")}
                </>
              ) : (
                t("common.delete")
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}