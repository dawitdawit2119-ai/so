import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/shared/common/ui/card";
import { Button } from "@/shared/common/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/common/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/common/ui/table";
import { DataTablePagination } from "@/shared/common/ui/table/DataTablePagination";
import { useAuth } from "@/shared/context/AuthContext";
import { useUnitContext } from "@/shared/context/UnitContext";
import { useServiceCategoryList } from "@/performance-management/hooks/useServiceCategory";
import {
  useQueueList,
  useQueueMutations,
} from "@/queue-management/hooks/useQueue";
import { FeedbackDto } from "@/queue-management/services/api/queueService";
import { Queue } from "@/queue-management/types/queueTypes";
import { FeedbackDialog } from "./FeedbackDialog";
import { useLocalizedName } from "@/shared/common/localizedName";
import { TopBar } from "@/layout/TopBar";
import {
  Calendar,
  Play,
  Square,
  RefreshCw,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Activity,
  Phone,
  BarChart3,
  Zap,
} from "lucide-react";
import { t } from "i18next";
import { Badge } from "@/shared/common/ui/badge";

const PAGE_SIZE = 10;

export const QueuesRegistration = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const localizedName = useLocalizedName();
  const [activeTab, setActiveTab] = useState("queued");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [completedDate, setCompletedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  // Pagination states for each tab
  const [queuedPage, setQueuedPage] = useState(0);
  const [calledPage, setCalledPage] = useState(0);
  const [inServicePage, setInServicePage] = useState(0);

  const [completedPage, setCompletedPage] = useState(0);
  const [feedbackQueueId, setFeedbackQueueId] = useState<string | null>(null);

  const organizationId =
    user?.employee?.length && user.employee.length > 0
      ? user.employee[0].organizationId
      : undefined;

  const unitContext = useUnitContext();
  const unitsQuery = unitContext?.getList(organizationId!, {
    take: 300,
    skip: 0,
  });
  const unitId = unitsQuery?.data?.data?.items?.[0]?.id;

  // Fetch service categories
  const { data: serviceCategoryList } = useServiceCategoryList(
    organizationId ?? ""
  );

  // Fetch queues with different statuses
  const { data: queuedData } = useQueueList(unitId ?? "", {
    status: "queued",
    date: selectedDate,
    skip: queuedPage * PAGE_SIZE,
    take: PAGE_SIZE,
  });
  const {
    data: calledQueuesData,
    refetch: refetchCalled,
    isLoading: isCalledLoading,
  } = useQueueList(unitId ?? "", {
    status: "called",
    skip: calledPage * PAGE_SIZE,
    take: PAGE_SIZE,
  });
  const { data: inServiceQueuesData, refetch: refetchInService } = useQueueList(
    unitId ?? "",
    {
      status: "started",
      skip: inServicePage * PAGE_SIZE,
      take: PAGE_SIZE,
    }
  );
  const { data: completedQueuesData, refetch: refetchCompleted } = useQueueList(
    unitId ?? "",
    {
      status: "ended",
      date: completedDate,
      skip: completedPage * PAGE_SIZE,
      take: PAGE_SIZE,
    }
  );

  const queuedQueues = queuedData?.data?.items || [];
  const queuedCount = queuedData?.data?.count || 0;
  const calledQueues = calledQueuesData?.data?.items || [];
  const calledCount = calledQueuesData?.data?.count || 0;
  const inServiceQueues = inServiceQueuesData?.data?.items || [];
  const inServiceCount = inServiceQueuesData?.data?.count || 0;
  const completedQueues = completedQueuesData?.data?.items || [];
  const completedCount = completedQueuesData?.data?.count || 0;

  const { start, end, feedback } = useQueueMutations();

  // Ref to hold the promise of the ending queue execution ID
  const queueExecutionPromiseRef = useRef<Promise<string> | null>(null);

  // Effect to refetch called users when switching to called tab
  useEffect(() => {
    if (activeTab === "called" && unitId) {
      refetchCalled();
    }
  }, [activeTab, unitId, refetchCalled]);

  // Auto-refresh called users every 30 seconds when on called tab
  useEffect(() => {
    if (activeTab === "called" && unitId) {
      const interval = setInterval(() => {
        refetchCalled();
      }, 30000); // 30 seconds

      return () => clearInterval(interval);
    }
  }, [activeTab, unitId, refetchCalled]);

  // Auto-refresh in-service queues every 30 seconds
  useEffect(() => {
    if (activeTab === "in-service" && unitId) {
      const interval = setInterval(() => {
        refetchInService();
      }, 30000); // 30 seconds

      return () => clearInterval(interval);
    }
  }, [activeTab, unitId, refetchInService]);

  const handleEndClick = (queue: Queue) => {
    // 1. Open the feedback dialog immediately
    // use queue.id as a temporary placeholder if executionId is missing,
    // but the real ID will be resolved from the promise before submission
    setFeedbackQueueId(queue.executionId || queue.id);

    // 2. Trigger the end queue mutation immediately and store the promise
    const endPromise = end
      .mutateAsync(queue.id)
      .then((response) => {
        // Extract the real executionId from the response
        // Adjust these paths based on your actual API response structure
        const executionId =
          response?.data?.executionId || response?.data?.id || queue.id;

        // Immediately refresh the relevant tabs after ending
        refetchInService();
        refetchCompleted();

        return executionId;
      })
      .catch((err) => {
        console.error("Failed to end queue:", err);
        throw err;
      });

    queueExecutionPromiseRef.current = endPromise;
  };

  const handleFeedbackSubmit = async (data: FeedbackDto) => {
    try {
      let executionId = data.executionId;

      // If we have a pending end operation, wait for it to get the confirmed execution ID
      if (queueExecutionPromiseRef.current) {
        try {
          executionId = await queueExecutionPromiseRef.current;
        } catch (e) {
          // If ending failed, we probably shouldn't submit feedback, or we log it
          console.error(
            "Cannot submit feedback because ending queue failed",
            e
          );
          return;
        }
      }

      // Only submit feedback here using the resolved executionId
      feedback.mutate(
        {
          ...data,
          executionId: executionId,
        },
        {
          onSuccess: () => {
            setFeedbackQueueId(null);
            queueExecutionPromiseRef.current = null;
            // Refresh completed queues after feedback submission
            refetchCompleted();
          },
        }
      );
    } catch (error) {
      console.error("Error in feedback submission flow", error);
    }
  };

  return (
    <>
      <TopBar />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6 pt-20">
        <div className="max-w-7xl mx-auto">
          {/* Enhanced Header */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                <Activity className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-cyan-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                  {t(
                    "queueManagement.activeCallManagement",
                    "Active Call Management"
                  )}
                </h1>
                <p className="text-gray-600 text-lg flex items-center gap-2">
                  <Zap className="w-5 h-5 text-blue-500" />
                  {t(
                    "queueManagement.manageActiveQueues",
                    "Manage and monitor active queue calls in real-time"
                  )}
                </p>
              </div>
            </div>

            {/* Real-time Status Indicator */}
            <div className="flex items-center gap-4 mt-4 lg:mt-0">
              <div className="flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm font-medium text-gray-700">
                  {t("queueManagement.realTimeUpdates", "Real-time Updates")}
                </span>
              </div>
            </div>
          </div>

          {/* Enhanced Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <Card
              className="bg-white/90 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer group"
              onClick={() => setActiveTab("queued")}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium mb-1">
                      {t("queueManagement.queued", "Queued")}
                    </p>
                    <p className="text-3xl font-bold text-blue-600 mb-1">
                      {queuedCount}
                    </p>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500">
                        {t(
                          "queueManagement.waitingForService",
                          "Waiting for Service"
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                    <Users className="w-6 h-6 text-blue-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card
              className="bg-white/90 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer group"
              onClick={() => setActiveTab("called")}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium mb-1">
                      {t("queueManagement.called", "Called Users")}
                    </p>
                    <p className="text-3xl font-bold text-yellow-600 mb-1">
                      {calledCount}
                    </p>
                    <div className="flex items-center gap-1">
                      <Phone className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500">
                        {t(
                          "queueManagement.callInProgress",
                          "Call in Progress"
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-yellow-500/10 rounded-2xl flex items-center justify-center group-hover:bg-yellow-500/20 transition-colors">
                    <AlertCircle className="w-6 h-6 text-yellow-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card
              className="bg-white/90 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer group"
              onClick={() => setActiveTab("in-service")}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium mb-1">
                      {t("queueManagement.inService", "In Service")}
                    </p>
                    <p className="text-3xl font-bold text-purple-600 mb-1">
                      {inServiceCount}
                    </p>
                    <div className="flex items-center gap-1">
                      <Activity className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500">
                        {t(
                          "queueManagement.currentlyServing",
                          "Currently Serving"
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
                    <Zap className="w-6 h-6 text-purple-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card
              className="bg-white/90 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer group"
              onClick={() => setActiveTab("completed")}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium mb-1">
                      {t("queueManagement.completed", "Completed")}
                    </p>
                    <p className="text-3xl font-bold text-green-600 mb-1">
                      {completedCount}
                    </p>
                    <div className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500">
                        {t(
                          "queueManagement.serviceCompleted",
                          "Service Completed"
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-green-500/10 rounded-2xl flex items-center justify-center group-hover:bg-green-500/20 transition-colors">
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card
              className="bg-white/90 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer group"
              onClick={() =>
                navigate("/queues-registration/service-categories")
              }
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium mb-1">
                      {t(
                        "queueManagement.serviceCategories",
                        "Service Categories"
                      )}
                    </p>
                    <p className="text-3xl font-bold text-cyan-600 mb-1">
                      {serviceCategoryList?.data?.items?.length || 0}
                    </p>
                    <div className="flex items-center gap-1">
                      <BarChart3 className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500">
                        {t("queueManagement.totalActive", "Total Active")}
                      </span>
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-cyan-500/10 rounded-2xl flex items-center justify-center group-hover:bg-cyan-500/20 transition-colors">
                    <TrendingUp className="w-6 h-6 text-cyan-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Tabs Section */}
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-4 mb-6 bg-white/80 backdrop-blur-sm p-1 rounded-2xl shadow-lg">
              <TabsTrigger
                value="queued"
                className="data-[state=active]:bg-blue-500 data-[state=active]:text-white rounded-xl font-medium transition-all duration-200"
              >
                <Users className="w-4 h-4 mr-2" />
                {t("queueManagement.queued", "Queued")}
                <Badge
                  variant="secondary"
                  className="ml-2 bg-blue-100 text-blue-700"
                >
                  {queuedCount}
                </Badge>
              </TabsTrigger>
              <TabsTrigger
                value="called"
                className="data-[state=active]:bg-yellow-500 data-[state=active]:text-white rounded-xl font-medium transition-all duration-200"
              >
                <Phone className="w-4 h-4 mr-2" />
                {t("queueManagement.called", "Called Users")}
                <Badge
                  variant="secondary"
                  className="ml-2 bg-yellow-100 text-yellow-700"
                >
                  {calledCount}
                </Badge>
              </TabsTrigger>
              <TabsTrigger
                value="in-service"
                className="data-[state=active]:bg-purple-500 data-[state=active]:text-white rounded-xl font-medium transition-all duration-200"
              >
                <Zap className="w-4 h-4 mr-2" />
                {t("queueManagement.inService", "In Service")}
                <Badge
                  variant="secondary"
                  className="ml-2 bg-purple-100 text-purple-700"
                >
                  {inServiceCount}
                </Badge>
              </TabsTrigger>
              <TabsTrigger
                value="completed"
                className="data-[state=active]:bg-green-500 data-[state=active]:text-white rounded-xl font-medium transition-all duration-200"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                {t("queueManagement.completed", "Completed")}
                <Badge
                  variant="secondary"
                  className="ml-2 bg-green-100 text-green-700"
                >
                  {completedCount}
                </Badge>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="queued">
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardContent className="p-0">
                  <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-6 text-white">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                          <Users className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold">
                            {t("queueManagement.queuedUsers", "Queued Users")}
                          </h3>
                          <p className="text-blue-100">
                            {t(
                              "queueManagement.waitingForService",
                              "Waiting for Service"
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-3xl font-bold">
                            {queuedCount}
                          </div>
                          <div className="text-sm text-blue-100">
                            {t("queueManagement.totalActive", "Total Active")}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 bg-white/20 rounded-lg px-3 py-2">
                          <Calendar className="w-4 h-4" />
                          <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="bg-transparent text-white placeholder-blue-200 border-none outline-none text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    {queuedQueues.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Users className="w-12 h-12 text-blue-300" />
                        </div>
                        <h4 className="text-xl font-semibold text-gray-700 mb-2">
                          {t(
                            "queueManagement.noActiveQueues",
                            "No Active Queues"
                          )}
                        </h4>
                        <p className="text-gray-500">
                          {t(
                            "queueManagement.noQueuedUsers",
                            "No queued users at the moment"
                          )}
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="overflow-hidden rounded-xl border border-gray-100">
                          <Table>
                            <TableHeader className="bg-gray-50">
                              <TableRow>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.position", "Position")}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t(
                                    "queueManagement.customerName",
                                    "Customer Name"
                                  )}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.service", "Service")}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.date", "Date")}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.status", "Status")}
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {queuedQueues.map(
                                (queue: Queue, index: number) => (
                                  <TableRow
                                    key={queue.id}
                                    className="hover:bg-blue-50/50 transition-colors"
                                  >
                                    <TableCell>
                                      <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                                          {queue.positionInQueue}
                                        </div>
                                        {index === 0 && (
                                          <Badge
                                            variant="secondary"
                                            className="bg-blue-100 text-blue-700"
                                          >
                                            {t(
                                              "queueManagement.nextInLine",
                                              "Next in Line"
                                            )}
                                          </Badge>
                                        )}
                                      </div>
                                    </TableCell>
                                    <TableCell className="font-medium">
                                      {queue.queueGroup?.customerName
                                        ? localizedName(
                                            queue.queueGroup.customerName
                                          )
                                        : "N/A"}
                                    </TableCell>
                                    <TableCell>
                                      <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                                        {queue.service?.name
                                          ? localizedName(queue.service.name)
                                          : "N/A"}
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <div className="flex items-center gap-2 text-gray-600">
                                        <Calendar className="w-4 h-4" />
                                        {new Date(
                                          queue.date
                                        ).toLocaleDateString()}
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">
                                        <Clock className="w-3 h-3 mr-1" />
                                        {t("queueManagement.queued", "Queued")}
                                      </Badge>
                                    </TableCell>
                                  </TableRow>
                                )
                              )}
                            </TableBody>
                          </Table>
                        </div>
                        <div className="mt-6">
                          <DataTablePagination
                            pageIndex={queuedPage}
                            itemCount={queuedCount}
                            onPageChange={setQueuedPage}
                            nextFunction={() => {}}
                            prevFunction={() => {}}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="called">
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardContent className="p-0">
                  <div className="bg-gradient-to-r from-yellow-500 to-orange-500 p-6 text-white">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                          <Phone className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold">
                            {t("queueManagement.calledUsers", "Called Users")}
                          </h3>
                          <p className="text-yellow-100">
                            {t(
                              "queueManagement.callInProgress",
                              "Call in Progress"
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-3xl font-bold">
                            {calledCount}
                          </div>
                          <div className="text-sm text-yellow-100">
                            {t(
                              "queueManagement.readyToServe",
                              "Ready to Serve"
                            )}
                          </div>
                        </div>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            refetchCalled();
                          }}
                          disabled={isCalledLoading}
                          className="bg-white/20 hover:bg-white/30 text-white border-white/30 gap-2"
                        >
                          <RefreshCw
                            className={`w-4 h-4 ${
                              isCalledLoading ? "animate-spin" : ""
                            }`}
                          />
                          {t("queueManagement.refresh", "Refresh")}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    {isCalledLoading ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <RefreshCw className="w-8 h-8 text-yellow-500 animate-spin" />
                        </div>
                        <h4 className="text-xl font-semibold text-gray-700 mb-2">
                          {t(
                            "queueManagement.loading",
                            "Loading called users..."
                          )}
                        </h4>
                        <p className="text-gray-500">
                          {t("queueManagement.pleaseWait", "Please wait...")}
                        </p>
                      </div>
                    ) : calledQueues.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-24 h-24 bg-yellow-50 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Phone className="w-12 h-12 text-yellow-300" />
                        </div>
                        <h4 className="text-xl font-semibold text-gray-700 mb-2">
                          {t(
                            "queueManagement.noActiveQueues",
                            "No Active Queues"
                          )}
                        </h4>
                        <p className="text-gray-500">
                          {t(
                            "queueManagement.noCalledUsers",
                            "No called users at the moment"
                          )}
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="overflow-hidden rounded-xl border border-gray-100">
                          <Table>
                            <TableHeader className="bg-gray-50">
                              <TableRow>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.position", "Position")}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t(
                                    "queueManagement.customerName",
                                    "Customer Name"
                                  )}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.service", "Service")}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.date", "Date")}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.status", "Status")}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.action", "Action")}
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {calledQueues.map((queue: Queue) => (
                                <TableRow
                                  key={queue.id}
                                  className="hover:bg-yellow-50/50 transition-colors"
                                >
                                  <TableCell>
                                    <div className="w-8 h-8 bg-yellow-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                                      {queue.positionInQueue}
                                    </div>
                                  </TableCell>
                                  <TableCell className="font-medium">
                                    {queue.queueGroup?.customerName
                                      ? localizedName(
                                          queue.queueGroup.customerName
                                        )
                                      : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                                      {queue.service?.name
                                        ? localizedName(queue.service.name)
                                        : "N/A"}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2 text-gray-600">
                                      <Calendar className="w-4 h-4" />
                                      {new Date(
                                        queue.date
                                      ).toLocaleDateString()}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">
                                      <AlertCircle className="w-3 h-3 mr-1" />
                                      {t("queueManagement.called", "Called")}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <Button
                                      size="sm"
                                      onClick={() => {
                                        start.mutate(queue.id, {
                                          onSuccess: () => {
                                            refetchCalled();
                                            refetchInService();
                                          },
                                        });
                                      }}
                                      disabled={start.isPending}
                                      className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-lg hover:shadow-xl transition-all duration-200"
                                    >
                                      <Play className="w-4 h-4 mr-1" />
                                      {start.isPending
                                        ? t(
                                            "queueManagement.starting",
                                            "Starting..."
                                          )
                                        : t("queueManagement.start", "Start")}
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                        <div className="mt-6">
                          <DataTablePagination
                            pageIndex={calledPage}
                            itemCount={calledCount}
                            onPageChange={setCalledPage}
                            nextFunction={() => {}}
                            prevFunction={() => {}}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="in-service">
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardContent className="p-0">
                  <div className="bg-gradient-to-r from-purple-500 to-indigo-500 p-6 text-white">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                          <Zap className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold">
                            {t("queueManagement.inService", "In Service")}
                          </h3>
                          <p className="text-purple-100">
                            {t(
                              "queueManagement.currentlyServing",
                              "Currently Serving"
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-bold">
                          {inServiceCount}
                        </div>
                        <div className="text-sm text-purple-100">
                          {t("queueManagement.totalActive", "Total Active")}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    {inServiceQueues.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-24 h-24 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Zap className="w-12 h-12 text-purple-300" />
                        </div>
                        <h4 className="text-xl font-semibold text-gray-700 mb-2">
                          {t(
                            "queueManagement.noActiveQueues",
                            "No Active Queues"
                          )}
                        </h4>
                        <p className="text-gray-500">
                          {t(
                            "queueManagement.noInServiceQueues",
                            "No queues in service at the moment"
                          )}
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="overflow-hidden rounded-xl border border-gray-100">
                          <Table>
                            <TableHeader className="bg-gray-50">
                              <TableRow>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.position", "Position")}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t(
                                    "queueManagement.customerName",
                                    "Customer Name"
                                  )}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.service", "Service")}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.date", "Date")}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.status", "Status")}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.action", "Action")}
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {inServiceQueues.map((queue: Queue) => (
                                <TableRow
                                  key={queue.id}
                                  className="hover:bg-purple-50/50 transition-colors"
                                >
                                  <TableCell>
                                    <div className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                                      {queue.positionInQueue}
                                    </div>
                                  </TableCell>
                                  <TableCell className="font-medium">
                                    {queue.queueGroup?.customerName
                                      ? localizedName(
                                          queue.queueGroup.customerName
                                        )
                                      : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                                      {queue.service?.name
                                        ? localizedName(queue.service.name)
                                        : "N/A"}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2 text-gray-600">
                                      <Calendar className="w-4 h-4" />
                                      {new Date(
                                        queue.date
                                      ).toLocaleDateString()}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-200">
                                      <Activity className="w-3 h-3 mr-1" />
                                      {t(
                                        "queueManagement.inService",
                                        "In Service"
                                      )}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <Button
                                      size="sm"
                                      onClick={() => handleEndClick(queue)}
                                      className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                                    >
                                      <Square className="w-4 h-4 mr-1 fill-current" />
                                      {t("queueManagement.end", "End")}
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                        <div className="mt-6">
                          <DataTablePagination
                            pageIndex={inServicePage}
                            itemCount={inServiceCount}
                            onPageChange={setInServicePage}
                            nextFunction={() => {}}
                            prevFunction={() => {}}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="completed">
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardContent className="p-0">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-6 text-white">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                          <CheckCircle className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold">
                            {t(
                              "queueManagement.completedQueues",
                              "Completed Queues"
                            )}
                          </h3>
                          <p className="text-green-100">
                            {t(
                              "queueManagement.serviceCompleted",
                              "Service Completed"
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-3xl font-bold">
                            {completedCount}
                          </div>
                          <div className="text-sm text-green-100">
                            {t(
                              "queueManagement.totalServed",
                              "Total Served Today"
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 bg-white/20 rounded-lg px-3 py-2">
                          <Calendar className="w-4 h-4" />
                          <input
                            type="date"
                            value={completedDate}
                            onChange={(e) => setCompletedDate(e.target.value)}
                            className="bg-transparent text-white placeholder-green-200 border-none outline-none text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    {completedQueues.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                          <CheckCircle className="w-12 h-12 text-green-300" />
                        </div>
                        <h4 className="text-xl font-semibold text-gray-700 mb-2">
                          {t(
                            "queueManagement.noActiveQueues",
                            "No Active Queues"
                          )}
                        </h4>
                        <p className="text-gray-500">
                          {t(
                            "queueManagement.noCompletedQueues",
                            "No completed queues at the moment"
                          )}
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="overflow-hidden rounded-xl border border-gray-100">
                          <Table>
                            <TableHeader className="bg-gray-50">
                              <TableRow>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.position", "Position")}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t(
                                    "queueManagement.customerName",
                                    "Customer Name"
                                  )}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.service", "Service")}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.date", "Date")}
                                </TableHead>
                                <TableHead className="font-semibold text-gray-700">
                                  {t("queueManagement.status", "Status")}
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {completedQueues.map((queue: Queue) => (
                                <TableRow
                                  key={queue.id}
                                  className="hover:bg-green-50/50 transition-colors"
                                >
                                  <TableCell>
                                    <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                                      {queue.positionInQueue}
                                    </div>
                                  </TableCell>
                                  <TableCell className="font-medium">
                                    {queue.queueGroup?.customerName
                                      ? localizedName(
                                          queue.queueGroup.customerName
                                        )
                                      : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                      {queue.service?.name
                                        ? localizedName(queue.service.name)
                                        : "N/A"}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2 text-gray-600">
                                      <Calendar className="w-4 h-4" />
                                      {new Date(
                                        queue.date
                                      ).toLocaleDateString()}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
                                      <CheckCircle className="w-3 h-3 mr-1" />
                                      {t(
                                        "queueManagement.completed",
                                        "Completed"
                                      )}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                        <div className="mt-6">
                          <DataTablePagination
                            pageIndex={completedPage}
                            itemCount={completedCount}
                            onPageChange={setCompletedPage}
                            nextFunction={() => {}}
                            prevFunction={() => {}}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <FeedbackDialog
        open={!!feedbackQueueId}
        onClose={() => setFeedbackQueueId(null)}
        onSubmit={handleFeedbackSubmit}
        executionId={feedbackQueueId || ""}
        isSubmitting={feedback.isPending}
      />
    </>
  );
};
