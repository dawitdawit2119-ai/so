import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import { Card, CardContent } from "@/shared/common/ui/card";
import { useAuth } from "@/shared/context/AuthContext";
import { useServiceCategoryList } from "@/performance-management/hooks/useServiceCategory";
import { useLocalizedName } from "@/shared/common/localizedName";
import { TopBar } from "@/layout/TopBar";

export const ServiceCategoryViewPage = () => {
  const navigate = useNavigate();
  const localizedName = useLocalizedName();
  const { user } = useAuth();

  const organizationId =
    user?.employee?.length && user.employee.length > 0
      ? user.employee[0].organizationId
      : undefined;

  const { data: serviceCategoryList, isLoading } = useServiceCategoryList(
    organizationId ?? ""
  );

  if (isLoading) {
    return (
      <>
        <TopBar />
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6 pt-20 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading service categories...</p>
          </div>
        </div>
      </>
    );
  }

  const categories = serviceCategoryList?.data?.items || [];

  return (
    <>
      <TopBar />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6 pt-20">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center mb-8">
            <Button
              onClick={() => navigate("/queues-registration")}
              variant="ghost"
              className="mr-4 hover:bg-white/50"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
                Service Categories
              </h1>
              <p className="text-gray-600 text-lg">
                View all available service categories
              </p>
            </div>
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category: any, index: number) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card
                  className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
                  onClick={() =>
                    navigate(
                      `/queues-registration/service-categories/${category.id}/services`
                    )
                  }
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center">
                        <span className="text-2xl">🏷️</span>
                      </div>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {category.slug}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {localizedName(category.name)}
                    </h3>

                    <p className="text-gray-600 text-sm mb-4">
                      {localizedName(category.description)}
                    </p>

                    <div className="border-t border-gray-200 pt-4 space-y-2">
                      {category.servicesCount !== undefined && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Services:</span>
                          <span className="text-blue-600 font-bold">
                            {category.servicesCount} services
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Created:</span>
                        <span className="text-gray-900 font-medium">
                          {new Date(category.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {category.updatedAt && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Updated:</span>
                          <span className="text-gray-900 font-medium">
                            {new Date(category.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Empty State */}
          {categories.length === 0 && (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">🏷️</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-700 mb-2">
                No Service Categories
              </h3>
              <p className="text-gray-600 mb-6">
                There are no service categories available at the moment
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
