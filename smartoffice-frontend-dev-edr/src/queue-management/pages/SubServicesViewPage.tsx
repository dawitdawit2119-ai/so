import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import { Card, CardContent } from "@/shared/common/ui/card";
import { useAuth } from "@/shared/context/AuthContext";
import {
  useServiceList,
  useService,
} from "@/performance-management/hooks/useServiceHook";
import { useLocalizedName } from "@/shared/common/localizedName";

export const SubServicesViewPage = () => {
  const navigate = useNavigate();
  const { serviceId } = useParams<{ serviceId: string }>();
  const localizedName = useLocalizedName();
  const { user } = useAuth();

  const organizationId =
    user?.employee?.length && user.employee.length > 0
      ? user.employee[0].organizationId
      : undefined;

  // Fetch parent service details
  const { data: parentServiceData } = useService(serviceId ?? "");
  const parentService = parentServiceData?.data;

  // Fetch child services
  const { data: serviceList, isLoading } = useServiceList(
    organizationId ?? "",
    undefined,
    serviceId // Filter by parent service ID
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading sub-services...</p>
        </div>
      </div>
    );
  }

  const services = serviceList?.data?.items || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Button
            onClick={() => navigate(-1)}
            variant="ghost"
            className="mr-4 hover:bg-white/50"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              Sub-Services
            </h1>
            {parentService && (
              <p className="text-gray-600 text-lg">
                Under: {localizedName(parentService.name)}
              </p>
            )}
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service: any, index: number) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
                      <span className="text-2xl">⚡</span>
                    </div>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {service.prefix}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {localizedName(service.name)}
                  </h3>

                  <p className="text-gray-600 text-sm mb-4">
                    {localizedName(service.description)}
                  </p>

                  <div className="border-t border-gray-200 pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Estimated Time:</span>
                      <span className="text-gray-900 font-medium">
                        {service.estimatedTime} {service.estimatedTimeUnit}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 flex gap-2">
                    <Button
                      onClick={() =>
                        navigate(
                          `/queues-registration/services/${service.id}/create-queue`
                        )
                      }
                      className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white"
                    >
                      Add to Queue
                    </Button>
                    <Button
                      onClick={() =>
                        navigate(
                          `/queues-registration/services/${service.id}/queues`
                        )
                      }
                      variant="outline"
                      className="flex-1"
                    >
                      View Queues
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {services.length === 0 && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">⚡</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-700 mb-2">
              No Sub-Services Available
            </h3>
            <p className="text-gray-600 mb-6">
              There are no sub-services under this service at the moment
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
