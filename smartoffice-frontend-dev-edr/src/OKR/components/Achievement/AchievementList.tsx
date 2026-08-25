// pages/AchievementList.tsx
import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  PlusCircle,
  Filter,
  RefreshCw,
  Target,
  TrendingUp,
  Search,
  Edit,
  Trash2,
  Eye,
  BarChart3,
  Calendar,
} from "lucide-react";
import "react-day-picker/dist/style.css";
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
import { useToast } from "@/shared/common/ui/use-toast";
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

import {
  useAchievements,
  useAchievementMutations,
  useAchievementStatistics,
} from "../../hooks/useAchievement";
import AchievementForm from "./AchievementForm";
import AchievementDetail from "./AchievementDetail";
import Loader from "@/record-management/components/Loader/loader";
import i18n from "@/i18n";
import { DayPicker } from "react-day-picker";
import EthiopicDatePicker from "@/OKR/utils/ethiopicDatePicker";
import { useParams } from "react-router-dom";

export default function AchievementList() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { yearId } = useParams<{ yearId: string }>();
  // State for filtering
  const [pageIndex, setPageIndex] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [expectationFilter, setExpectationFilter] = useState<string>("all");
  const [valueRangeFilter, setValueRangeFilter] = useState<string>("all");
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);

  // State for modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState<any>(null);

  const pageSize = 10;

  // Build filter params
  const filterParams = useMemo(() => {
    const params: any = {
      page: pageIndex,
      limit: pageSize,
    };

    if (searchTerm) {
      params.search = searchTerm;
    }

    if (expectationFilter && expectationFilter !== "all") {
      params.expectationId = expectationFilter;
    }

    if (valueRangeFilter && valueRangeFilter !== "all") {
      switch (valueRangeFilter) {
        case "high":
          params.minValue = 100;
          break;
        case "medium":
          params.minValue = 50;
          params.maxValue = 99;
          break;
        case "low":
          params.maxValue = 49;
          break;
      }
    }

    if (startDate) {
      params.startDate = startDate.toISOString().split("T")[0];
    }

    if (endDate) {
      params.endDate = endDate.toISOString().split("T")[0];
    }

    return params;
  }, [
    pageIndex,
    searchTerm,
    expectationFilter,
    valueRangeFilter,
    startDate,
    endDate,
  ]);

  // Fetch achievements and statistics
  const {
    data: achievementsResponse,
    isLoading,
    refetch,
    isRefetching,
  } = useAchievements(yearId || "", filterParams);

  const { data: statisticsData } = useAchievementStatistics({
    expectationId: expectationFilter !== "all" ? expectationFilter : undefined,
    startDate: startDate?.toISOString().split("T")[0],
    endDate: endDate?.toISOString().split("T")[0],
  });

  const mutations = useAchievementMutations();

  // Extract achievements from response
  const achievements = useMemo(() => {
    if (!achievementsResponse) return [];
    return achievementsResponse.items || [];
  }, [achievementsResponse]);

  // Get total count
  const totalCount = useMemo(() => {
    return achievementsResponse?.total || 0;
  }, [achievementsResponse]);

  // Column definitions
  const columns = [
    {
      header: t("achievement.expectation"),
      accessorKey: "expectation.name",
      cell: ({ row }: any) => {
        const expectation = row.original.expectation;
        if (!expectation) return "-";

        return (
          <div className="flex flex-col">
            <span className="font-medium">
              {i18n.language === "am"
                ? expectation.name?.am
                : expectation.name?.en}
            </span>
            {expectation.targetValue && (
              <span className="text-xs text-gray-500">
                {t("achievement.target")}: {expectation.targetValue}
              </span>
            )}
          </div>
        );
      },
      size: 200,
    },
    {
      header: t("achievement.value"),
      accessorKey: "value",
      cell: ({ row }: any) => {
        const value = row.original.value;
        const expectation = row.original.expectation;

        const getValueColor = (value: number, target?: number) => {
          if (!target) return "text-blue-600";
          const percentage = (value / target) * 100;
          if (percentage >= 100) return "text-primary-600";
          if (percentage >= 70) return "text-yellow-600";
          return "text-red-600";
        };

        return (
          <div className="flex items-center gap-2">
            <Badge
              className={`${getValueColor(
                value,
                expectation?.targetValue
              )} bg-opacity-10`}
              variant="outline"
            >
              <span className="font-bold text-lg">{value}</span>
            </Badge>
            {expectation?.targetValue && (
              <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full ${
                    value >= expectation.targetValue
                      ? "bg-green-500"
                      : value >= expectation.targetValue * 0.7
                      ? "bg-yellow-500"
                      : "bg-red-500"
                  }`}
                  style={{
                    width: `${Math.min(
                      (value / expectation.targetValue) * 100,
                      100
                    )}%`,
                  }}
                />
              </div>
            )}
          </div>
        );
      },
      size: 150,
    },

    {
      header: t("achievement.remark"),
      accessorKey: "remark",
      cell: ({ row }: any) => {
        const remark = row.original.remark;
        return (
          <div className="max-w-xs truncate" title={remark}>
            {remark || "-"}
          </div>
        );
      },
      size: 200,
    },
    {
      header: t("common.createdAt"),
      accessorKey: "createdAt",
      cell: ({ row }: any) => {
        const date = new Date(row.original.createdAt);
        return (
          <div className="text-sm text-gray-600">
            {date.toLocaleDateString()}
          </div>
        );
      },
      size: 120,
    },
    {
      header: t("common.actions"),
      accessorKey: "actions",
      cell: ({ row }: any) => {
        const achievement = row.original;
        return (
          <div className="flex space-x-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedAchievement(achievement);
                setIsDetailModalOpen(true);
              }}
              title={t("common.view")}
              className="h-8 w-8 hover:bg-blue-50 hover:text-blue-600"
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedAchievement(achievement);
                setIsEditModalOpen(true);
              }}
              title={t("common.edit")}
              className="h-8 w-8 hover:bg-primary-50 hover:text-primary-600"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedAchievement(achievement);
                setIsDeleteDialogOpen(true);
              }}
              title={t("common.delete")}
              className="h-8 w-8 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
      size: 120,
    },
  ];

  // Handle page change
  const handlePageChange = (newPage: number) => {
    setPageIndex(newPage);
  };

  // Handle delete
  const handleDelete = () => {
    if (!selectedAchievement) return;

    mutations.delete.mutate(selectedAchievement.id, {
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        setSelectedAchievement(null);
      },
    });
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSearchTerm("");
    setExpectationFilter("all");
    setValueRangeFilter("all");
    setStartDate(undefined);
    setEndDate(undefined);
    setPageIndex(0);
  };

  // Value range options
  const valueRangeOptions = [
    { value: "all", label: t("achievement.allValues") },
    { value: "high", label: t("achievement.highValue") + " (≥100)" },
    { value: "medium", label: t("achievement.mediumValue") + " (50-99)" },
    { value: "low", label: t("achievement.lowValue") + " (<50)" },
  ];

  // Mock expectations for filter - replace with actual API call
  const expectationOptions = [
    { value: "all", label: t("achievement.allExpectations") },
    { value: "exp1", label: "Sales Target" },
    { value: "exp2", label: "Customer Satisfaction" },
    { value: "exp3", label: "Project Completion" },
    { value: "exp4", label: "Training Hours" },
    { value: "exp5", label: "Quality Score" },
  ];

  return (
    <div className="flex flex-col h-full w-full p-4 md:p-6 bg-gray-50">
      {/* Header Section */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Target className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                {t("achievement.title")}
              </h1>
              <p className="text-sm text-gray-600">
                {t("achievement.subtitle")}
              </p>
            </div>
          </div>
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 bg-primary hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-all shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t("achievement.createAchievement")}</span>
          </Button>
        </div>

        {/* Statistics Section */}
        {statisticsData && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
            <Card className="bg-white border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      {t("achievement.totalAchievements")}
                    </p>
                    <p className="text-2xl font-bold text-gray-800">
                      {statisticsData.totalCount || 0}
                    </p>
                  </div>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700">
                    <Target className="w-3 h-3 mr-1" />
                    {t("achievement.total")}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      {t("achievement.totalValue")}
                    </p>
                    <p className="text-2xl font-bold text-gray-800">
                      {statisticsData.totalValue?.toFixed(2) || 0}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className="bg-green-50 text-primary-700"
                  >
                    <TrendingUp className="w-3 h-3 mr-1" />
                    {t("achievement.value")}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      {t("achievement.averageValue")}
                    </p>
                    <p className="text-2xl font-bold text-gray-800">
                      {statisticsData.averageValue?.toFixed(2) || 0}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className="bg-purple-50 text-purple-700"
                  >
                    <BarChart3 className="w-3 h-3 mr-1" />
                    {t("achievement.average")}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      {t("achievement.last30Days")}
                    </p>
                    <p className="text-2xl font-bold text-gray-800">
                      {statisticsData.last30DaysCount || 0}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className="bg-yellow-50 text-yellow-700"
                  >
                    <Calendar className="w-3 h-3 mr-1" />
                    {t("achievement.recent")}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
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
                placeholder={t("achievement.searchPlaceholder")}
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
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  {t("achievement.expectation")}
                </label>
                <Select
                  value={expectationFilter}
                  onValueChange={(value) => {
                    setExpectationFilter(value);
                    setPageIndex(0);
                  }}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue
                      placeholder={t("achievement.selectExpectation")}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {expectationOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Start Date Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  {t("achievement.startDate")}
                </label>
                <EthiopicDatePicker
                  selected={startDate}
                  onSelect={(date) => {
                    setStartDate(date);
                    setPageIndex(0);
                  }}
                  placeholder={t("achievement.selectStartDate")}
                />
              </div>

              {/* End Date Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  {t("achievement.endDate")}
                </label>
                <EthiopicDatePicker
                  selected={endDate}
                  onSelect={(date) => {
                    setEndDate(date);
                    setPageIndex(0);
                  }}
                  placeholder={t("achievement.selectEndDate")}
                />
              </div>

              <div className="flex items-end gap-2">
                <Button
                  variant="outline"
                  onClick={handleClearFilters}
                  className="w-full h-10"
                  disabled={
                    !searchTerm &&
                    expectationFilter === "all" &&
                    valueRangeFilter === "all" &&
                    !startDate &&
                    !endDate
                  }
                >
                  {t("common.clear")}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => refetch()}
                  disabled={isRefetching}
                  className="w-full h-10"
                >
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
          ) : achievements.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Target className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {t("achievement.noAchievementsFound")}
              </h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                {searchTerm ||
                expectationFilter !== "all" ||
                valueRangeFilter !== "all"
                  ? t("achievement.noResultsWithFilters")
                  : t("achievement.getStarted")}
              </p>
              {!searchTerm &&
                expectationFilter === "all" &&
                valueRangeFilter === "all" && (
                  <Button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="bg-primary hover:bg-primary-700"
                  >
                    <PlusCircle className="w-4 h-4 mr-2" />
                    {t("achievement.createFirstAchievement")}
                  </Button>
                )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <AdvancedTable
                columns={columns}
                data={achievements}
                tableName={t("achievement.title")}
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

      {/* Create Achievement Modal */}
      <AchievementForm
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => {
          setIsCreateModalOpen(false);
          refetch();
        }}
      />

      {/* Edit Achievement Modal */}
      {selectedAchievement && (
        <AchievementForm
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedAchievement(null);
          }}
          onSuccess={() => {
            setIsEditModalOpen(false);
            setSelectedAchievement(null);
            refetch();
          }}
          editData={selectedAchievement}
        />
      )}

      {/* Detail Achievement Modal */}
      {selectedAchievement && (
        <AchievementDetail
          achievement={selectedAchievement}
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedAchievement(null);
          }}
          onEdit={() => {
            setIsDetailModalOpen(false);
            setIsEditModalOpen(true);
          }}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("achievement.confirmDelete")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("achievement.deleteConfirmation")}
              <br />
              <span className="font-medium text-red-600">
                {t("achievement.deleteWarning")}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setSelectedAchievement(null);
              }}
              disabled={mutations.delete.isPending}
            >
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={mutations.delete.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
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
