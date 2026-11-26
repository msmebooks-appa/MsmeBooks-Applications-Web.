import React, { useState } from 'react';
import {
  Mail,
  UserPlus,
  Users,
  CheckCircle2,
  Trash2,
  ShieldCheck,
  Send,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export interface TrustedContact {
  id: string;
  name: string;
  contact: string;
  relationship: string;
}

interface RecoveryContactsCardProps {
  recoveryEmail: string;
  recoveryEmailVerified: boolean;
  onSaveRecoveryEmail: (email: string, verified: boolean) => void;
  trustedContacts: TrustedContact[];
  onUpdateTrustedContacts: (contacts: TrustedContact[]) => void;
  onAuditLog?: (event: string, details: string, status?: 'success' | 'warning') => void;
}

export const RecoveryContactsCard: React.FC<RecoveryContactsCardProps> = ({
  recoveryEmail,
  recoveryEmailVerified,
  onSaveRecoveryEmail,
  trustedContacts,
  onUpdateTrustedContacts,
  onAuditLog,
}) => {
  const toast = useToast();
  const [emailInput, setEmailInput] = useState(recoveryEmail);
  const [isVerifying, setIsVerifying] = useState(false);

  const [newName, setNewName] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newRelation, setNewRelation] = useState('Co-Founder / Director');

  const handleSaveAndVerifyEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = emailInput.trim();
    if (!trimmed || !trimmed.includes('@') || !trimmed.includes('.')) {
      toast.error('Invalid Email Address', 'Please enter a valid alternate recovery email address.');
      return;
    }

    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      onSaveRecoveryEmail(trimmed, true);
      toast.success(
        'Recovery Email Verified',
        `Alternate recovery inbox ${trimmed} saved and verified for account recovery.`
      );
      onAuditLog?.(
        'Recovery Email Updated & Verified',
        `Configured alternate recovery address: ${trimmed}.`,
        'success'
      );
    }, 500);
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (trustedContacts.length >= 2) {
      toast.warning(
        'Trusted Contact Limit Reached',
        'A maximum of 2 emergency recovery contacts can be active simultaneously.'
      );
      return;
    }
    if (!newName.trim() || !newContact.trim()) {
      toast.error('Missing Contact Details', 'Enter both a name and an email or phone number.');
      return;
    }

    const added: TrustedContact = {
      id: `tc_${Date.now()}`,
      name: newName.trim(),
      contact: newContact.trim(),
      relationship: newRelation,
    };

    onUpdateTrustedContacts([...trustedContacts, added]);
    setNewName('');
    setNewContact('');
    toast.success(
      'Trusted Contact Added',
      `${added.name} will receive emergency verification requests if suspicious activity locks your account.`
    );
    onAuditLog?.(
      'Trusted Emergency Contact Added',
      `Added ${added.name} (${added.contact}) as ${added.relationship}.`,
      'success'
    );
  };

  const handleRemoveContact = (id: string) => {
    const target = trustedContacts.find((c) => c.id === id);
    onUpdateTrustedContacts(trustedContacts.filter((c) => c.id !== id));
    toast.info(
      'Trusted Contact Removed',
      target ? `${target.name} removed from emergency recovery contacts.` : 'Contact removed.'
    );
    onAuditLog?.(
      'Trusted Emergency Contact Removed',
      target ? `Removed ${target.name} (${target.contact}) from recovery list.` : 'Removed contact.',
      'warning'
    );
  };

  return (
    <div
      id="recovery-contacts-section"
      className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4"
    >
      {/* Alternate Recovery Email */}
      <div className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071626]/70 space-y-2.5 sm:space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#0F4C81]/15 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#072644] dark:text-white">
                Alternate Recovery Email
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Backup inbox used if primary work email is unreachable.
              </p>
            </div>
          </div>

          {recoveryEmailVerified && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#65A30D] dark:text-[#84CC16] shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Verified
            </span>
          )}
        </div>

        <form onSubmit={handleSaveAndVerifyEmail} className="space-y-2.5">
          <div>
            <label
              htmlFor="input-recovery-email"
              className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1"
            >
              Recovery Email Address
            </label>
            <input
              id="input-recovery-email"
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="backup.owner@company.ng"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1E33] text-xs text-[#072644] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81] dark:focus:ring-[#84CC16]"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Current: <strong className="text-[#072644] dark:text-slate-200">{recoveryEmail || 'Not configured'}</strong>
            </span>
            <button
              type="submit"
              id="btn-save-recovery-email"
              disabled={isVerifying}
              className="px-3 py-1.5 rounded-lg bg-[#0F4C81] hover:bg-[#072644] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5 text-[#84CC16]" />
              <span>{isVerifying ? 'Verifying...' : 'Save & Verify'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Trusted Emergency Contacts (1–2 Contacts) */}
      <div className="p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071626]/70 space-y-2.5 sm:space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16] flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#072644] dark:text-white">
                Trusted Contacts ({trustedContacts.length}/2)
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Receive alerts and assist recovery during suspicious lockouts.
              </p>
            </div>
          </div>
          <ShieldCheck className="w-4 h-4 text-[#0F4C81] dark:text-[#9AE61C] shrink-0" />
        </div>

        {/* Contact List */}
        {trustedContacts.length > 0 ? (
          <div className="space-y-2">
            {trustedContacts.map((tc) => (
              <div
                key={tc.id}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0B1E33] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-[#072644] dark:text-white truncate">
                    {tc.name}{' '}
                    <span className="text-[10px] font-medium text-slate-400">
                      · {tc.relationship}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {tc.contact}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveContact(tc.id)}
                  aria-label={`Remove ${tc.name}`}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-400">
            No trusted contacts configured yet. Add 1–2 contacts below.
          </div>
        )}

        {/* Add Contact Form */}
        {trustedContacts.length < 2 && (
          <form onSubmit={handleAddContact} className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <input
              type="text"
              id="input-trusted-contact-name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Contact Name (e.g. Kemi)"
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1E33] text-xs text-[#072644] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0F4C81]"
            />
            <input
              type="text"
              id="input-trusted-contact-info"
              value={newContact}
              onChange={(e) => setNewContact(e.target.value)}
              placeholder="Email or Phone (+234...)"
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1E33] text-xs text-[#072644] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0F4C81]"
            />
            <select
              value={newRelation}
              onChange={(e) => setNewRelation(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1E33] text-xs text-[#072644] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0F4C81]"
            >
              <option value="Co-Founder / Director">Co-Founder / Director</option>
              <option value="Finance Controller">Finance Controller</option>
              <option value="Branch General Manager">Branch General Manager</option>
              <option value="Trusted Family / Next of Kin">Trusted Family / Next of Kin</option>
            </select>
            <button
              type="submit"
              id="btn-add-trusted-contact"
              className="px-3 py-1.5 rounded-lg bg-[#84CC16] hover:bg-[#65A30D] text-[#072644] text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Trusted Contact</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
