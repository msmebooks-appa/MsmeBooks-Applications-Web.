import React, { useState } from 'react';
import { Building2, MapPin, Check, ArrowRight, ExternalLink, Copy } from 'lucide-react';
import { Company, Branch } from '../../types';

interface CompanyCardProps {
  company: Company;
  isSelected?: boolean;
  onSelect: (company: Company) => void;
  onConfirmSelect?: (company: Company) => void;
}

export const CompanyCard: React.FC<CompanyCardProps> = ({
  company,
  isSelected = false,
  onSelect,
  onConfirmSelect,
}) => {
  const entityCode =
    company.taxNumber?.split('-')[0] === 'TIN'
      ? `ENT-${company.id.split('_').pop()?.toUpperCase() || '01'}`
      : company.id.toUpperCase();

  return (
    <div
      id={`company-card-${company.id}`}
      onClick={() => onSelect(company)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(company);
        }
      }}
      className={`
        w-full text-left p-3 sm:p-5 rounded-2xl border-2 transition-all duration-200 ease-out cursor-pointer
        flex flex-col justify-between gap-2.5 sm:gap-4 group
        ${
          isSelected
            ? 'border-[#0866FF] dark:border-[#84CC16] bg-[#0866FF]/[0.03] dark:bg-[#84CC16]/[0.07] shadow-md ring-1 ring-[#0866FF]/20 dark:ring-[#84CC16]/30'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1F36] hover:border-[#0866FF]/40 dark:hover:border-[#84CC16]/40 hover:shadow-sm'
        }
      `}
    >
      <div className="space-y-2.5 sm:space-y-3.5">
        {/* Top Row: Icon + Selection Check */}
        <div className="flex items-start justify-between gap-3">
          <div
            className={`
              w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors
              ${
                isSelected
                  ? 'bg-[#0866FF]/12 dark:bg-[#84CC16]/20 text-[#0866FF] dark:text-[#84CC16]'
                  : 'bg-slate-100 dark:bg-slate-800 text-[#0866FF] dark:text-[#9AE61C]'
              }
            `}
          >
            <Building2 className="w-5 h-5" />
          </div>

          <div
            className={`
              w-7 h-7 rounded-full flex items-center justify-center border transition-all shrink-0
              ${
                isSelected
                  ? 'border-[#0866FF] dark:border-[#84CC16] bg-[#0866FF] dark:bg-[#84CC16] text-white dark:text-[#072644]'
                  : 'border-slate-300 dark:border-slate-700 text-transparent group-hover:border-[#0866FF]/50'
              }
            `}
          >
            <Check className="w-4 h-4 stroke-[3]" />
          </div>
        </div>

        {/* Business Title & Subtitle */}
        <div className="space-y-0.5">
          <h3 className="text-base font-extrabold text-[#072644] dark:text-white tracking-tight leading-snug">
            {company.name}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {company.industry} · {company.location}
          </p>
        </div>

        {/* Hairline Divider & Clean Key-Value Metadata Rows */}
        <div className="pt-2.5 sm:pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 sm:space-y-2 text-xs">
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-500 dark:text-slate-400">Entity Code</span>
            <span className="font-bold font-mono text-[#072644] dark:text-white tabular-nums">
              {entityCode}
            </span>
          </div>

          {company.demoUrl ? (
            <div className="flex items-center justify-between gap-3 min-w-0">
              <span className="text-slate-500 dark:text-slate-400 shrink-0">Demo Workspace</span>
              <span
                className="font-bold font-mono text-[#072644] dark:text-white text-right truncate"
                data-no-translate="true"
              >
                {company.demoUrl.replace(/^https?:\/\//, '').replace(/\/(login)?\/?$/, '')}
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">Locations &amp; Storage</span>
              <span className="font-bold text-[#072644] dark:text-white tabular-nums text-right">
                {company.branchesCount} {company.branchesCount === 1 ? 'branch' : 'branches'} ·{' '}
                {company.warehousesCount} {company.warehousesCount === 1 ? 'depot' : 'depots'}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-500 dark:text-slate-400">Currency &amp; Access</span>
            <span className="font-bold text-[#0866FF] dark:text-[#9AE61C] capitalize text-right">
              {company.currency} ({company.currencySymbol}) · {company.userRole.replace('_', ' ')}
            </span>
          </div>

          {company.demoUrl && (
            <p className="mt-2 pt-2 border-t border-dashed border-slate-200 dark:border-slate-700/80 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              Demo login details are shared by our sales team on request.
            </p>
          )}
        </div>
      </div>

      {/* Full-Width Mobile-Friendly Primary CTA */}
      <button
        type="button"
        id={`btn-select-company-${company.id}`}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(company);
          onConfirmSelect?.(company);
        }}
        className={`
          w-full min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer
          ${
            isSelected
              ? 'bg-[#0866FF] hover:bg-[#0752D4] text-white shadow-xs'
              : 'bg-slate-100 dark:bg-slate-800 hover:bg-[#0866FF] text-[#072644] dark:text-slate-200 hover:text-white'
          }
        `}
      >
        {company.demoUrl ? (
          <>
            <span>Open Live Demo</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </>
        ) : (
          <>
            <span>{isSelected ? 'Select & View Branches' : 'Choose Business'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </>
        )}
      </button>
    </div>
  );
};

interface BranchCardProps {
  branch: Branch;
  userRoleLabel?: string;
  isSelected?: boolean;
  onSelect: (branch: Branch) => void;
  onConfirmSelect?: (branch: Branch) => void;
}

export const BranchCard: React.FC<BranchCardProps> = ({
  branch,
  userRoleLabel = 'Business Owner',
  isSelected = false,
  onSelect,
  onConfirmSelect,
}) => {
  return (
    <div
      id={`branch-card-${branch.id}`}
      onClick={() => onSelect(branch)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(branch);
        }
      }}
      className={`
        w-full text-left p-3 sm:p-5 rounded-2xl border-2 transition-all duration-200 ease-out cursor-pointer
        flex flex-col justify-between gap-2.5 sm:gap-4 group
        ${
          isSelected
            ? 'border-[#0866FF] dark:border-[#84CC16] bg-[#0866FF]/[0.03] dark:bg-[#84CC16]/[0.07] shadow-md ring-1 ring-[#0866FF]/20 dark:ring-[#84CC16]/30'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1F36] hover:border-[#0866FF]/40 dark:hover:border-[#84CC16]/40 hover:shadow-sm'
        }
      `}
    >
      <div className="space-y-2.5 sm:space-y-3.5">
        {/* Top Row: MapPin Icon + Selection Check */}
        <div className="flex items-start justify-between gap-3">
          <div
            className={`
              w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors
              ${
                branch.isHeadOffice || isSelected
                  ? 'bg-[#0866FF]/12 dark:bg-[#84CC16]/20 text-[#0866FF] dark:text-[#84CC16]'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }
            `}
          >
            <MapPin className="w-5 h-5" />
          </div>

          <div
            className={`
              w-7 h-7 rounded-full flex items-center justify-center border transition-all shrink-0
              ${
                isSelected
                  ? 'border-[#0866FF] dark:border-[#84CC16] bg-[#0866FF] dark:bg-[#84CC16] text-white dark:text-[#072644]'
                  : 'border-slate-300 dark:border-slate-700 text-transparent group-hover:border-[#0866FF]/50'
              }
            `}
          >
            <Check className="w-4 h-4 stroke-[3]" />
          </div>
        </div>

        {/* Branch Name, Location & Branch Code */}
        <div className="space-y-0.5">
          <h4 className="text-base font-extrabold text-[#072644] dark:text-white tracking-tight leading-snug">
            {branch.name}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-1.5">
            <span>{branch.location}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold tabular-nums text-[#0866FF] dark:text-[#9AE61C]">
              {branch.code}
            </span>
          </p>
        </div>

        {/* Hairline Divider & Clean Key-Value Metadata Rows */}
        <div className="pt-2.5 sm:pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 sm:space-y-2 text-xs">
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-500 dark:text-slate-400">Your Access Role</span>
            <span className="font-bold text-[#072644] dark:text-white capitalize text-right">
              {userRoleLabel}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-500 dark:text-slate-400">Branch Manager</span>
            <span className="font-bold text-[#072644] dark:text-white text-right">
              {branch.managerName}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-500 dark:text-slate-400">Branch Type &amp; Status</span>
            <span className="font-bold text-[#65A30D] dark:text-[#84CC16] text-right">
              {branch.isHeadOffice ? 'Head Office · Verified' : 'Operational · Active'}
            </span>
          </div>
        </div>
      </div>

      {/* Full-Width Mobile-Friendly Primary CTA */}
      <button
        type="button"
        id={`btn-select-branch-${branch.id}`}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(branch);
          onConfirmSelect?.(branch);
        }}
        className={`
          w-full min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer
          ${
            isSelected
              ? 'bg-[#0866FF] hover:bg-[#0752D4] text-white shadow-xs'
              : 'bg-slate-100 dark:bg-slate-800 hover:bg-[#0866FF] text-[#072644] dark:text-slate-200 hover:text-white'
          }
        `}
      >
        <span>{isSelected ? 'Open Branch Workspace' : 'Select Branch'}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
