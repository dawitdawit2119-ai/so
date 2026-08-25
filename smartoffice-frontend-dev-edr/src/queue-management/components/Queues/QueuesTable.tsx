import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getQueueList } from "@/queue-management/services/api/queueService";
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
import { Badge } from "@/shared/common/ui/badge";
import { useLocalizedName } from "@/shared/common/localizedName";
import { Queue } from "@/queue-management/types/queueTypes";

interface QueuesTableProps {
  unitId: string;
}

export const QueuesTable: React.FC<QueuesTableProps> = ({ unitId }) => {
  const localizedName = useLocalizedName();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["queues-list", unitId],
    queryFn: async () => {
      const response = await getQueueList(unitId);
      return response.data;
    },
    enabled: !!unitId,
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
            <span className="ml-3 text-gray-600">Loading queues...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="text-center text-red-600">
            Error loading queues: {(error as any)?.message || "Unknown error"}
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl font-bold">
          Queue List
          <Badge variant="secondary" className="ml-3">
            {data?.count || 0} Total
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">Position</TableHead>
                <TableHead>Customer Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead>Updated At</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.items && data.items.length > 0 ? (
                data.items.map((queue: Queue) => (
                  <TableRow key={queue.id}>
                    <TableCell className="font-bold text-blue-600">
                      #{queue.positionInQueue}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {localizedName(queue.customerName)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {queue.customerName.en !== queue.customerName.am &&
                            queue.customerName.am}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{queue.customerPhone}</TableCell>
                    <TableCell>
                      {queue.serviceCategoryName
                        ? localizedName(queue.serviceCategoryName)
                        : "N/A"}
                    </TableCell>
                    <TableCell>{formatDate(queue.date)}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{formatDate(queue.createdAt)}</div>
                        <div className="text-gray-500">
                          {formatTime(queue.createdAt)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {queue.updatedAt ? (
                        <div className="text-sm">
                          <div>{formatDate(queue.updatedAt)}</div>
                          <div className="text-gray-500">
                            {formatTime(queue.updatedAt)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-8 text-gray-500">
                    No queues found for this unit
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};
