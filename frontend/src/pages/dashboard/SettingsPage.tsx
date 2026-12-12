import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, Copy, KeyRound, PlugZap, Shield, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest, ApiError, getApiBaseUrl } from '../../lib/api';
import { formatDateTime } from '../../lib/format';
import { McpTokenRecord } from '../../types';

const profileSchema = z.object({
  name: z.string().min(2, 'Name is required').max(100),
  organizationName: z.string().min(2, 'Organization name is required').max(120),
  contactEmail: z.string().email('Valid email required').optional().or(z.literal('')),
  contactPhone: z.string().max(30).optional().or(z.literal('')),
  website: z.string().url('Enter a valid URL').optional().or(z.literal('')),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

type ProfileValues = z.infer<typeof profileSchema>;
type PasswordValues = z.infer<typeof passwordSchema>;

export function SettingsPage() {
  const { user, refreshProfile } = useAuth();
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);
  const [pwdErr, setPwdErr] = useState<string | null>(null);

  const [mcpEndpoint, setMcpEndpoint] = useState(`${getApiBaseUrl()}/mcp`);
  const [tokens, setTokens] = useState<McpTokenRecord[]>([]);
  const [tokenLabel, setTokenLabel] = useState('Claude Desktop');
  const [newlyCreatedToken, setNewlyCreatedToken] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      organizationName: user?.organization.name ?? '',
      contactEmail: user?.organization.contactEmail ?? '',
      contactPhone: user?.organization.contactPhone ?? '',
      website: user?.organization.website ?? '',
    },
  });

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
  });

  const loadTokens = useCallback(async () => {
    try {
      const res = await apiRequest<{ mcpEndpoint: string; tokens: McpTokenRecord[] }>(
        '/api/settings/mcp-tokens',
      );
      setMcpEndpoint(res.mcpEndpoint);
      setTokens(res.tokens);
    } catch {
      // Ignore silent load errors
    }
  }, []);

  useEffect(() => {
    void loadTokens();
  }, [loadTokens]);

  const onSaveProfile = async (values: ProfileValues) => {
    setProfileMsg(null);
    setProfileErr(null);
    try {
      await apiRequest('/api/settings/profile', {
        method: 'PATCH',
        body: JSON.stringify(values),
      });
      await refreshProfile();
      setProfileMsg('Profile and organization settings saved.');
    } catch (err) {
      setProfileErr(err instanceof ApiError ? err.message : 'Failed to update settings.');
    }
  };

  const onChangePassword = async (values: PasswordValues) => {
    setPwdMsg(null);
    setPwdErr(null);
    try {
      await apiRequest('/api/settings/password', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      passwordForm.reset();
      setPwdMsg('Password updated successfully.');
    } catch (err) {
      setPwdErr(err instanceof ApiError ? err.message : 'Failed to update password.');
    }
  };

  const handleGenerateToken = async () => {
    if (!tokenLabel.trim()) return;
    const res = await apiRequest<{ token: string }>('/api/settings/mcp-tokens', {
      method: 'POST',
      body: JSON.stringify({ name: tokenLabel.trim() }),
    });
    setNewlyCreatedToken(res.token);
    await loadTokens();
  };

  const handleRevokeToken = async (tokenId: string) => {
    await apiRequest(`/api/settings/mcp-tokens/${tokenId}`, { method: 'DELETE' });
    await loadTokens();
  };

  const copyValue = async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const claudeConfigSnippet = JSON.stringify(
    {
      mcpServers: {
        eventflow: {
          command: 'npx',
          args: [
            '-y',
            'mcp-remote',
            mcpEndpoint,
            '--header',
            `Authorization:Bearer ${newlyCreatedToken || '<YOUR_EVENTFLOW_MCP_TOKEN>'}`,
          ],
        },
      },
    },
    null,
    2,
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your profile, organization info, password, and remote Claude MCP access tokens.
        </p>
      </div>

      {/* MCP Connection & Token Section */}
      <section className="card-3d p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#B84A62] p-2.5 text-white shadow-[0_3px_0_0_#8F3247]">
              <PlugZap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Claude Remote MCP Connection
              </h2>
              <p className="text-xs text-slate-500">
                Connect Claude Desktop, Claude Code, or Claude.ai via Streamable HTTP.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            Zero AI Inside App
          </span>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="rounded-xl border border-rose-100 bg-[#FFF7F9] p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Remote Streamable HTTP MCP Endpoint
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-3">
                <code className="truncate text-sm font-bold text-[#9F3A52]">{mcpEndpoint}</code>
                <button
                  type="button"
                  onClick={() => copyValue('endpoint', mcpEndpoint)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-rose-50"
                >
                  {copiedKey === 'endpoint' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy URL
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Mint token */}
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={tokenLabel}
                onChange={(e) => setTokenLabel(e.target.value)}
                placeholder="Token label (e.g. Claude Desktop)"
                className="min-w-[220px] flex-1 rounded-xl border border-rose-200 px-3 py-2 text-sm focus:border-[#B84A62] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleGenerateToken}
                className="btn-3d-maroon inline-flex items-center gap-2 px-4 py-2 text-sm font-bold"
              >
                <KeyRound className="h-4 w-4" />
                Generate MCP Token
              </button>
            </div>

            {newlyCreatedToken ? (
              <div className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-4">
                <div>
                  <p className="text-xs font-bold text-amber-900">
                    1. Claude.ai Custom Connector URL (paste directly into Claude.ai → Connectors):
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2 font-mono text-xs text-[#9F3A52]">
                    <span className="truncate">{`${mcpEndpoint}?token=${newlyCreatedToken}`}</span>
                    <button
                      type="button"
                      onClick={() =>
                        copyValue('connectorUrl', `${mcpEndpoint}?token=${newlyCreatedToken}`)
                      }
                      className="btn-3d-maroon shrink-0 px-2.5 py-1 font-sans text-xs font-bold"
                    >
                      {copiedKey === 'connectorUrl' ? 'Copied!' : 'Copy Connector URL'}
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-amber-900">
                    2. Raw MCP Token (will not be shown in full again):
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2 font-mono text-xs text-slate-900">
                    <span className="truncate">{newlyCreatedToken}</span>
                    <button
                      type="button"
                      onClick={() => copyValue('token', newlyCreatedToken)}
                      className="shrink-0 rounded bg-amber-100 px-2.5 py-1 font-sans text-xs font-semibold text-amber-900 hover:bg-amber-200"
                    >
                      {copiedKey === 'token' ? 'Copied!' : 'Copy Token'}
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Step-by-Step Guide right beside the token */}
          <div className="rounded-2xl border border-rose-200 bg-[#FFF7F9] p-5 shadow-[0_4px_0_0_#F7DCE3] lg:col-span-5">
            <h3 className="text-sm font-extrabold text-[#9F3A52]">
              How to Connect with Your Token (4 Steps)
            </h3>
            <ol className="mt-3 space-y-2.5 text-xs text-slate-700">
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B84A62] text-[11px] font-bold text-white">
                  1
                </span>
                <span>
                  Click <strong>Generate MCP Token</strong> on the left to create your scoped key.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B84A62] text-[11px] font-bold text-white">
                  2
                </span>
                <span>
                  Click <strong>Copy Connector URL</strong> (it already includes your{' '}
                  <code>?token=...</code>).
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B84A62] text-[11px] font-bold text-white">
                  3
                </span>
                <span>
                  In <strong>Claude.ai</strong>, open{' '}
                  <strong>Settings → Connectors → Add custom connector</strong> and paste the URL.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B84A62] text-[11px] font-bold text-white">
                  4
                </span>
                <span>
                  Leave Sign-in as <strong>No sign-in</strong>, click <strong>Add</strong>, and
                  start managing events in chat!
                </span>
              </li>
            </ol>

            <div className="mt-4 rounded-xl border border-rose-200 bg-white p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  First Prompt to Try
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyValue(
                      'samplePrompt',
                      'Create a national-level hackathon called InnovateX 2027 on March 15, 2027 from 09:00 to 21:00, registration deadline March 10, 2027, capacity 200, registration fee 299 INR, at SRM University AP.',
                    )
                  }
                  className="text-[11px] font-bold text-[#9F3A52] hover:underline"
                >
                  {copiedKey === 'samplePrompt' ? 'Copied!' : 'Copy Prompt'}
                </button>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                &ldquo;Create a national-level hackathon called InnovateX 2027 on March 15, 2027,
                capacity 200, fee ₹299 at SRM University AP.&rdquo;
              </p>
            </div>
          </div>
        </div>

        {/* Config snippet */}
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-700">
              Claude Desktop Config (`claude_desktop_config.json`)
            </p>
            <button
              type="button"
              onClick={() => copyValue('config', claudeConfigSnippet)}
              className="text-xs font-bold text-[#9F3A52] hover:underline"
            >
              {copiedKey === 'config' ? 'Copied JSON!' : 'Copy JSON'}
            </button>
          </div>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100">
            {claudeConfigSnippet}
          </pre>
        </div>

        {/* Active tokens */}
        <div className="mt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Active MCP Tokens ({tokens.length})
          </h3>
          {tokens.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">
              No active tokens yet. Generate one above to connect Claude.
            </p>
          ) : (
            <div className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200">
              {tokens.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500">
                      Prefix: <code>{t.tokenPrefix}...</code> · Created{' '}
                      {formatDateTime(t.createdAt)}
                      {t.lastUsedAt ? ` · Last used ${formatDateTime(t.lastUsedAt)}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRevokeToken(t.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Revoke
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Profile & Password */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Profile &amp; Organization</h2>
          {profileMsg ? (
            <div className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
              {profileMsg}
            </div>
          ) : null}
          {profileErr ? (
            <div className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {profileErr}
            </div>
          ) : null}

          <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Your Name</label>
              <input
                type="text"
                {...profileForm.register('name')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Organization Name
              </label>
              <input
                type="text"
                {...profileForm.register('organizationName')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Contact Email</label>
              <input
                type="email"
                {...profileForm.register('contactEmail')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Contact Phone</label>
              <input
                type="text"
                {...profileForm.register('contactPhone')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Website</label>
              <input
                type="url"
                {...profileForm.register('website')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={profileForm.formState.isSubmitting}
              className="btn-3d-maroon px-4 py-2 text-sm font-bold"
            >
              {profileForm.formState.isSubmitting ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#B84A62]" />
            <h2 className="text-base font-bold text-slate-900">Security &amp; Password</h2>
          </div>

          {pwdMsg ? (
            <div className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
              {pwdMsg}
            </div>
          ) : null}
          {pwdErr ? (
            <div className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {pwdErr}
            </div>
          ) : null}

          <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Current Password
              </label>
              <input
                type="password"
                {...passwordForm.register('currentPassword')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">New Password</label>
              <input
                type="password"
                {...passwordForm.register('newPassword')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              {passwordForm.formState.errors.newPassword ? (
                <p className="mt-1 text-xs text-rose-600">
                  {passwordForm.formState.errors.newPassword.message}
                </p>
              ) : null}
            </div>
            <button
              type="submit"
              disabled={passwordForm.formState.isSubmitting}
              className="rounded-lg border border-slate-300 bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              {passwordForm.formState.isSubmitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
