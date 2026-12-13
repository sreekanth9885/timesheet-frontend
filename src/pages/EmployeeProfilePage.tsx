// src/pages/EmployeeProfilePage.tsx
import { useState } from "react";
import {
  ChevronLeft,
  Plus,
  Briefcase,
  Clock,
  Ticket,
  ShieldCheck,
} from "lucide-react";
import type { Employee } from "../types/employeeTypes";
import { getInitials } from "../utils/employeeHelpers";

interface Props {
  employee: Employee;
  onBack: () => void;
  onEdit: (emp: Employee) => void;
}

export default function EmployeeProfilePage({
  employee,
  onBack,
  onEdit,
}: Props) {
  const [activeTab, setActiveTab] = useState("Overview & Projects");

  const tabs = [
    "Overview & Projects",
    "Timesheets History",
    "Assigned Tickets (TSK / CHG / INC)",
    "Overtime & Approvals",
  ];

  // Mock data for the UI (Replace these with real API calls later)
  const mockStats = {
    monthHours: 84.0,
    regularHours: 80.0,
    overtimeHours: 4.0,
    pendingOT: 2.0,
    projectsActive: 2,
    projectsNames: "Fintrin, Linklyx",
    activeTickets: 4,
    ticketBreakdown: "3 Tasks • 1 Incident",
  };

  const mockProjects = [
    {
      code: "PRJ-762",
      name: "Fintrin",
      allocation: "60%",
      role: "QA & Automation",
      budget: "100.00 hrs",
    },
    {
      code: "PRJ-656",
      name: "Linklyx",
      allocation: "40%",
      role: "Test Engineer",
      budget: "100.00 hrs",
    },
  ];

  const mockActivity = [
    {
      week: "Week 50 (Dec 8 – Dec 14, 2026)",
      logged: "42.00 hrs",
      ot: "2.00 OT",
      status: "Pending Review",
      statusColor: "bg-amber-100 text-amber-700",
    },
    {
      week: "Week 49 (Dec 1 – Dec 7, 2026)",
      logged: "40.00 hrs",
      ot: null,
      status: "Approved",
      statusColor: "bg-emerald-100 text-emerald-700",
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 bg-gray-50/30 min-h-screen">
      {/* Breadcrumbs & Header */}
      <div>
        <div className="flex items-center text-sm text-gray-500 mb-4">
          <button
            onClick={onBack}
            className="hover:text-gray-900 flex items-center gap-1"
          >
            Employees
          </button>
          <span className="mx-2">/</span>
          <span className="font-medium text-gray-900">
            {employee.employee_id} — {employee.first_name} {employee.last_name}
          </span>
          <button
            onClick={onBack}
            className="ml-4 flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
          >
            <ChevronLeft size={16} /> Back to Directory
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Employee Profile
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              View personnel details, timesheet summary, and active project
              allocations.
            </p>
          </div>
          <button
            onClick={() => onEdit(employee)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 shadow-sm"
          >
            <Plus size={16} /> Edit Profile
          </button>
        </div>
      </div>

      {/* Main Profile Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-wrap items-center gap-6">
          <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xl font-bold ring-1 ring-blue-100">
            {getInitials(employee.first_name, employee.last_name)}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-gray-900">
                {employee.first_name} {employee.last_name}
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />{" "}
                Active
              </span>
              <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                {employee.employee_id}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {employee.designation || "Sr. Software Engineer"} •{" "}
              {employee.department_name || "Testing Department"}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
            <div>
              <p className="text-gray-500 mb-1">Email</p>
              <p className="font-medium text-gray-900 truncate max-w-[150px]">
                {employee.email}
              </p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Reporting Manager</p>
              <p className="font-medium text-gray-900">Srikanth (EMP904)</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Joining Date</p>
              <p className="font-medium text-gray-900">Jan 15, 2025</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">System Role</p>
              <p className="font-medium text-gray-900 capitalize">
                {employee.role_name || "Employee"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <p className="text-sm font-medium text-gray-500">This Month Hours</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {mockStats.monthHours.toFixed(2)} hrs
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Regular: {mockStats.regularHours.toFixed(2)} hrs
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <p className="text-sm font-medium text-gray-500">Overtime Logged</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {mockStats.overtimeHours.toFixed(2)} hrs
          </p>
          <p className="text-xs text-gray-500 mt-1">
            ({mockStats.pendingOT.toFixed(2)} hrs Pending Approval)
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <p className="text-sm font-medium text-gray-500">Assigned Projects</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {mockStats.projectsActive} Active
          </p>
          <p className="text-xs text-gray-500 mt-1">
            ({mockStats.projectsNames})
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <p className="text-sm font-medium text-gray-500">Active Tickets</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {mockStats.activeTickets} Total
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {mockStats.ticketBreakdown}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-6 -mb-px">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content (Overview) */}
      {activeTab === "Overview & Projects" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: Projects */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-base font-bold text-gray-900 mb-4">
              Assigned Projects & Allocation
            </h3>
            <div className="space-y-4">
              {mockProjects.map((proj) => (
                <div
                  key={proj.code}
                  className="flex items-center justify-between p-3 border border-gray-100 rounded-lg bg-gray-50/50"
                >
                  <div>
                    <p className="font-medium text-gray-900 text-sm">
                      {proj.code} {proj.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {proj.allocation} Allocation • Role: {proj.role}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded-full mb-1">
                      Active
                    </span>
                    <p className="text-xs text-gray-500">
                      Budget: {proj.budget}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Recent Activity */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-base font-bold text-gray-900 mb-4">
              Recent Timesheet & Overtime Activity
            </h3>
            <div className="space-y-4">
              {mockActivity.map((act, idx) => (
                <div
                  key={idx}
                  className="pb-4 border-b border-gray-100 last:border-0 last:pb-0"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">
                        {act.week}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {act.logged} logged {act.ot ? `| ${act.ot}` : ""}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${act.statusColor}`}
                    >
                      {act.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <button className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View Full Timesheet History{" "}
              <span className="text-lg leading-none">→</span>
            </button>
          </div>
        </div>
      )}

      {/* Other Tabs Placeholder */}
      {activeTab !== "Overview & Projects" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center text-gray-500">
          {activeTab} content will go here.
        </div>
      )}
    </div>
  );
}
