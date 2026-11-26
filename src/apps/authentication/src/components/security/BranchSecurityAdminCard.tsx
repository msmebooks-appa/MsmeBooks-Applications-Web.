import React, { useState } from 'react';
import {
  Building2,
  RotateCw,
  Users,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

interface BranchPermissionRow {
  id: string;
  memberName: string;
  roleTitle: string;
  branchName: string;
  read: boolean;
  write: boolean;
  del: boolean;
}

const BRANCH_OPTIONS = [
  'Head Office & Flagship Store (LOS-01)',
  'Ikeja Commercial Branch (LOS-02)',
  'Lekki Phase 1 Express (LOS-03)',
  'All Company Branches (Enterprise Wide)',
];

const INITIAL_PERMISSIONS: BranchPermissionRow[] = [
  {
    id: 'perm_01',
    memberName: 'Kemi Adeyemi',
    roleTitle: 'Branch Manager',
    branchName: 'Head Office (LOS-01)',
    read: true,
    write: true,
    del: true,
  },
  {
    id: 'perm_02',
    memberName: 'Chidi Okafor',
    roleTitle: 'Store Manager',
    branchName: 'Ikeja Branch (LOS-02)',
    read: true,
    write: true,
    del: false,
  },
  {
    id: 'perm_03',
    memberName: 'Folake Balogun',
    roleTitle: 'POS Operator',
    branchName: 'Lekki Express (LOS-03)',
    read: true,
    write: true,
    del: false,
  },
  {
    id: 'perm_04',
    memberName: 'Tunde Salami',
    roleTitle: 'External Auditor',
    branchName: 'All Branches',
    read: true,
    write: false,
    del: false,
  },
];

interface BranchSecurityAdminCardProps {
  isAdmin: boolean;
  onAuditLog?: (event: string, details: string, status?: 'success' | 'warning') => void;
}

export const BranchSecurityAdminCard: React.FC<BranchSecurityAdminCardProps> = ({
  isAdmin,
  onAuditLog,
}) => {
  const toast = useToast();
  const [selectedBranch, setSelectedBranch] = useState(BRANCH_OPTIONS[0]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [rotationProgress, setRotationProgress] = useState<number | null>(null);
  const [permissions, setPermissions] =
    useState<BranchPermissionRow[]>(INITIAL_PERMISSIONS);

  const handleStartRotation = () => {
    if (!isAdmin) {
      toast.error(
        'Administrator Required',
        'Only organization owners or administrators can force branch password rotations.'
      );
      return;
    }
    setConfirmOpen(false);
    setRotationProgress(20);

    setTimeout(() => setRotationProgress(60), 400);
    setTimeout(() => setRotationProgress(100), 850);
    setTimeout(() => {
      setRotationProgress(null);
      toast.success(
        'Branch Password Rotation Triggered',
        `Mandatory credential reset dispatched to all active operators in ${selectedBranch}.`
      );
      onAuditLog?.(
        'Branch Password Force Rotation Executed',
        `Initiated immediate password reset cycle for ${selectedBranch}.`,
        'warning'
      );
    }, 1250);
  };

  const togglePermission = (
    rowId: string,
    field: 'read' | 'write' | 'del'
  ) => {
    if (!isAdmin) {
      toast.error(
        'Administrator Required',
        'You need Admin clearance to modify branch role permissions.'
      );
      return;
    }
    const target = permissions.find((p) => p.id === rowId);
    setPermissions((prev) =>
      prev.map((row) =>
        row.id === rowId ? { ...row, [field]: !row[field] } : row
      )
    );
    if (target) {
      const nextVal = !target[field];
      const permName = field === 'del' ? 'Delete' : field === 'write' ? 'Write' : 'Read';
      toast.info(
        'Permission Matrix Updated',
        `${permName} access ${nextVal ? 'granted' : 'revoked'} for ${target.memberName} (${target.branchName}).`
      );
      onAuditLog?.(
        'Branch Role Permission Changed',
        `${permName} permission set to ${nextVal ? 'ALLOW' : 'DENY'} for ${target.memberName} on ${target.branchName}.`,
        'success'
      );
    }
  };

  return (
    <div id="branch-security-admin-section" className="space-y-3 sm:space-y-4">
      {/* Password Force Rotation Tool */}
      <div className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071626]/70 space-y-3 sm:space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#0F4C81]/15 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#072644] dark:text-white">
                Branch Password Force Rotation
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Require every staff member in a specific branch to rotate passwords on next sign-in.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <select
            id="select-rotation-branch"
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1E33] text-xs font-semibold text-[#072644] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
          >
            {BRANCH_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <button
            type="button"
            id="btn-force-branch-rotation"
            disabled={rotationProgress !== null}
            onClick={() => setConfirmOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#0F4C81] hover:bg-[#072644] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 shrink-0"
          >
            <RotateCw className={`w-3.5 h-3.5 text-[#84CC16] ${rotationProgress !== null ? 'animate-spin' : ''}`} />
            <span>Force Branch Rotation</span>
          </button>
        </div>

        {confirmOpen && (
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-2 text-amber-950 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Force immediate password reset for all users in <strong>{selectedBranch}</strong>?
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                id="btn-confirm-branch-rotation"
                onClick={handleStartRotation}
                className="px-3 py-1.5 rounded-lg bg-[#0F4C81] text-white font-bold cursor-pointer"
              >
                Confirm Dispatch
              </button>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {rotationProgress !== null && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#0F4C81] dark:text-[#9AE61C] tabular-nums">
              <span>Invalidating Branch Tokens &amp; Dispatching Reset Links...</span>
              <span>{rotationProgress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0F4C81] to-[#84CC16] transition-all duration-300"
                style={{ width: `${rotationProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Granular Role-Management Table */}
      <div className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#071626]/50 space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#072644] dark:text-white">
                Granular Branch Role-Permission Matrix
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Assign explicit Read, Write, and Delete ledger clearances per staff member and branch.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#65A30D] dark:text-[#84CC16]">
            <ShieldCheck className="w-3.5 h-3.5" />
            RBAC Live
          </span>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto bg-white dark:bg-[#0B1E33]">
          <table className="w-full text-left text-xs min-w-[520px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                <th className="py-2 sm:py-2.5 px-3 sm:px-4">Team Member</th>
                <th className="py-2 sm:py-2.5 px-3 sm:px-4">Assigned Branch</th>
                <th className="py-2 sm:py-2.5 px-2.5 sm:px-3 text-center">Read</th>
                <th className="py-2 sm:py-2.5 px-2.5 sm:px-3 text-center">Write</th>
                <th className="py-2 sm:py-2.5 px-2.5 sm:px-3 text-center">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {permissions.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-2 sm:py-2.5 px-3 sm:px-4">
                    <div className="font-bold text-[#072644] dark:text-white">
                      {row.memberName}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {row.roleTitle}
                    </div>
                  </td>
                  <td className="py-2 sm:py-2.5 px-3 sm:px-4 text-slate-600 dark:text-slate-300 font-medium">
                    {row.branchName}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <input
                      type="checkbox"
                      checked={row.read}
                      onChange={() => togglePermission(row.id, 'read')}
                      aria-label={`${row.memberName} Read permission`}
                      className="w-4 h-4 rounded text-[#0F4C81] border-slate-300 focus:ring-[#0F4C81] cursor-pointer"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <input
                      type="checkbox"
                      checked={row.write}
                      onChange={() => togglePermission(row.id, 'write')}
                      aria-label={`${row.memberName} Write permission`}
                      className="w-4 h-4 rounded text-[#0F4C81] border-slate-300 focus:ring-[#0F4C81] cursor-pointer"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <input
                      type="checkbox"
                      checked={row.del}
                      onChange={() => togglePermission(row.id, 'del')}
                      aria-label={`${row.memberName} Delete permission`}
                      className="w-4 h-4 rounded text-rose-600 border-slate-300 focus:ring-rose-600 cursor-pointer"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#84CC16]" />
          <span>Every RBAC permission change is recorded automatically in the Security Activity Log below.</span>
        </div>
      </div>
    </div>
  );
};
