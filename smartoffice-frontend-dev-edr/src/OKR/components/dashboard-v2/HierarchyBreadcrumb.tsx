// Hierarchy Breadcrumb Navigation Component
import { ChevronRight, Home } from "lucide-react";
import { useTranslation } from "react-i18next";

interface BreadcrumbItem {
  label: string;
  contextPositionId?: string;
  isActive: boolean;
}

interface HierarchyBreadcrumbProps {
  items: BreadcrumbItem[];
  onNavigate: (contextPositionId?: string) => void;
}

export const HierarchyBreadcrumb = ({ items, onNavigate }: HierarchyBreadcrumbProps) => {
  const { t } = useTranslation();

  return (
    <nav className="flex items-center space-x-2 text-sm" aria-label="Breadcrumb">
      <button
        onClick={() => onNavigate(undefined)}
        className="flex items-center text-gray-500 hover:text-gray-700 transition-colors"
        aria-label="Home"
      >
        <Home className="w-4 h-4" />
      </button>

      {items.map((item, index) => (
        <div key={index} className="flex items-center space-x-2">
          <ChevronRight className="w-4 h-4 text-gray-400" />
          {item.isActive ? (
            <span className="font-medium text-gray-900">{item.label}</span>
          ) : (
            <button
              onClick={() => onNavigate(item.contextPositionId)}
              className="text-gray-600 hover:text-gray-900 hover:underline transition-colors"
            >
              {item.label}
            </button>
          )}
        </div>
      ))}
    </nav>
  );
};
