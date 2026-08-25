import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import { StatusBadge } from "@/performance-management/utils/statusBadge";
import { useAuth } from "@/shared/context/AuthContext";
import { useUnitContext } from "@/shared/context/UnitContext";
import { useQueueList } from "@/queue-management/hooks/useQueue";
import { t } from "i18next";

export const ServiceQueuesPage = () => {
  const navigate = useNavigate();
  const { serviceId } = useParams<{ serviceId: string }>();
  const { user } = useAuth();

  const organizationId =
    user?.employee?.length && user.employee.length > 0
      ? user.employee[0].organizationId
      : undefined;

  const { data: queueData, isLoading } = useQueueList(organizationId ?? "");
  const unitContext = useUnitContext();
  const unitsQuery = unitContext?.getList(organizationId!, {
    take: 300,
    skip: 0,
  });
  const unitId = unitsQuery?.data?.data?.items?.[0]?.id;

  // Filter queues by serviceId if needed
  const allQueues = queueData?.data?.items || [];
  const filteredQueues = serviceId
    ? allQueues.filter((q: any) => q.serviceId === serviceId)
    : allQueues;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            <div
              className="absolute inset-0 w-20 h-20 border-4 border-transparent border-t-cyan-400 rounded-full animate-spin mx-auto mb-4"
              style={{ animationDelay: "-0.3s" }}></div>
          </div>
          <p className="text-blue-200 text-lg font-light animate-pulse">
            {t("queueManagement.loadingQueues", "Loading queues...")}
          </p>
        </div>
      </div>
    );
  }

  if (!filteredQueues || filteredQueues.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
        <Button
          onClick={() => navigate(-1)}
          variant="ghost"
          className="self-start mb-4 text-white hover:bg-white/10">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back
        </Button>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-500/20">
              <svg
                className="w-16 h-16 text-blue-400/60"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">
              {t("queueManagement.noActiveQueues", "No Active Queues")}
            </h3>
            <p className="text-blue-200/80 text-lg max-w-md">
              {t("queueManagement.noActiveQueuesMessage", "All clear! There are no active queues for this service at the moment.")}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const getServiceGradient = (serviceName: string) => {
    const gradients = {
      Passport: "from-orange-500 to-red-500",
      "ID Card": "from-green-500 to-emerald-500",
      "Driving License": "from-blue-500 to-cyan-500",
      Visa: "from-purple-500 to-pink-500",
      Registration: "from-indigo-500 to-blue-500",
      Consultation: "from-teal-500 to-green-500",
    };
    return (
      gradients[serviceName as keyof typeof gradients] ||
      "from-slate-600 to-gray-600"
    );
  };

  const getPositionGlow = (position: number) => {
    if (position === 1) return "shadow-lg shadow-green-500/30";
    if (position <= 3) return "shadow-lg shadow-blue-500/30";
    if (position <= 5) return "shadow-lg shadow-yellow-500/30";
    return "shadow-lg shadow-slate-500/20";
  };

  const getPositionSize = (position: number) => {
    if (position === 1) return "text-3xl";
    if (position <= 3) return "text-2xl";
    return "text-xl";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 sm:p-6">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Back Button */}
        <Button
          onClick={() => navigate(-1)}
          variant="ghost"
          className="mb-4 text-white hover:bg-white/10">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back
        </Button>

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent mb-4">
            {t("queueManagement.title", "Queue Management")}
          </h1>
          <p className="text-blue-200/80 text-lg max-w-2xl mx-auto">
            {t("queueManagement.realTimeMonitoring", "Real-time monitoring of all service queues with live updates")}
          </p>

          {/* Stats Bar */}
          <div className="flex flex-wrap justify-center gap-4 mt-8">
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-4 border border-white/10 min-w-[120px]">
              <div className="text-2xl font-bold text-white">
                {filteredQueues.length}
              </div>
              <div className="text-blue-300/80 text-sm">{t("queueManagement.totalQueues", "Total Queues")}</div>
            </div>
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-4 border border-white/10 min-w-[120px]">
              <div className="text-2xl font-bold text-green-400">
                {filteredQueues.filter((q: any) => q.position === 1).length}
              </div>
              <div className="text-blue-300/80 text-sm">{t("queueManagement.readyToServe", "Ready to Serve")}</div>
            </div>
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-4 border border-white/10 min-w-[120px]">
              <div className="text-2xl font-bold text-cyan-400">
                {
                  filteredQueues.filter((q: any) => q.status === "Waiting")
                    .length
                }
              </div>
              <div className="text-blue-300/80 text-sm">{t("queueManagement.waiting", "Waiting")}</div>
            </div>
          </div>
        </div>

        {/* Queue Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredQueues.map((q: any) => (
            <div
              key={q.id}
              className="group relative bg-white/5 backdrop-blur-lg rounded-3xl p-6 border border-white/10 hover:border-white/20 cursor-pointer transition-all duration-500 hover:scale-105 hover:rotate-1"
              onClick={() =>
                navigate(`/performance-management/queues/${q.id}`)
              }>
              {/* Animated Border Glow */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

              {/* Service Header with Gradient */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white truncate">
                  {q.service_name}
                </h2>
                <div
                  className={`w-3 h-3 rounded-full bg-gradient-to-r ${getServiceGradient(
                    q.service_name
                  )}`}></div>
              </div>

              {/* Queue Number with Floating Animation */}
              <div className="relative mb-4">
                <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative flex items-center justify-center">
                  <div className="relative">
                    <div className="w-20 h-20 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border border-white/10 flex items-center justify-center shadow-2xl">
                      <span className="text-xl font-bold text-white tracking-wider">
                        {q.queue_number}
                      </span>
                    </div>
                    {/* Floating dots */}
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-ping"></div>
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                </div>
              </div>

              {/* Position with Glow Effect */}
              <div
                className={`text-center mb-4 py-3 px-4 rounded-2xl bg-gradient-to-r ${getServiceGradient(
                  q.service_name
                )} ${getPositionGlow(q.position)} ${getPositionSize(
                  q.position
                )} font-black text-white transition-all duration-300`}>
                #{q.position}
              </div>

              {/* Status Badge */}
              <div className="flex justify-center">
                <div className="transform group-hover:scale-110 transition-transform duration-300">
                  <StatusBadge status={q.status} />
                </div>
              </div>

              {/* Hover Effect Line */}
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-1 bg-gradient-to-r from-blue-400 to-cyan-400 group-hover:w-3/4 transition-all duration-500 rounded-full"></div>

              {/* Sparkle Effect */}
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
