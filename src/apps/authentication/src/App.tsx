import React, { useState, useEffect } from 'react';
import {
  AuthScreen,
  Company,
  Branch,
  UserRole,
  UserProfile,
  SecurityStateType,
  BusinessRegistrationData,
} from './types';
import {
  MOCK_COMPANIES,
  MOCK_USER_PROFILE,
  MOCK_REGISTRATION_DEFAULT,
} from './data/mockData';
import { getCurrencySymbol } from './data/worldGeoCurrencyData';
import { recordBranchVisit } from './utils/branchActivityTracker';
import { DEMO_COMPANIES, openDemoWorkspace } from './data/demoCompanies';

// Layout & Common
import { AuthLayout, SIGNUP_STEP3_SECURITY_BENEFITS } from './components/layout/AuthLayout';
import { LogoutModal } from './components/auth/LogoutModal';

// Auth Views
import { SignInView } from './components/auth/SignInView';
import { SignUpPersonalView } from './components/auth/SignUpPersonalView';
import { SignUpBusinessView } from './components/auth/SignUpBusinessView';
import { EmailVerificationView } from './components/auth/EmailVerificationView';
import { BusinessSetupView, type BusinessSetupSubmission } from './components/auth/BusinessSetupView';
import { SignUpCompleteView } from './components/auth/SignUpCompleteView';
import { TwoFactorView } from './components/auth/TwoFactorView';
import { ForgotPasswordView } from './components/auth/ForgotPasswordView';
import { ResetPasswordView } from './components/auth/ResetPasswordView';
import { CompanySelectionView } from './components/auth/CompanySelectionView';
import { BranchSelectionView } from './components/auth/BranchSelectionView';
import { WelcomeTransitionView } from './components/auth/WelcomeTransitionView';

// Dashboard & Security Views
import { DashboardView } from './components/dashboard/DashboardView';
import { SecuritySettingsView } from './components/security/SecuritySettingsView';
import { SecurityStatesView } from './components/security/SecurityStatesView';
import { ThemeToggle } from './components/common/ThemeToggle';
import { ConnectionStatusIndicator } from './components/common/ConnectionStatusIndicator';
import { LanguageSwitcher } from './components/common/LanguageSwitcher';
import { BrandedSplashScreen } from './components/common/BrandedSplashScreen';
import { IdleSessionWarningModal } from './components/auth/IdleSessionWarningModal';
import { useInactivityTimeout } from './hooks/useInactivityTimeout';

// Quick Demo Navigation Icons
import { Sparkles, CheckCircle2, AlertCircle, Menu, X } from 'lucide-react';
import { useToast } from './context/ToastContext';

const VALID_AUTH_SCREENS: ReadonlySet<string> = new Set([
  'signin',
  'signup-personal',
  'signup-business',
  'signup-verify',
  'signup-setup',
  'signup-complete',
  'forgot-password',
  'reset-password',
  'two-factor',
  'select-company',
  'select-branch',
  'welcome-transition',
  'dashboard',
  'security-state',
  'security-settings',
]);

function resolveScreenFromUrl(): AuthScreen {
  if (typeof window === 'undefined') return 'signin';
  const screenParam = new URLSearchParams(window.location.search).get('screen');
  if (screenParam && VALID_AUTH_SCREENS.has(screenParam)) {
    return screenParam as AuthScreen;
  }
  return 'signin';
}

export default function App() {
  const toast = useToast();
  // Current Active Screen (defaults to Sign In, respects explicit ?screen=... links)
  const [currentScreen, setCurrentScreen] = useState<AuthScreen>(resolveScreenFromUrl);
  // "Explore Demo" (header) links straight to ?screen=select-company: show the live demo companies.
  const [isDemoExplorer, setIsDemoExplorer] = useState<boolean>(() => resolveScreenFromUrl() === 'select-company');

  useEffect(() => {
    const syncScreen = () => {
      const screenParam = new URLSearchParams(window.location.search).get('screen');
      if (screenParam && VALID_AUTH_SCREENS.has(screenParam)) {
        setCurrentScreen(screenParam as AuthScreen);
        setIsDemoExplorer(screenParam === 'select-company');
      }
    };
    window.addEventListener('popstate', syncScreen);
    return () => window.removeEventListener('popstate', syncScreen);
  }, []);

  // Active Tenant & Session Context
  const [companies, setCompanies] = useState<Company[]>(MOCK_COMPANIES);
  const [selectedCompany, setSelectedCompany] = useState<Company>(MOCK_COMPANIES[0]);
  const [selectedBranch, setSelectedBranch] = useState<Branch>(MOCK_COMPANIES[0].branches[0]);
  const [currentRole, setCurrentRole] = useState<UserRole>('business_owner');
  const [userProfile, setUserProfile] = useState<UserProfile>(MOCK_USER_PROFILE as UserProfile);

  // Registration Multi-Step State
  const [registrationData, setRegistrationData] = useState<BusinessRegistrationData>(
    MOCK_REGISTRATION_DEFAULT as BusinessRegistrationData
  );

  // Security Simulation & Session Timeout State
  const [activeSecurityState, setActiveSecurityState] =
    useState<SecurityStateType>('new-device');
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isMobileFlowMenuOpen, setIsMobileFlowMenuOpen] = useState(false);
  const [sessionTimeoutMinutes, setSessionTimeoutMinutes] = useState(15);

  const isAuthenticatedSession =
    !isDemoExplorer && (currentScreen === 'dashboard' ||
    currentScreen === 'security-settings' ||
    currentScreen === 'select-company' ||
    currentScreen === 'select-branch' ||
    currentScreen === 'welcome-transition');

  const {
    isWarningOpen: isIdleWarningOpen,
    remainingSeconds: idleRemainingSeconds,
    staySignedIn: handleStaySignedIn,
    triggerIdleWarningNow,
  } = useInactivityTimeout({
    enabled: isAuthenticatedSession,
    timeoutMinutes: sessionTimeoutMinutes,
    warningDurationSeconds: 60,
    onTimeoutLogout: () => {
      setIsLogoutModalOpen(false);
      toast.warning(
        'Session Timed Out',
        'You were automatically signed out due to inactivity.'
      );
      setCurrentScreen('signin');
    },
  });

  // --- HANDLERS FOR SIGN IN ---
  const handleSignInSuccess = (role: UserRole, requires2FA = true) => {
    setCurrentRole(role);
    setUserProfile((prev) => ({ ...prev, role }));

    if (requires2FA) {
      setCurrentScreen('two-factor');
    } else {
      setCurrentScreen('select-company');
    }
  };

  // --- HANDLERS FOR 2FA ---
  const handle2FAVerified = () => {
    toast.success(
      'Two-Factor Authentication Confirmed',
      'Session authenticated with secure hardware-level verification.'
    );
    setCurrentScreen('select-company');
  };

  // --- HANDLERS FOR MULTI-STEP REGISTRATION ---
  const handlePersonalStepComplete = (data: {
    firstName: string;
    lastName: string;
    workEmail: string;
    phoneNumber: string;
    password: string;
    confirmPassword: string;
  }) => {
    setRegistrationData((prev) => ({ ...prev, ...data }));
    setCurrentScreen('signup-business');
  };

  const handleBusinessStepComplete = (data: {
    businessName: string;
    businessType: string;
    country: string;
    stateRegion: string;
    currency: string;
    businessSize: 'Micro' | 'Small' | 'Medium' | 'Large';
  }) => {
    setRegistrationData((prev) => ({ ...prev, ...data }));
    setCurrentScreen('signup-verify');
  };

  const handleVerificationComplete = () => {
    setRegistrationData((prev) => ({ ...prev, emailVerified: true }));
    setCurrentScreen('signup-setup');
  };

  const handleSetupComplete = (data: Partial<BusinessSetupSubmission>) => {
    setRegistrationData((prev) => ({
      ...prev,
      ...data,
    }));
    // Add the new company to our mock companies list
    const newComp: Company = {
      id: `comp_${Date.now()}`,
      name: registrationData.businessName || 'New Registered Business Ltd',
      industry: registrationData.businessType || 'Retail & Supermarket',
      location: `${registrationData.stateRegion}, ${registrationData.country}`,
      country: registrationData.country,
      branchesCount: 1,
      warehousesCount: 1,
      userRole: 'business_owner',
      currency: registrationData.currency,
      currencySymbol: getCurrencySymbol(registrationData.currency),
      financialYearStart: data.financialYearStart || registrationData.financialYearStart,
      branches: [
        {
          id: `br_${Date.now()}`,
          name: 'Head Office & Main Store',
          location: data.businessAddress || 'Commercial Boulevard',
          state: registrationData.stateRegion,
          code: 'HQ-01',
          isHeadOffice: true,
          phone: registrationData.phoneNumber,
          managerName: `${registrationData.firstName} ${registrationData.lastName}`,
        },
      ],
    };

    setCompanies((prev) => [newComp, ...prev]);
    setSelectedCompany(newComp);
    setSelectedBranch(newComp.branches[0]);
    setCurrentRole('business_owner');

    setCurrentScreen('signup-complete');
  };

  // --- HANDLERS FOR FORGOT / RESET PASSWORD ---
  const handleProceedToReset = (email: string) => {
    setCurrentScreen('reset-password');
  };

  // --- HANDLERS FOR COMPANY & BRANCH SELECTION ---
  const handleSelectCompany = (company: Company) => {
    // Live demo workspaces open in a new tab instead of the local branch flow.
    if (company.demoUrl) {
      openDemoWorkspace(company);
      return;
    }
    setSelectedCompany(company);
    setCurrentRole(company.userRole);
    toast.info('Entity Selected', `Switched organization profile to ${company.name}.`);
    setCurrentScreen('select-branch');
  };

  const handleSelectBranch = (branch: Branch) => {
    recordBranchVisit(selectedCompany.id, branch.id, 'Branch Selected');
    setSelectedBranch(branch);
    toast.success('Branch Operating Node Set', `Loaded branch ledger for ${branch.name} (${branch.code}).`);
    setCurrentScreen('welcome-transition');
  };

  // --- HANDLER FOR DASHBOARD ENTRY ---
  const handleEnterDashboard = () => {
    setCurrentScreen('dashboard');
  };

  // --- HANDLERS FOR LOGOUT ---
  const handleConfirmLogout = () => {
    setIsLogoutModalOpen(false);
    toast.info('Logged Out', 'You have been securely signed out of MsmeBooks.');
    setCurrentScreen('signin');
  };

  // --- HANDLERS FOR SECURITY SIMULATIONS ---
  const handleTriggerSecurityState = (stateType: SecurityStateType) => {
    setActiveSecurityState(stateType);
    setCurrentScreen('security-state');
  };

  const handleQuickSwitchBranch = (branch: Branch) => {
    recordBranchVisit(selectedCompany.id, branch.id, 'Quick Branch Switch');
    setSelectedBranch(branch);
    toast.success(
      'Branch Switched',
      `Active workspace switched to ${branch.name} (${branch.code}).`
    );
  };

  const handleUpdateFiscalYearStart = (companyId: string, nextStart: string) => {
    setCompanies((prev) =>
      prev.map((c) => (c.id === companyId ? { ...c, financialYearStart: nextStart } : c))
    );
    setSelectedCompany((prev) =>
      prev.id === companyId ? { ...prev, financialYearStart: nextStart } : prev
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-[#071727] flex flex-col font-sans selection:bg-[#84CC16]/30 selection:text-[#072644] transition-colors">
      <BrandedSplashScreen />
      {/* =========================================================================
          VIEW SWITCHER & ROUTER
          Renders appropriate layout shell based on active screen
          ========================================================================= */}
      <div className="flex-1 flex flex-col">
        {/* --- SIGN IN --- */}
        {currentScreen === 'signin' && (
          <AuthLayout visualType="supermarket">
            <SignInView
              onSignIn={(email, role) => handleSignInSuccess(role || 'business_owner')}
              onDirectRoleSignIn={(role) => handleSignInSuccess(role)}
              onNavigateToSignUp={() => setCurrentScreen('signup-personal')}
              onNavigateToForgotPassword={() => setCurrentScreen('forgot-password')}
              onTriggerSecurityState={handleTriggerSecurityState}
            />
          </AuthLayout>
        )}

        {/* --- TWO-FACTOR AUTH (2FA) --- */}
        {currentScreen === 'two-factor' && (
          <AuthLayout visualType="security">
            <TwoFactorView
              userPhone={userProfile.phone}
              userEmail={userProfile.email}
              onVerify={handle2FAVerified}
              onBackToSignIn={() => setCurrentScreen('signin')}
            />
          </AuthLayout>
        )}

        {/* --- REGISTRATION STEP 1: PERSONAL --- */}
        {currentScreen === 'signup-personal' && (
          <AuthLayout visualType="pharmacy">
            <SignUpPersonalView
              initialData={{
                firstName: registrationData.firstName,
                lastName: registrationData.lastName,
                workEmail: registrationData.workEmail,
                phoneNumber: registrationData.phoneNumber,
                password: registrationData.password,
                confirmPassword: registrationData.confirmPassword,
              }}
              onContinue={handlePersonalStepComplete}
              onNavigateToSignIn={() => setCurrentScreen('signin')}
            />
          </AuthLayout>
        )}

        {/* --- REGISTRATION STEP 2: BUSINESS --- */}
        {currentScreen === 'signup-business' && (
          <AuthLayout visualType="realestate">
            <SignUpBusinessView
              initialData={{
                businessName: registrationData.businessName,
                businessType: registrationData.businessType,
                country: registrationData.country,
                stateRegion: registrationData.stateRegion,
                currency: registrationData.currency,
                businessSize: registrationData.businessSize,
              }}
              onContinue={handleBusinessStepComplete}
              onBack={() => setCurrentScreen('signup-personal')}
            />
          </AuthLayout>
        )}

        {/* --- REGISTRATION STEP 3: EMAIL VERIFICATION --- */}
        {currentScreen === 'signup-verify' && (
          <AuthLayout visualType="security" benefits={SIGNUP_STEP3_SECURITY_BENEFITS}>
            <EmailVerificationView
              email={registrationData.workEmail}
              onVerified={handleVerificationComplete}
              onBack={() => setCurrentScreen('signup-business')}
            />
          </AuthLayout>
        )}

        {/* --- REGISTRATION STEP 4: BUSINESS SETUP --- */}
        {currentScreen === 'signup-setup' && (
          <AuthLayout visualType="hospitality">
            <BusinessSetupView
              initialData={{
                businessAddress: registrationData.businessAddress,
                taxIdNumber: registrationData.taxIdNumber,
                subdomain: registrationData.subdomain,
                financialYearStart: registrationData.financialYearStart,
                website: registrationData.website,
                selectedPlan: registrationData.selectedPlan,
              }}
              businessName={registrationData.businessName}
              onComplete={handleSetupComplete}
              onSkip={() => handleSetupComplete(registrationData)}
            />
          </AuthLayout>
        )}

        {/* --- REGISTRATION STEP 5: REGISTRATION COMPLETE --- */}
        {currentScreen === 'signup-complete' && (
          <AuthLayout visualType="supermarket">
            <SignUpCompleteView
              businessName={registrationData.businessName}
              userEmail={registrationData.workEmail}
              userPassword={registrationData.password}
              subdomain={registrationData.subdomain}
              onProceed={() => setCurrentScreen('select-branch')}
              onGoToLogin={() => setCurrentScreen('signin')}
            />
          </AuthLayout>
        )}

        {/* --- FORGOT PASSWORD --- */}
        {currentScreen === 'forgot-password' && (
          <AuthLayout visualType="security" benefits={SIGNUP_STEP3_SECURITY_BENEFITS}>
            <ForgotPasswordView
              onBackToSignIn={() => setCurrentScreen('signin')}
              onProceedToReset={handleProceedToReset}
            />
          </AuthLayout>
        )}

        {/* --- RESET PASSWORD --- */}
        {currentScreen === 'reset-password' && (
          <AuthLayout visualType="security">
            <ResetPasswordView
              onSuccessSignIn={() => setCurrentScreen('signin')}
            />
          </AuthLayout>
        )}

        {/* --- COMPANY / WORKSPACE SELECTION --- */}
        {currentScreen === 'select-company' && (
          <div className="flex-1 flex items-start justify-center px-2 pt-2 pb-6 sm:px-6 sm:pt-3 sm:pb-8 md:px-8 bg-gradient-to-b from-slate-50 to-slate-100 dark:from-[#071626] dark:to-[#040D17] transition-colors">
            {isDemoExplorer ? (
              <CompanySelectionView
                demoMode
                companies={DEMO_COMPANIES}
                selectedCompanyId={DEMO_COMPANIES[0].id}
                userName={userProfile.firstName}
                onSelectCompany={openDemoWorkspace}
                onRegisterNewBusiness={() => {
                  setIsDemoExplorer(false);
                  setCurrentScreen('signup-personal');
                }}
                onSignOut={() => {
                  setIsDemoExplorer(false);
                  setCurrentScreen('signin');
                }}
              />
            ) : (
              <CompanySelectionView
                companies={[...companies, ...DEMO_COMPANIES]}
                selectedCompanyId={selectedCompany.id}
                userName={userProfile.firstName}
                onSelectCompany={handleSelectCompany}
                onRegisterNewBusiness={() => setCurrentScreen('signup-personal')}
                onSignOut={() => setIsLogoutModalOpen(true)}
              />
            )}
          </div>
        )}

        {/* --- BRANCH SELECTION --- */}
        {currentScreen === 'select-branch' && (
          <div className="flex-1 flex items-start sm:items-center justify-center p-2 sm:p-6 md:p-8 bg-gradient-to-b from-slate-50 to-slate-100 dark:from-[#071626] dark:to-[#040D17] transition-colors">
            <BranchSelectionView
              company={selectedCompany}
              selectedBranchId={selectedBranch.id}
              onSelectBranch={handleSelectBranch}
              onBackToCompanies={() => setCurrentScreen('select-company')}
            />
          </div>
        )}

        {/* --- WELCOME TRANSITION SCREEN --- */}
        {currentScreen === 'welcome-transition' && (
          <div className="flex-1 flex items-start sm:items-center justify-center p-2 sm:p-6 md:p-8 bg-gradient-to-b from-slate-50 to-slate-100 dark:from-[#071626] dark:to-[#040D17] transition-colors">
            <WelcomeTransitionView
              userName={userProfile.firstName}
              company={selectedCompany}
              branch={selectedBranch}
              role={currentRole}
              onEnterDashboard={handleEnterDashboard}
            />
          </div>
        )}

        {/* --- DASHBOARD ENTRY EXPERIENCE --- */}
        {currentScreen === 'dashboard' && (
          <DashboardView
            company={selectedCompany}
            branch={selectedBranch}
            role={currentRole}
            userName={`${userProfile.firstName} ${userProfile.lastName}`}
            onSwitchCompany={() => setCurrentScreen('select-company')}
            onSwitchBranch={() => setCurrentScreen('select-branch')}
            onQuickSelectBranch={handleQuickSwitchBranch}
            onUpdateFiscalYearStart={handleUpdateFiscalYearStart}
            onSwitchRole={(r) => {
              setCurrentRole(r);
              setUserProfile((prev) => ({ ...prev, role: r }));
            }}
            onOpenSecuritySettings={() => setCurrentScreen('security-settings')}
            onTriggerSecurityState={handleTriggerSecurityState}
            onRequestLogout={() => setIsLogoutModalOpen(true)}
          />
        )}

        {/* --- SECURITY & LOGIN SETTINGS --- */}
        {currentScreen === 'security-settings' && (
          <div className="flex-1 p-0 sm:p-4 md:p-6 bg-gradient-to-b from-slate-50 to-slate-100 dark:from-[#071626] dark:to-[#040D17] flex items-start justify-center transition-colors">
            <SecuritySettingsView
              onBackToDashboard={() => setCurrentScreen('dashboard')}
              userEmail={userProfile.email}
              userPhone={userProfile.phone}
              role={currentRole}
              userName={userProfile.firstName}
              companyName={selectedCompany.name}
              onNavigateToResetPassword={() => setCurrentScreen('reset-password')}
              sessionTimeoutMinutes={sessionTimeoutMinutes}
              onSessionTimeoutChange={setSessionTimeoutMinutes}
              onTriggerIdleDemo={triggerIdleWarningNow}
            />
          </div>
        )}

        {/* --- SECURITY STATES SIMULATION (New Device, Expired, Unauthorized, Locked, Suspicious) --- */}
        {currentScreen === 'security-state' && (
          <div className="flex-1 flex items-start sm:items-center justify-center p-2 sm:p-6 md:p-8 bg-gradient-to-b from-slate-50 to-slate-100 dark:from-[#071626] dark:to-[#040D17] transition-colors">
            <SecurityStatesView
              stateType={activeSecurityState}
              onResolve={() => setCurrentScreen('dashboard')}
              onReturnToSignIn={() => setCurrentScreen('signin')}
            />
          </div>
        )}
      </div>


      {/* --- CONFIRMATION LOGOUT MODAL --- */}
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onConfirmLogout={handleConfirmLogout}
        onCancel={() => setIsLogoutModalOpen(false)}
        userName={userProfile.firstName}
        businessName={selectedCompany.name}
      />

      {/* --- INACTIVITY SESSION WARNING MODAL --- */}
      <IdleSessionWarningModal
        isOpen={isIdleWarningOpen}
        remainingSeconds={idleRemainingSeconds}
        timeoutMinutes={sessionTimeoutMinutes}
        onStaySignedIn={() => {
          handleStaySignedIn();
          toast.success(
            'Session Extended',
            'Your MsmeBooks workspace session has been kept active.'
          );
        }}
        onLogoutNow={() => {
          handleConfirmLogout();
        }}
      />
    </div>
  );
}
