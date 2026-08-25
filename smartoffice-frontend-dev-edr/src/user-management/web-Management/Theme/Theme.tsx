// import { NavLink, useNavigate } from "react-router-dom";
// import { CirclePlus } from "lucide-react";
// import { ThemeColumnDefn } from "./ThemeColumn";
// import { useTranslation } from "react-i18next";
// import { AdvancedTable } from "@/shared/common/ui/table/AdvancedTable";
// import { useMemo, useState } from "react";
// import Loader from "@/record-management/components/Loader/loader";
// import { Button } from "@/shared/common/ui/button";
// import { useTheme } from "../hooks/useTheme";
// export const Theme = () => {
//   const [pageIndex, setPageIndex] = useState(0);
//   const navigate = useNavigate();
//   const pageSize = 10;
//   const { t } = useTranslation();
//   const baseParams = useMemo(() => {
//     const params: Record<string, any> = {
//       skip: pageIndex * pageSize,
//       take: pageSize,
//       orderBy: "createdAt:DESC",
//     };

//     return params;
//   }, [pageIndex]);

//   const { items, refetch, deleteItem, error, isLoading, count } =
//     useTheme(baseParams);
//   const handlePageChange = (newPage: number) => {
//     setPageIndex(newPage);
//   };
  
//   return (
//     <div className="flex flex-col h-full w-full p-6 bg-white rounded-xl shadow-sm border border-gray-100">
//       {/* Header Section */}
//       <div className="flex items-center justify-between mb-4 border-b pb-3">
//         <h1 className="text-xl font-semibold text-gray-800">{t("Theme")}</h1>
//         {
//           <NavLink to="/user-management/web-Management/Theme/AddTheme">
//             <Button
//               variant="addRecordBtn"
//               className="flex items-center gap-1 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-all">
//               <CirclePlus className="w-4 h-4" />
//               <span>{t("addTheme")}</span>
//             </Button>
//           </NavLink>
//         }
//       </div>

//       {/* Content Section */}
//       <div className="flex-1 overflow-auto">
//         {isLoading && (
//           <div className="flex justify-center items-center h-48">
//             <Loader />
//           </div>
//         )}

//         {error && (
//           <p className="text-center text-red-500 text-sm mt-4">
//             {t("userRecord.Error loading records.")}
//           </p>
//         )}

//         {!isLoading && !error && (
//           <div className="mt-2">
//             <AdvancedTable
//               columns={ThemeColumnDefn({
//                 navigate,
//                 onDelete: deleteItem,
//               })}
//               data={items || []}
//               tableName="Themes"
//               toolBarPosition="right"
//               extraToolbar={<div className="flex gap-2"></div>}
//               itemCount={count || 2}
//               pageIndex={pageIndex}
//               onPageChange={handlePageChange}
//               nextFunction={() => handlePageChange(pageIndex + 1)}
//               prevFunction={() => handlePageChange(Math.max(pageIndex - 1, 0))}
//               refresh={refetch}
//             />
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };
