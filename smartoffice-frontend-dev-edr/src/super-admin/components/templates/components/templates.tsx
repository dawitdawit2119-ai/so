import React from "react";
import TemplateTable from "./TemplateTable";

const TemplatePage = () => {
    return (
        <div className="p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary-400 bg-clip-text text-transparent">
                    Manage Delegation Templates
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                    Create, edit, and view delegation global templates.
                </p>
            </div>

            <div className="space-y-6">
                <TemplateTable />
            </div>
        </div>
    );
};

export default TemplatePage;
