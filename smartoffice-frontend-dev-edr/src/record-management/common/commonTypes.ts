export interface paSelectOptions {
  Title: string;
  Value: string;
}
export interface MultiSelectOptions {
  label: string;
  value: string;
  icon?: React.ComponentType<{
    className?: string;
  }>;
}
