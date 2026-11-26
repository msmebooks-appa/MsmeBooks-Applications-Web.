import React from 'react';

interface BrandLogoProps {
  slug: string;
  className?: string;
}

interface MonogramBrandSpec {
  bg: string;
  bgEnd?: string;
  fg: string;
  accent: string;
  mark: string;
  label: string;
  badgeType: 'bolt' | 'nodes' | 'mail' | 'chat' | 'chart' | 'check' | 'board' | 'cloud' | 'hex' | 'wave';
}

const GENERIC_BRAND_SPECS: Record<string, MonogramBrandSpec> = {
  zapier: {
    bg: '#FF4A00',
    fg: '#FFFFFF',
    accent: '#FFD4C2',
    mark: 'zap',
    label: 'Zapier',
    badgeType: 'bolt',
  },
  webhook: {
    bg: '#0F172A',
    bgEnd: '#334155',
    fg: '#FFFFFF',
    accent: '#A3E635',
    mark: '</>',
    label: 'Webhook',
    badgeType: 'nodes',
  },
  n8n: {
    bg: '#EA4B71',
    fg: '#FFFFFF',
    accent: '#FDE047',
    mark: 'n8n',
    label: 'N8n',
    badgeType: 'nodes',
  },
  pabbly: {
    bg: '#16A34A',
    bgEnd: '#15803D',
    fg: '#FFFFFF',
    accent: '#BBF7D0',
    mark: 'PC',
    label: 'Pabbly Connect',
    badgeType: 'nodes',
  },
  whmcs: {
    bg: '#0B3C5D',
    fg: '#FFFFFF',
    accent: '#38BDF8',
    mark: 'WHM',
    label: 'WHMCS',
    badgeType: 'hex',
  },
  'google-analytics': {
    bg: '#FFFFFF',
    fg: '#E37400',
    accent: '#F9AB00',
    mark: 'GA4',
    label: 'Google Analytics',
    badgeType: 'chart',
  },
  make: {
    bg: '#6D00CC',
    bgEnd: '#9333EA',
    fg: '#FFFFFF',
    accent: '#E9D5FF',
    mark: 'M',
    label: 'Make',
    badgeType: 'nodes',
  },
  indiamart: {
    bg: '#2E3192',
    fg: '#FFFFFF',
    accent: '#EF4444',
    mark: 'IM',
    label: 'Indiamart',
    badgeType: 'hex',
  },
  trello: {
    bg: '#0052CC',
    bgEnd: '#2684FF',
    fg: '#FFFFFF',
    accent: '#DBEAFE',
    mark: 'TR',
    label: 'Trello',
    badgeType: 'board',
  },
  clicksend: {
    bg: '#0EA5E9',
    fg: '#FFFFFF',
    accent: '#0369A1',
    mark: 'CS',
    label: 'Click Send',
    badgeType: 'chat',
  },
  asana: {
    bg: '#F06A6A',
    bgEnd: '#E11D48',
    fg: '#FFFFFF',
    accent: '#FFE4E6',
    mark: 'AS',
    label: 'Asana Project Mgt.',
    badgeType: 'nodes',
  },
  jira: {
    bg: '#0052CC',
    bgEnd: '#0747A6',
    fg: '#FFFFFF',
    accent: '#4C9AFF',
    mark: 'JR',
    label: 'Jira',
    badgeType: 'bolt',
  },
  onenote: {
    bg: '#7719AA',
    fg: '#FFFFFF',
    accent: '#E9D5FF',
    mark: 'N',
    label: 'OneNote',
    badgeType: 'board',
  },
  vonage: {
    bg: '#111827',
    fg: '#FFFFFF',
    accent: '#A855F7',
    mark: 'V',
    label: 'Vonage SMS',
    badgeType: 'chat',
  },
  sendinblue: {
    bg: '#0B996E',
    fg: '#FFFFFF',
    accent: '#A7F3D0',
    mark: 'SB',
    label: 'Sendinblue',
    badgeType: 'mail',
  },
  ms91: {
    bg: '#1E40AF',
    fg: '#FFFFFF',
    accent: '#38BDF8',
    mark: '91',
    label: 'MS91',
    badgeType: 'chat',
  },
  plivo: {
    bg: '#24B47E',
    fg: '#FFFFFF',
    accent: '#DCFCE7',
    mark: 'PL',
    label: 'Plivo SMS',
    badgeType: 'wave',
  },
  hubspot: {
    bg: '#FF7A59',
    fg: '#FFFFFF',
    accent: '#FED7AA',
    mark: 'HS',
    label: 'HubSpot Support Ticket',
    badgeType: 'nodes',
  },
  pipedrive: {
    bg: '#0F172A',
    fg: '#FFFFFF',
    accent: '#22C55E',
    mark: 'pd',
    label: 'Pipedrive',
    badgeType: 'chart',
  },
  fast2sms: {
    bg: '#2563EB',
    fg: '#FFFFFF',
    accent: '#FACC15',
    mark: 'F2',
    label: 'Fast2sms',
    badgeType: 'bolt',
  },
  'microsoft-todo': {
    bg: '#2564CF',
    bgEnd: '#0078D4',
    fg: '#FFFFFF',
    accent: '#93C5FD',
    mark: 'ToDo',
    label: 'Microsoft To Do',
    badgeType: 'check',
  },
  'zita-sms': {
    bg: '#7C3AED',
    fg: '#FFFFFF',
    accent: '#DDD6FE',
    mark: 'ZT',
    label: 'Zita SMS',
    badgeType: 'chat',
  },
  'telesian-sms': {
    bg: '#0284C7',
    fg: '#FFFFFF',
    accent: '#BAE6FD',
    mark: 'TL',
    label: 'Telesian SMS',
    badgeType: 'wave',
  },
  'africas-talking': {
    bg: '#E87722',
    bgEnd: '#D97706',
    fg: '#FFFFFF',
    accent: '#FEF3C7',
    mark: 'AT',
    label: "Africa's Talking",
    badgeType: 'chat',
  },
  'bulk-sms': {
    bg: '#047857',
    bgEnd: '#059669',
    fg: '#FFFFFF',
    accent: '#A7F3D0',
    mark: 'SMS',
    label: 'Bulk SMS',
    badgeType: 'chat',
  },
};

export const BrandLogo: React.FC<BrandLogoProps> = ({ slug, className = 'w-10 h-10' }) => {
  // Custom high-recognizability vector brand logos
  switch (slug) {
    case 'google':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google Leads brand logo">
          <rect width="48" height="48" rx="12" fill="#FFFFFF" />
          <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          <path d="M36.5 24.4c0-.9-.1-1.8-.2-2.6H24v5.1h7.1c-.3 1.7-1.3 3.1-2.7 4.1v3.4h4.4c2.5-2.4 3.7-5.8 3.7-10z" fill="#4285F4" />
          <path d="M24 37.2c3.6 0 6.7-1.2 8.9-3.3l-4.4-3.4c-1.2.8-2.7 1.3-4.5 1.3-3.5 0-6.4-2.3-7.4-5.5h-4.5v3.5c2.2 4.4 6.8 7.4 11.9 7.4z" fill="#34A853" />
          <path d="M16.6 26.3c-.3-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5v-3.5h-4.5c-.9 1.8-1.5 3.8-1.5 6s.5 4.2 1.5 6l4.5-3.5z" fill="#FBBC05" />
          <path d="M24 16.1c2 0 3.7.7 5.1 2l3.8-3.8C30.6 12.1 27.6 10.8 24 10.8c-5.1 0-9.7 3-11.9 7.4l4.5 3.5c1-3.2 3.9-5.6 7.4-5.6z" fill="#EA4335" />
          <circle cx="37.5" cy="11.5" r="4" fill="#34A853" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      );

    case 'google-drive':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google Drive brand logo">
          <rect width="48" height="48" rx="12" fill="#FFFFFF" />
          <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          <path d="M19 12h10l9 15.5-5 8.5H15l-5-8.5z" fill="none" />
          <path d="M19.5 12h9l9.5 16.5h-9z" fill="#FBBC05" />
          <path d="M10 28.5L19.5 12l4.5 7.8-9.5 16.2z" fill="#0F9D58" />
          <path d="M14.5 36h19l4.5-7.5H19z" fill="#4285F4" />
        </svg>
      );

    case 'google-docs':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google Doc brand logo">
          <rect width="48" height="48" rx="12" fill="#FFFFFF" />
          <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          <path d="M15 10h13l7 7v21a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2z" fill="#4285F4" />
          <path d="M28 10v7h7z" fill="#A1C2FA" />
          <rect x="17" y="21" width="14" height="2.4" rx="1" fill="#FFFFFF" />
          <rect x="17" y="26" width="14" height="2.4" rx="1" fill="#FFFFFF" />
          <rect x="17" y="31" width="9" height="2.4" rx="1" fill="#FFFFFF" />
        </svg>
      );

    case 'google-sheets':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google Sheet brand logo">
          <rect width="48" height="48" rx="12" fill="#FFFFFF" />
          <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          <path d="M15 10h13l7 7v21a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2z" fill="#0F9D58" />
          <path d="M28 10v7h7z" fill="#87CEAC" />
          <rect x="17" y="21" width="14" height="12" rx="1" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
          <line x1="17" y1="27" x2="31" y2="27" stroke="#FFFFFF" strokeWidth="1.6" />
          <line x1="24" y1="21" x2="24" y2="33" stroke="#FFFFFF" strokeWidth="1.6" />
        </svg>
      );

    case 'onedrive':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="OneDrive brand logo">
          <rect width="48" height="48" rx="12" fill="#EFF6FF" />
          <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#BFDBFE" strokeWidth="1.5" />
          <path d="M19.5 19a8.5 8.5 0 0 1 15.8 2.2A6.5 6.5 0 0 1 34 34H15a7 7 0 0 1-1.3-13.9A8.5 8.5 0 0 1 19.5 19z" fill="#0078D4" />
          <path d="M24.5 23.5A6.5 6.5 0 0 1 36 27a6.5 6.5 0 0 1-2 7H19.5a5.5 5.5 0 0 1 5-10.5z" fill="#28A8EA" />
        </svg>
      );

    case 'dropbox':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Dropbox brand logo">
          <rect width="48" height="48" rx="12" fill="#0061FF" />
          <path d="M16.5 13L9.5 17.6 16.5 22.2 24 17.6z" fill="#FFFFFF" />
          <path d="M31.5 13L24 17.6 31.5 22.2 38.5 17.6z" fill="#FFFFFF" />
          <path d="M9.5 26.8L16.5 31.4 24 26.8 16.5 22.2z" fill="#FFFFFF" />
          <path d="M38.5 26.8L31.5 22.2 24 26.8 31.5 31.4z" fill="#FFFFFF" />
          <path d="M16.5 33.2L24 28.6 31.5 33.2 24 37.8z" fill="#DBEAFE" />
        </svg>
      );

    case 'box':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Box cloud brand logo">
          <rect width="48" height="48" rx="12" fill="#0061D5" />
          <text
            x="24"
            y="29"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="16"
            fontWeight="900"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="-0.5"
          >
            box
          </text>
        </svg>
      );

    case 'salesforce':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Salesforce brand logo">
          <defs>
            <linearGradient id="sf-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00A1E0" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx="12" fill="url(#sf-bg)" />
          <path
            d="M19.8 17.3c1.2-1.3 3-2.1 4.9-2.1 2.7 0 5 1.6 6.1 3.9.9-.4 1.8-.6 2.8-.6 3.7 0 6.7 3 6.7 6.7 0 3.7-3 6.7-6.7 6.7H15.2c-3.3 0-6-2.7-6-6 0-2.9 2.1-5.4 4.9-5.9.5-2.6 2.8-4.5 5.5-4.5.1 0 .2 0 .2 1.8z"
            fill="#FFFFFF"
          />
          <text
            x="24.2"
            y="27"
            textAnchor="middle"
            fill="#0284C7"
            fontSize="8.5"
            fontWeight="900"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="-0.4"
          >
            CRM
          </text>
        </svg>
      );

    case 'mailchimp':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Mailchimp brand logo">
          <rect width="48" height="48" rx="12" fill="#FFE01B" />
          <rect x="9.5" y="14.5" width="29" height="19" rx="4" fill="#241C15" />
          <path
            d="M11 16.5l13 10.2 13-10.2"
            fill="none"
            stroke="#FFE01B"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="35.5" cy="14" r="5" fill="#241C15" stroke="#FFE01B" strokeWidth="1.5" />
          <text
            x="35.5"
            y="16.4"
            textAnchor="middle"
            fill="#FFE01B"
            fontSize="7"
            fontWeight="900"
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            M
          </text>
        </svg>
      );

    case 'msmebooks':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="MsmeBooks Marketing logo">
          <defs>
            <linearGradient id="mb-mkt-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx="12" fill="url(#mb-mkt-bg)" />
          <path
            d="M12.5 32V16h4.2l7.3 9.2L31.3 16h4.2v16h-4.1V22.4L24.9 30.5h-1.8l-6.5-8.1V32h-4.1z"
            fill="#FFFFFF"
          />
          <circle cx="37.5" cy="12" r="4.5" fill="#A3E635" />
          <path
            d="M35.5 12.2l1.3 1.3 2.7-2.8"
            fill="none"
            stroke="#0F172A"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'google-analytics':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google Analytics brand logo">
          <rect width="48" height="48" rx="12" fill="#FFFFFF" />
          <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          <rect x="30" y="10" width="7" height="28" rx="3.5" fill="#F9AB00" />
          <rect x="20.5" y="19" width="7" height="19" rx="3.5" fill="#E37400" />
          <circle cx="14.5" cy="34.5" r="3.5" fill="#E37400" />
        </svg>
      );

    case 'trello':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Trello brand logo">
          <defs>
            <linearGradient id="trello-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0052CC" />
              <stop offset="100%" stopColor="#2684FF" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx="12" fill="url(#trello-bg)" />
          <rect x="11" y="11" width="11" height="24" rx="2.5" fill="#FFFFFF" />
          <rect x="26" y="11" width="11" height="16" rx="2.5" fill="#FFFFFF" />
        </svg>
      );

    case 'asana':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Asana brand logo">
          <rect width="48" height="48" rx="12" fill="#FFF1F2" />
          <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#FECDD3" strokeWidth="1.5" />
          <circle cx="24" cy="16" r="6" fill="#F06A6A" />
          <circle cx="15" cy="30.5" r="6" fill="#F06A6A" />
          <circle cx="33" cy="30.5" r="6" fill="#F06A6A" />
        </svg>
      );

    case 'jira':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Jira brand logo">
          <rect width="48" height="48" rx="12" fill="#0052CC" />
          <path d="M35 12H23.5c0 4.4 3.6 8 8 8H35v3.5c0 4.4 3.6 8 8 8V12h-8z" fill="#4C9AFF" transform="translate(-5 3) scale(0.88)" />
          <path d="M24.5 18.5H13c0 4.4 3.6 8 8 8h3.5V30c0 4.4 3.6 8 8 8V18.5h-8z" fill="#FFFFFF" transform="translate(0 1) scale(0.88)" />
        </svg>
      );

    case 'hubspot':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="HubSpot brand logo">
          <rect width="48" height="48" rx="12" fill="#FF7A59" />
          <circle cx="25" cy="24" r="6.5" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
          <circle cx="35" cy="14" r="3" fill="#FFFFFF" />
          <circle cx="35" cy="34" r="3" fill="#FFFFFF" />
          <circle cx="13" cy="24" r="3.2" fill="#FFFFFF" />
          <line x1="25" y1="17.5" x2="25" y2="11" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="25" cy="10.5" r="2.5" fill="#FFFFFF" />
          <line x1="29.5" y1="19.5" x2="33.5" y2="15.5" stroke="#FFFFFF" strokeWidth="2.5" />
          <line x1="29.5" y1="28.5" x2="33.5" y2="32.5" stroke="#FFFFFF" strokeWidth="2.5" />
          <line x1="18.5" y1="24" x2="15.5" y2="24" stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>
      );

    case 'microsoft-todo':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Microsoft To Do brand logo">
          <rect width="48" height="48" rx="12" fill="#EFF6FF" />
          <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#BFDBFE" strokeWidth="1.5" />
          <path d="M12 24.5l7.5 7.5L36.5 15l-4-4-13 13-3.5-3.5z" fill="#2564CF" />
          <path d="M19.5 32L36.5 15l-4-4-13 13z" fill="#50B0F9" />
        </svg>
      );

    case 'google-captcha':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google reCAPTCHA brand logo">
          <rect width="48" height="48" rx="12" fill="#F8FAFC" />
          <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          <path d="M24 10a14 14 0 0 1 12.6 7.9l-4.5 2.5A9 9 0 0 0 24 15v-5z" fill="#1C3AA9" />
          <path d="M36.6 17.9A14 14 0 0 1 24 38v-5a9 9 0 0 0 8.1-12.6l4.5-2.5z" fill="#4285F4" />
          <path d="M24 38A14 14 0 0 1 11.4 17.9l4.5 2.5A9 9 0 0 0 24 33v5z" fill="#ABABAB" />
          <polygon points="34,11 39,19 30,19" fill="#1C3AA9" />
        </svg>
      );

    case 'google-auth':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google Authenticator brand logo">
          <rect width="48" height="48" rx="12" fill="#1E293B" />
          <circle cx="24" cy="24" r="13" fill="#334155" />
          <path d="M24 11a13 13 0 0 1 13 13h-4.5A8.5 8.5 0 0 0 24 15.5V11z" fill="#4285F4" />
          <path d="M37 24a13 13 0 0 1-13 13v-4.5a8.5 8.5 0 0 0 8.5-8.5H37z" fill="#34A853" />
          <path d="M24 37a13 13 0 0 1-13-13h4.5a8.5 8.5 0 0 0 8.5 8.5V37z" fill="#FBBC05" />
          <path d="M11 24a13 13 0 0 1 13-13v4.5A8.5 8.5 0 0 0 15.5 24H11z" fill="#EA4335" />
          <circle cx="24" cy="24" r="4.5" fill="#F8FAFC" />
        </svg>
      );

    case 'backup-restore':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Backup and Restore logo">
          <rect width="48" height="48" rx="12" fill="#0F766E" />
          <ellipse cx="24" cy="16" rx="11" ry="4" fill="#CCFBF1" />
          <path d="M13 16v8c0 2.2 4.9 4 11 4s11-1.8 11-4v-8c0 2.2-4.9 4-11 4s-11-1.8-11-4z" fill="#5EEAD4" />
          <path d="M13 24v8c0 2.2 4.9 4 11 4s11-1.8 11-4v-8c0 2.2-4.9 4-11 4s-11-1.8-11-4z" fill="#2DD4BF" />
          <circle cx="35" cy="34" r="7" fill="#0F172A" />
          <path d="M35 30.5v3.5l2.5 1.5" stroke="#A3E635" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'system-health':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="System Health Checker logo">
          <rect width="48" height="48" rx="12" fill="#064E3B" />
          <path d="M24 9l12 5v9c0 8.5-5.2 14.2-12 17-6.8-2.8-12-8.5-12-17v-9l12-5z" fill="#10B981" opacity="0.25" stroke="#34D399" strokeWidth="2" />
          <polyline points="14,25 19,25 22,18 26,31 29,25 34,25" fill="none" stroke="#A3E635" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'login-device':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Login Device Management logo">
          <rect width="48" height="48" rx="12" fill="#1E3A8A" />
          <rect x="10" y="13" width="21" height="15" rx="2.5" fill="#93C5FD" />
          <rect x="12.5" y="15.5" width="16" height="10" rx="1" fill="#1E293B" />
          <rect x="27" y="19" width="11" height="18" rx="2.5" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="1.5" />
          <circle cx="32.5" cy="28" r="2.2" fill="#22C55E" />
        </svg>
      );

    case 'facebook':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Facebook brand logo">
          <rect width="48" height="48" rx="12" fill="#1877F2" />
          <path d="M27.2 38V25.5h4.2l.7-4.9h-4.9v-3.1c0-1.4.4-2.4 2.5-2.4h2.6v-4.4c-.5-.1-2-.2-3.8-.2-3.8 0-6.4 2.3-6.4 6.6v3.5h-4.3v4.9h4.3V38h5.1z" fill="#FFFFFF" />
        </svg>
      );

    case 'linkedin':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="LinkedIn brand logo">
          <rect width="48" height="48" rx="12" fill="#0A66C2" />
          <circle cx="15.5" cy="15.5" r="2.8" fill="#FFFFFF" />
          <rect x="13" y="20.5" width="5" height="15" rx="1" fill="#FFFFFF" />
          <path d="M22 20.5h4.8v2.1c.9-1.4 2.4-2.5 4.9-2.5 4.2 0 6.3 2.7 6.3 6.9v8.5h-5v-7.5c0-2-.7-3.4-2.6-3.4-1.5 0-2.4 1-2.8 2-.1.3-.2.8-.2 1.3v7.6H22v-15z" fill="#FFFFFF" />
        </svg>
      );

    case 'microsoft':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Microsoft brand logo">
          <rect width="48" height="48" rx="12" fill="#F8FAFC" />
          <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          <rect x="11" y="11" width="12" height="12" rx="1.5" fill="#F25022" />
          <rect x="25" y="11" width="12" height="12" rx="1.5" fill="#7FBA00" />
          <rect x="11" y="25" width="12" height="12" rx="1.5" fill="#00A4EF" />
          <rect x="25" y="25" width="12" height="12" rx="1.5" fill="#FFB900" />
        </svg>
      );

    case 'twitter':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Twitter X brand logo">
          <rect width="48" height="48" rx="12" fill="#0F172A" />
          <path d="M13 13l9.2 12.2L13 35h2.6l7.8-8.3L29.6 35H36l-9.6-12.8L34.7 13h-2.6l-7.1 7.6L19.4 13H13zm3.8 2h2l13.4 18h-2L16.8 15z" fill="#FFFFFF" />
        </svg>
      );

    case 'github':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="GitHub brand logo">
          <rect width="48" height="48" rx="12" fill="#111827" />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M24 10c-7.7 0-14 6.3-14 14 0 6.2 4 11.4 9.6 13.3.7.1 1-.3 1-.7v-2.4c-3.9.8-4.7-1.9-4.7-1.9-.6-1.6-1.6-2-1.6-2-1.3-.9.1-.9.1-.9 1.4.1 2.2 1.5 2.2 1.5 1.3 2.2 3.3 1.5 4.1 1.2.1-.9.5-1.5.9-1.9-3.1-.4-6.4-1.6-6.4-7 0-1.5.6-2.8 1.5-3.8-.1-.4-.6-1.8.1-3.7 0 0 1.2-.4 3.9 1.5 1.1-.3 2.3-.5 3.5-.5s2.4.2 3.5.5c2.7-1.9 3.9-1.5 3.9-1.5.8 1.9.3 3.3.1 3.7.9 1 1.5 2.2 1.5 3.8 0 5.4-3.3 6.6-6.4 7 .5.4 1 1.3 1 2.6v3.8c0 .4.3.8 1 .7 5.6-1.9 9.6-7.1 9.6-13.3 0-7.7-6.3-14-14-14z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'slack':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Slack brand logo">
          <rect width="48" height="48" rx="12" fill="#4A154B" />
          <rect x="19" y="10" width="4" height="11" rx="2" fill="#36C5F0" />
          <circle cx="14.5" cy="19" r="2.2" fill="#36C5F0" />
          <rect x="27" y="19" width="11" height="4" rx="2" fill="#2EB67D" />
          <circle cx="29" cy="14.5" r="2.2" fill="#2EB67D" />
          <rect x="25" y="27" width="4" height="11" rx="2" fill="#ECB22E" />
          <circle cx="33.5" cy="29" r="2.2" fill="#ECB22E" />
          <rect x="10" y="25" width="11" height="4" rx="2" fill="#E01E5A" />
          <circle cx="19" cy="33.5" r="2.2" fill="#E01E5A" />
        </svg>
      );

    case 'bitbucket':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Bitbucket brand logo">
          <rect width="48" height="48" rx="12" fill="#0052CC" />
          <path d="M11.6 13c-.6 0-1 .5-.9 1.1l3.6 21.8c.1.6.7 1.1 1.3 1.1h17c.5 0 .9-.4 1-.9l3.7-22c.1-.6-.3-1.1-.9-1.1H11.6zm15.2 15.6h-5.6l-1.5-7.8h8.5l-1.4 7.8z" fill="#FFFFFF" />
        </svg>
      );

    case 'gmail':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Gmail brand logo">
          <rect width="48" height="48" rx="12" fill="#FFFFFF" />
          <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          <path d="M10 18v16c0 1.1.9 2 2 2h4V22l-6-4z" fill="#4285F4" />
          <path d="M38 18v16c0 1.1-.9 2-2 2h-4V22l6-4z" fill="#34A853" />
          <path d="M32 22V14l-8 6-8-6v8l8 6 8-6z" fill="#EA4335" />
          <path d="M10 18l6 4v-8l-3.4-2.5C11.3 10.6 10 11.5 10 13.1V18z" fill="#C5221F" />
          <path d="M38 18l-6 4v-8l3.4-2.5C36.7 10.6 38 11.5 38 13.1V18z" fill="#FBBC04" />
        </svg>
      );

    case 'outlook':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Outlook brand logo">
          <rect width="48" height="48" rx="12" fill="#0078D4" />
          <rect x="20" y="13" width="17" height="22" rx="2" fill="#50D9FF" />
          <path d="M20 18l8.5 6 8.5-6" stroke="#0078D4" strokeWidth="2" fill="none" />
          <rect x="9" y="15" width="16" height="18" rx="2.5" fill="#0364B8" />
          <circle cx="17" cy="24" r="4.5" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
        </svg>
      );

    case 'sinch-sms':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Sinch SMS brand logo">
          <rect width="48" height="48" rx="12" fill="#FFBE00" />
          <path d="M12 14h24v16H21l-6 5v-5h-3V14z" fill="#0F172A" />
          <circle cx="19" cy="22" r="2" fill="#FFBE00" />
          <circle cx="24" cy="22" r="2" fill="#FFBE00" />
          <circle cx="29" cy="22" r="2" fill="#FFBE00" />
        </svg>
      );

    case 'telegram':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Telegram brand logo">
          <rect width="48" height="48" rx="12" fill="#26A5E4" />
          <path d="M35.5 14.5L11.5 23.8c-1.6.6-1.6 1.5-.3 1.9l6.1 1.9 14.2-9c.7-.4 1.3-.2.8.3l-11.5 10.4-.4 6.4c.6 0 .9-.3 1.3-.7l3.1-3 6.4 4.7c1.2.7 2 .3 2.3-1.1l4.2-19.6c.4-1.7-.7-2.4-2.2-1.5z" fill="#FFFFFF" />
        </svg>
      );

    case 'whatsapp':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="WhatsApp brand logo">
          <rect width="48" height="48" rx="12" fill="#25D366" />
          <path d="M24 10c-7.7 0-14 6-14 13.5 0 2.7.8 5.2 2.2 7.3L10 38l7.5-2c2 1.1 4.2 1.6 6.5 1.6 7.7 0 14-6 14-13.5S31.7 10 24 10zm7.8 18.8c-.3.9-1.8 1.7-2.6 1.8-.7.1-1.6.2-2.6-.1-.6-.2-1.4-.5-2.4-.9-4.2-1.8-7-6-7.2-6.3-.2-.3-1.7-2.3-1.7-4.3s1.1-3.1 1.5-3.5c.4-.4.8-.5 1.1-.5h.8c.3 0 .6 0 .9.7.3.8 1.1 2.7 1.2 2.9.1.2.2.5 0 .8-.1.3-.2.5-.4.7-.2.3-.4.5-.6.8-.2.2-.4.5-.2.9.2.4 1 1.7 2.2 2.7 1.5 1.3 2.8 1.7 3.2 1.9.4.2.7.2.9-.1.3-.3 1.1-1.3 1.4-1.7.3-.4.6-.4 1-.2.4.1 2.6 1.2 3 1.4.4.2.7.3.8.5.1.2.1 1.1-.2 2z" fill="#FFFFFF" />
        </svg>
      );

    case 'discord':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Discord brand logo">
          <rect width="48" height="48" rx="12" fill="#5865F2" />
          <path d="M33.2 15.6A21 21 0 0 0 28 14l-.7 1.4a19 19 0 0 0-6.6 0L20 14a21 21 0 0 0-5.2 1.6C11.4 20.6 10.5 25.5 11 30.3a21 21 0 0 0 6.4 3.2l1.4-2.2a13 13 0 0 1-2-.9l.5-.4a15 15 0 0 0 13.4 0l.5.4c-.6.4-1.3.7-2 .9l1.4 2.2a21 21 0 0 0 6.4-3.2c.6-5.5-.9-10.3-3.8-14.7zM19.5 27.3c-1.2 0-2.2-1.1-2.2-2.5s1-2.5 2.2-2.5 2.2 1.1 2.2 2.5-1 2.5-2.2 2.5zm9 0c-1.2 0-2.2-1.1-2.2-2.5s1-2.5 2.2-2.5 2.2 1.1 2.2 2.5-1 2.5-2.2 2.5z" fill="#FFFFFF" />
        </svg>
      );

    case 'youtube':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="YouTube brand logo">
          <rect width="48" height="48" rx="12" fill="#FFFFFF" />
          <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          <rect x="8" y="13" width="32" height="22" rx="6" fill="#FF0000" />
          <polygon points="21,19 31,24 21,29" fill="#FFFFFF" />
        </svg>
      );

    case 'zoom':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Zoom brand logo">
          <rect width="48" height="48" rx="12" fill="#2D8CFF" />
          <rect x="10" y="16" width="19" height="16" rx="3.5" fill="#FFFFFF" />
          <path d="M31 20.5l7-4.5v16l-7-4.5v-7z" fill="#FFFFFF" />
        </svg>
      );

    case 'google-calendar':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google Calendar brand logo">
          <rect width="48" height="48" rx="12" fill="#FFFFFF" />
          <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          <rect x="11" y="11" width="26" height="7" rx="2" fill="#4285F4" />
          <rect x="11" y="18" width="26" height="19" rx="2" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="24" y="31.5" textAnchor="middle" fill="#1967D2" fontSize="12" fontWeight="900" fontFamily="system-ui, sans-serif">31</text>
        </svg>
      );

    case 'google-meet':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google Meet brand logo">
          <rect width="48" height="48" rx="12" fill="#F8FAFC" />
          <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          <rect x="10" y="15" width="19" height="18" rx="3" fill="#00AC47" />
          <polygon points="29,21 38,14.5 38,33.5 29,27" fill="#00832D" />
          <rect x="10" y="15" width="9" height="9" rx="2" fill="#2684FC" />
          <rect x="10" y="24" width="9" height="9" rx="2" fill="#FFBA00" />
        </svg>
      );

    case 'google-form':
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google Forms brand logo">
          <rect width="48" height="48" rx="12" fill="#7248B9" />
          <rect x="13" y="10" width="22" height="28" rx="2.5" fill="#FFFFFF" />
          <circle cx="17.5" cy="18" r="1.6" fill="#7248B9" />
          <rect x="21" y="16.8" width="10" height="2.4" rx="1" fill="#7248B9" />
          <circle cx="17.5" cy="24" r="1.6" fill="#7248B9" />
          <rect x="21" y="22.8" width="10" height="2.4" rx="1" fill="#7248B9" />
          <circle cx="17.5" cy="30" r="1.6" fill="#7248B9" />
          <rect x="21" y="28.8" width="10" height="2.4" rx="1" fill="#7248B9" />
        </svg>
      );

    default: {
      const spec = GENERIC_BRAND_SPECS[slug] || {
        bg: '#1D4ED8',
        fg: '#FFFFFF',
        accent: '#A3E635',
        mark: slug.slice(0, 3).toUpperCase(),
        label: slug,
        badgeType: 'nodes' as const,
      };
      const gradId = `brand-grad-${slug}`;
      return (
        <svg viewBox="0 0 48 48" className={className} role="img" aria-label={`${spec.label} brand logo`}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={spec.bg} />
              <stop offset="100%" stopColor={spec.bgEnd || spec.bg} />
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx="12" fill={`url(#${gradId})`} />
          {/* Subtle decorative icon pattern */}
          {spec.badgeType === 'bolt' && (
            <path d="M27 8l-9 13h7l-2 11 9-13h-7z" fill={spec.accent} opacity="0.24" />
          )}
          {spec.badgeType === 'nodes' && (
            <g stroke={spec.accent} strokeWidth="1.6" opacity="0.28" fill="none">
              <circle cx="13" cy="13" r="2.5" />
              <circle cx="35" cy="13" r="2.5" />
              <circle cx="35" cy="35" r="2.5" />
              <line x1="15.5" y1="13" x2="32.5" y2="13" />
              <line x1="35" y1="15.5" x2="35" y2="32.5" />
            </g>
          )}
          {spec.badgeType === 'chat' && (
            <path
              d="M11 13h26v16H21l-6 5v-5h-4z"
              fill={spec.accent}
              opacity="0.2"
            />
          )}
          {spec.badgeType === 'mail' && (
            <path
              d="M10 15h28v18H10z M10 15l14 10 14-10"
              stroke={spec.accent}
              strokeWidth="1.8"
              fill="none"
              opacity="0.28"
            />
          )}
          {spec.badgeType === 'chart' && (
            <g fill={spec.accent} opacity="0.25">
              <rect x="11" y="25" width="5" height="12" rx="1.5" />
              <rect x="21.5" y="18" width="5" height="19" rx="1.5" />
              <rect x="32" y="12" width="5" height="25" rx="1.5" />
            </g>
          )}
          {spec.badgeType === 'wave' && (
            <path
              d="M8 29c5-7 11-7 16 0s11 7 16 0"
              fill="none"
              stroke={spec.accent}
              strokeWidth="2.5"
              opacity="0.3"
            />
          )}
          {spec.badgeType === 'hex' && (
            <polygon
              points="24,8 38,16 38,32 24,40 10,32 10,16"
              fill="none"
              stroke={spec.accent}
              strokeWidth="2"
              opacity="0.25"
            />
          )}
          {spec.badgeType === 'board' && (
            <g fill={spec.accent} opacity="0.22">
              <rect x="11" y="12" width="11" height="24" rx="2" />
              <rect x="26" y="12" width="11" height="16" rx="2" />
            </g>
          )}
          <text
            x="24"
            y="29"
            textAnchor="middle"
            fill={spec.fg}
            fontSize={spec.mark.length >= 4 ? '11.5' : spec.mark.length === 3 ? '13.5' : '16.5'}
            fontWeight="900"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="-0.4"
          >
            {spec.mark}
          </text>
          <circle cx="38" cy="10" r="3" fill={spec.accent} />
        </svg>
      );
    }
  }
};
