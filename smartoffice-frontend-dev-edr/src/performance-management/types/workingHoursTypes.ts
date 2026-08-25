export type WeekDay =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export interface CreateWorkingHoursDto {
  slug: string;
  weekDay: WeekDay;
  positionServiceId: string;
  startTime: string; // Format: "HH:mm"
  endTime: string; // Format: "HH:mm"
}

export interface WorkingHoursResponse extends CreateWorkingHoursDto {
  id: string;
  createdAt: string;
  updatedAt: string;
}
