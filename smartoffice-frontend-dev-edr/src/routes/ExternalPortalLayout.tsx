import { ExternalPortal } from "@/external-portal/components/External-Portal-Navigation/PortalHeader";
import Footer from "@/layout/components/Footer";
import Header from "@/layout/components/Header";
import { Outlet } from "react-router-dom";

export const ExternalPortalLayout = () => {
  return (
    <div className="w-full flex flex-col min-h-screen">
      <Header />
      <div className="mt-2 md:mt-3 px-5 sm:px-8 py-2 sm:py-3 flex-1 overflow-x-auto pt-12 md:pt-14">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
};
