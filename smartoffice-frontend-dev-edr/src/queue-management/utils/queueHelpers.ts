/**
 * Generate a queue number with TMA format
 * Format: Q-YYYYMMDD-XXX (e.g., Q-20251124-001)
 */
export const generateQueueNumber = (position: number): string => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const positionStr = String(position).padStart(3, "0");

  return `Q-${year}${month}${day}-${positionStr}`;
};

/**
 * Format time duration in minutes and seconds
 */
export const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

/**
 * Calculate elapsed time between two dates
 */
export const calculateElapsedTime = (
  startDate: string | Date,
  endDate?: string | Date
): number => {
  const start = new Date(startDate).getTime();
  const end = endDate ? new Date(endDate).getTime() : Date.now();
  return Math.floor((end - start) / 1000); // Return seconds
};

/**
 * Get status badge color configuration
 */
export const getStatusBadgeConfig = (
  status: string
): {
  color: string;
  bg: string;
  border: string;
} => {
  const statusMap: Record<
    string,
    { color: string; bg: string; border: string }
  > = {
    Waiting: {
      color: "text-yellow-700",
      bg: "bg-yellow-500/10",
      border: "border-yellow-500/20",
    },
    Assigned: {
      color: "text-blue-700",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
    },
    "In Service": {
      color: "text-purple-700",
      bg: "bg-purple-500/10",
      border: "border-purple-500/20",
    },
    Completed: {
      color: "text-green-700",
      bg: "bg-green-500/10",
      border: "border-green-500/20",
    },
    Cancelled: {
      color: "text-red-700",
      bg: "bg-red-500/10",
      border: "border-red-500/20",
    },
    Started: {
      color: "text-purple-700",
      bg: "bg-purple-500/10",
      border: "border-purple-500/20",
    },
    Stopped: {
      color: "text-orange-700",
      bg: "bg-orange-500/10",
      border: "border-orange-500/20",
    },
    Ended: {
      color: "text-green-700",
      bg: "bg-green-500/10",
      border: "border-green-500/20",
    },
  };

  return (
    statusMap[status] || {
      color: "text-gray-700",
      bg: "bg-gray-500/10",
      border: "border-gray-500/20",
    }
  );
};

/**
 * Format phone number for display
 */
export const formatPhoneNumber = (phone: string): string => {
  // Remove non-digit characters
  const cleaned = phone.replace(/\D/g, "");

  // Format as XXX-XXX-XXXX if it's 10 digits
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }

  // Return as-is if not standard length
  return phone;
};

/**
 * Validate phone number
 */
export const isValidPhoneNumber = (phone: string): boolean => {
  // Remove non-digit characters
  const cleaned = phone.replace(/\D/g, "");

  // Check if it's a valid length (typically 10 digits for Ethiopian numbers)
  return cleaned.length >= 9 && cleaned.length <= 13;
};

/**
 * Get grade/rating stars configuration
 */
export const getRatingStars = (grade: number): number => {
  return Math.min(Math.max(Math.round(grade), 0), 5);
};

/**
 * Format date for display
 */
export const formatDate = (date: string | Date): string => {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

/**
 * Format date and time for display
 */
export const formatDateTime = (date: string | Date): string => {
  const d = new Date(date);
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};
