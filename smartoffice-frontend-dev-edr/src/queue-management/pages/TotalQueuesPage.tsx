import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/common/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Input } from "@/shared/common/ui/input";
import { useAuth } from "@/shared/context/AuthContext";
import { useUnitContext } from "@/shared/context/UnitContext";
import { useQueueList } from "@/queue-management/hooks/useQueue";
import { useLocalizedName } from "@/shared/common/localizedName";

export const TotalQueuesPage = () => {
  const navigate = useNavigate();
  const localizedName = useLocalizedName();
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const itemsPerPage = 10;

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

  const { data: queueData, isLoading } = useQueueList(unitId ?? "", {
    skip: (currentPage - 1) * itemsPerPage,
    take: itemsPerPage,
    date: selectedDate,
  });

  const queues = queueData?.data?.items || [];
  const totalCount = queueData?.data?.count || 0;
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  const handlePageClick = (page: number) => {
    setCurrentPage(page);
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading queues...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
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
              All Queues
            </h1>
            <p className="text-gray-600 text-lg">
              Total of {totalCount} queue{totalCount !== 1 ? "s" : ""}{" "}
              registered
            </p>
          </div>
        </div>

        {/* Table Card */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl font-bold text-gray-900">
                Queue List
              </CardTitle>
              <div className="flex items-center gap-3">
                <Filter className="w-5 h-5 text-gray-500" />
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-gray-500" />
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-48"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {queues.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">📋</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-700 mb-2">
                  No Queues Found
                </h3>
                <p className="text-gray-600 mb-6">
                  There are no queues registered yet
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="font-bold">Position</TableHead>
                      <TableHead className="font-bold">Customer Name</TableHead>
                      <TableHead className="font-bold">Service</TableHead>
                      <TableHead className="font-bold">Date</TableHead>
                      <TableHead className="font-bold">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {queues.map((queue: any) => (
                      <TableRow
                        key={queue.id}
                        className="hover:bg-blue-50/50 transition-colors"
                      >
                        <TableCell className="font-bold text-blue-600 text-lg">
                          #{queue.positionInQueue}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium text-gray-900">
                              {queue.queueGroup?.customerName
                                ? localizedName(queue.queueGroup.customerName)
                                : "N/A"}
                            </div>
                            {queue.queueGroup?.customerName &&
                              queue.queueGroup.customerName.en !==
                                queue.queueGroup.customerName.am && (
                                <div className="text-xs text-gray-500">
                                  {queue.queueGroup.customerName.en ===
                                  localizedName(queue.queueGroup.customerName)
                                    ? queue.queueGroup.customerName.am
                                    : queue.queueGroup.customerName.en}
                                </div>
                              )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-gray-900">
                            {queue.service?.name
                              ? localizedName(queue.service.name)
                              : "N/A"}
                          </div>
                          {queue.service?.name &&
                            queue.service.name.en !== queue.service.name.am && (
                              <div className="text-xs text-gray-500">
                                {queue.service.name.en ===
                                localizedName(queue.service.name)
                                  ? queue.service.name.am
                                  : queue.service.name.en}
                              </div>
                            )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-900">
                              {new Date(queue.date).toLocaleDateString()}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              queue.status === "queued"
                                ? "bg-blue-100 text-blue-800"
                                : queue.status === "in-progress"
                                ? "bg-yellow-100 text-yellow-800"
                                : queue.status === "completed"
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {queue.status || "queued"}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {/* Pagination */}
            {queues.length > 0 && totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, totalCount)} of{" "}
                  {totalCount} queues
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePreviousPage}
                    disabled={currentPage === 1}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>

                  {getPageNumbers().map((page, index) => (
                    <Button
                      key={index}
                      variant={page === currentPage ? "default" : "outline"}
                      size="sm"
                      onClick={() =>
                        typeof page === "number" && handlePageClick(page)
                      }
                      disabled={typeof page === "string"}
                      className={`h-8 w-8 p-0 ${
                        page === currentPage
                          ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white"
                          : ""
                      }`}
                    >
                      {page}
                    </Button>
                  ))}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
