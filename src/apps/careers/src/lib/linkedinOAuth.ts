export interface LinkedInOAuthProfile {
  sub: string;
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  emailVerified: boolean;
  avatarUrl?: string;
  country?: string;
  localeCountryCode?: string;
  suggestedLinkedinUrl?: string;
  syncedAt: string;
}

export type LinkedInOAuthPopupResult =
  | {
      ok: true;
      profile: LinkedInOAuthProfile;
    }
  | {
      ok: false;
      notConfigured: true;
      redirectUri: string;
      missingEnvVars?: string[];
      message: string;
    }
  | {
      ok: false;
      notConfigured?: false;
      cancelled?: boolean;
      message: string;
    };

export async function startLinkedInOAuthPopup(options: {
  mode: 'signin' | 'import' | 'company';
  role?: string;
}): Promise<LinkedInOAuthPopupResult> {
  try {
    const query = new URLSearchParams({
      mode: options.mode,
      role: options.role || 'candidate',
    });
    const urlRes = await fetch(`/api/auth/linkedin/url?${query.toString()}`);
    const urlJson = await urlRes.json().catch(() => null);

    if (!urlRes.ok || !urlJson) {
      return {
        ok: false,
        message: 'Could not initialize LinkedIn OAuth. Please try again.',
      };
    }

    if (!urlJson.configured || !urlJson.url) {
      return {
        ok: false,
        notConfigured: true,
        redirectUri: urlJson.redirectUri || `${window.location.origin}/auth/linkedin/callback`,
        missingEnvVars: urlJson.missingEnvVars,
        message:
          urlJson.message ||
          'LinkedIn OAuth credentials (LINKEDIN_CLIENT_ID & LINKEDIN_CLIENT_SECRET) are not configured yet.',
      };
    }

    const width = 600;
    const height = 720;
    const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
    const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));

    const popup = window.open(
      urlJson.url,
      'linkedin_oauth_popup',
      `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes`
    );

    if (!popup) {
      return {
        ok: false,
        message: 'Pop-up window was blocked by your browser. Please allow pop-ups and try again.',
      };
    }

    return await new Promise<LinkedInOAuthPopupResult>((resolve) => {
      let settled = false;
      let closeGraceTimer: number | null = null;
      let pollTimer: number | null = null;
      let overallTimeout: number | null = null;

      const cleanup = () => {
        window.removeEventListener('message', handleMessage);
        if (pollTimer !== null) window.clearInterval(pollTimer);
        if (closeGraceTimer !== null) window.clearTimeout(closeGraceTimer);
        if (overallTimeout !== null) window.clearTimeout(overallTimeout);
      };

      const finish = (result: LinkedInOAuthPopupResult) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(result);
      };

      const handleMessage = async (event: MessageEvent) => {
        const isAllowedOrigin =
          event.origin === window.location.origin ||
          event.origin.endsWith('.run.app') ||
          event.origin.startsWith('http://localhost') ||
          event.origin.startsWith('https://localhost');

        if (!isAllowedOrigin) return;

        const data = event.data;
        if (!data || typeof data !== 'object') return;

        if (data.type === 'LINKEDIN_OAUTH_ERROR') {
          finish({
            ok: false,
            cancelled: /cancel/i.test(String(data.error || '')),
            message: String(data.error || 'LinkedIn authentication failed.'),
          });
          return;
        }

        if (data.type === 'LINKEDIN_OAUTH_SUCCESS' && typeof data.exchangeCode === 'string') {
          try {
            const exchRes = await fetch('/api/auth/linkedin/exchange', {
              method: 'POST',
              credentials: 'same-origin',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ exchangeCode: data.exchangeCode }),
            });
            const exchJson = await exchRes.json().catch(() => null);
            if (!exchRes.ok || !exchJson?.success || !exchJson?.profile) {
              finish({
                ok: false,
                message: exchJson?.error || 'Could not retrieve verified LinkedIn profile.',
              });
              return;
            }
            finish({
              ok: true,
              profile: exchJson.profile as LinkedInOAuthProfile,
            });
          } catch (err: any) {
            finish({
              ok: false,
              message: err?.message || 'Network error while completing LinkedIn OAuth.',
            });
          }
        }
      };

      window.addEventListener('message', handleMessage);

      pollTimer = window.setInterval(() => {
        if (popup.closed && !settled && closeGraceTimer === null) {
          closeGraceTimer = window.setTimeout(() => {
            finish({
              ok: false,
              cancelled: true,
              message: 'LinkedIn sign-in window was closed before completing.',
            });
          }, 900);
        }
      }, 450);

      overallTimeout = window.setTimeout(() => {
        try {
          if (!popup.closed) popup.close();
        } catch {}
        finish({
          ok: false,
          message: 'LinkedIn authentication timed out. Please try again.',
        });
      }, 3 * 60 * 1000);
    });
  } catch (err: any) {
    return {
      ok: false,
      message: err?.message || 'Unable to start LinkedIn authentication.',
    };
  }
}

export interface LinkedInCompanyPost {
  id: string;
  text: string;
  publishedAt: string;
  url: string;
  authorName: string;
  authorVanityName: string;
  authorLogoUrl?: string;
  articleTitle?: string;
  articleUrl?: string;
  mediaUrl?: string;
  likesCount?: number;
  commentsCount?: number;
  repostsCount?: number;
  source: 'linkedin-rest-api' | 'linkedin-ugc-api' | 'linkedin-shares-api';
}

export interface LinkedInCompanyUpdatesResponse {
  success: boolean;
  configured: boolean;
  found?: boolean;
  authError?: boolean;
  canConnectOAuth?: boolean;
  authSource?: 'env_token' | 'oauth_session';
  vanityName?: string;
  companyLinkedinUrl?: string;
  redirectUri?: string;
  missingEnvVars?: string[];
  organization?: {
    id: string;
    urn: string;
    name: string;
    vanityName: string;
    logoUrl?: string;
    website?: string;
  };
  posts: LinkedInCompanyPost[];
  fetchedAt?: string;
  message?: string;
  error?: string;
}

export async function fetchLinkedInCompanyUpdates(params: {
  companyName: string;
  linkedinUrl?: string;
  refresh?: boolean;
  signal?: AbortSignal;
}): Promise<LinkedInCompanyUpdatesResponse> {
  const query = new URLSearchParams({
    companyName: params.companyName,
  });
  if (params.linkedinUrl) {
    query.set('linkedinUrl', params.linkedinUrl);
  }
  if (params.refresh) {
    query.set('refresh', '1');
  }

  const res = await fetch(`/api/linkedin/company-updates?${query.toString()}`, {
    method: 'GET',
    credentials: 'same-origin',
    signal: params.signal,
  });

  const data = (await res.json().catch(() => null)) as LinkedInCompanyUpdatesResponse | null;
  if (!data) {
    return {
      success: false,
      configured: false,
      posts: [],
      error: 'Unable to parse response from LinkedIn updates service.',
    };
  }

  return {
    ...data,
    posts: Array.isArray(data.posts) ? data.posts : [],
  };
}

