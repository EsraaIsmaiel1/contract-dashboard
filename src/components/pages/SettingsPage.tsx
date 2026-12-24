'use client';

import { useMemo, useState } from 'react';
import { User, Bell, Lock, Palette, Mail, Smartphone } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TwoFactorSettings } from '@/components/TwoFactorSettings';
import { CURRENCIES, type Currency } from '@/lib/currency';
import { useSettings, useUpdateSettings } from '@/lib/queries/settings';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { timeZoneOptions } from '@/lib/formatDate';
import { EmptyState } from '@/components/EmptyState';
import { toast } from 'sonner';
import {
  useChangePassword,
  usePreferences,
  useProfile,
  useUpdatePreferences,
  useUpdateProfile,
  type Preferences,
  type Profile,
} from '@/lib/queries/profile';

const tabClass =
  'rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-transparent px-6 py-4';

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <>
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
      <Separator />
    </>
  );
}

function PreferenceSelect<K extends keyof Preferences>({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: K;
  label: string;
  value: Preferences[K];
  onChange: (value: Preferences[K]) => void;
  options: Record<string, string>;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={String(value)} onValueChange={(v) => onChange(v as Preferences[K])}>
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(options).map(([v, text]) => (
            <SelectItem key={v} value={v}>
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function AccountTab({ profile, prefs }: { profile: Profile; prefs: Preferences }) {
  const updateProfile = useUpdateProfile();
  const updatePreferences = useUpdatePreferences();
  const [form, setForm] = useState({
    name: profile.name,
    email: profile.email,
    phone: profile.phone ?? '',
  });
  const [timezone, setTimezone] = useState(prefs.timezone);
  const zoneOptions = useMemo(() => timeZoneOptions(), []);
  const saving = updateProfile.isPending || updatePreferences.isPending;

  const handleSave = async () => {
    try {
      await updateProfile.mutateAsync(form);
      await updatePreferences.mutateAsync({ timezone });
      toast.success('Account settings saved');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const field = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <>
      <SectionHeader
        title="Profile Information"
        description="Update your account profile information"
      />
      <div className="space-y-4 max-w-2xl">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input id="name" value={form.name} onChange={field('name')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input id="email" type="email" value={form.email} onChange={field('email')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            type="tel"
            value={form.phone}
            onChange={field('phone')}
            placeholder="+1 (555) 123-4567"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="role">Role</Label>
          <Input
            id="role"
            value={profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
            disabled
            className="bg-gray-50"
          />
        </div>
        <PreferenceSelect
          id="timezone"
          label="Timezone"
          value={timezone}
          onChange={setTimezone}
          options={zoneOptions}
        />
      </div>
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </>
  );
}

function NotificationsTab({ prefs }: { prefs: Preferences }) {
  const updatePreferences = useUpdatePreferences();
  const [values, setValues] = useState({
    emailNotifications: prefs.emailNotifications,
    pushNotifications: prefs.pushNotifications,
    contractUpdates: prefs.contractUpdates,
    weeklyReport: prefs.weeklyReport,
  });

  const rows: {
    key: keyof typeof values;
    title: string;
    description: string;
    icon?: typeof Mail;
  }[][] = [
    [
      {
        key: 'emailNotifications',
        title: 'Email Notifications',
        description: 'Receive notifications via email',
        icon: Mail,
      },
      {
        key: 'pushNotifications',
        title: 'Push Notifications',
        description: 'Receive push notifications on your devices',
        icon: Smartphone,
      },
    ],
    [
      {
        key: 'contractUpdates',
        title: 'Contract Updates',
        description: 'Get notified when contracts are created or updated',
      },
      {
        key: 'weeklyReport',
        title: 'Weekly Report',
        description: 'Receive a weekly summary of your contract activity',
      },
    ],
  ];

  const handleSave = () =>
    updatePreferences.mutate(values, {
      onSuccess: () => toast.success('Notification preferences updated'),
      onError: (err) => toast.error(err.message),
    });

  return (
    <>
      <SectionHeader
        title="Notification Preferences"
        description="Manage how you receive notifications"
      />
      <div className="space-y-6 max-w-2xl">
        {rows.map((group, i) => (
          <div key={i} className="space-y-6">
            {i > 0 && <Separator />}
            <h4 className="font-medium text-gray-900">{i === 0 ? 'Channels' : 'Activity'}</h4>
            {group.map(({ key, title, description, icon: Icon }) => (
              <div key={key} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {Icon && <Icon className="w-5 h-5 text-gray-400" />}
                  <div>
                    <Label htmlFor={key} className="font-medium text-gray-900">
                      {title}
                    </Label>
                    <div className="text-sm text-gray-600">{description}</div>
                  </div>
                </div>
                <Switch
                  id={key}
                  checked={values[key]}
                  onCheckedChange={(checked) => setValues((v) => ({ ...v, [key]: checked }))}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={updatePreferences.isPending}>
          {updatePreferences.isPending ? 'Saving...' : 'Save Preferences'}
        </Button>
      </div>
    </>
  );
}

function SecurityTab() {
  const changePassword = useChangePassword();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    changePassword.mutate(
      { currentPassword: form.currentPassword, newPassword: form.newPassword },
      {
        onSuccess: () => {
          setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
          toast.success('Password changed successfully');
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  const field = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <>
      <SectionHeader
        title="Security Settings"
        description="Change your password and protect your sign-in"
      />
      <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
        <div className="space-y-2">
          <Label htmlFor="currentPassword">Current Password</Label>
          <Input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            value={form.currentPassword}
            onChange={field('currentPassword')}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="newPassword">New Password</Label>
          <Input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            value={form.newPassword}
            onChange={field('newPassword')}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm New Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={field('confirmPassword')}
          />
        </div>
        <Button type="submit" disabled={changePassword.isPending}>
          {changePassword.isPending ? 'Updating...' : 'Update Password'}
        </Button>
      </form>
    </>
  );
}

function CompanyCurrency() {
  const { data } = useSettings();
  const update = useUpdateSettings();

  return (
    <>
      <Separator />
      <div className="space-y-2 max-w-2xl">
        <Label htmlFor="currency">Company currency</Label>
        <Select
          value={data?.currency ?? ''}
          disabled={!data || update.isPending}
          onValueChange={(currency) =>
            update.mutate(
              { currency: currency as Currency },
              {
                onSuccess: () => toast.success('Company currency saved'),
                onError: (err) => toast.error(err.message),
              },
            )
          }
        >
          <SelectTrigger id="currency">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(CURRENCIES).map(([value, text]) => (
              <SelectItem key={value} value={value}>
                {text}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-sm text-gray-600">
          Applies to everyone as soon as you pick it. Amounts are relabeled, not converted.
        </p>
      </div>
    </>
  );
}

function AppearanceTab({ prefs }: { prefs: Preferences }) {
  const updatePreferences = useUpdatePreferences();
  const [values, setValues] = useState({
    theme: prefs.theme,
    language: prefs.language,
    dateFormat: prefs.dateFormat,
  });
  const set =
    <K extends keyof typeof values>(key: K) =>
    (value: (typeof values)[K]) =>
      setValues((v) => ({ ...v, [key]: value }));

  const handleSave = () =>
    updatePreferences.mutate(values, {
      onSuccess: () => toast.success('Appearance settings saved'),
      onError: (err) => toast.error(err.message),
    });

  return (
    <>
      <SectionHeader title="Appearance Settings" description="Customize how ContractFlow looks" />
      <div className="space-y-6 max-w-2xl">
        <PreferenceSelect
          id="theme"
          label="Theme"
          value={values.theme}
          onChange={set('theme')}
          options={{ light: 'Light', dark: 'Dark', system: 'System' }}
        />
        <PreferenceSelect
          id="language"
          label="Language"
          value={values.language}
          onChange={set('language')}
          options={{ en: 'English', es: 'Spanish', fr: 'French', de: 'German' }}
        />
        <PreferenceSelect
          id="dateFormat"
          label="Date Format"
          value={values.dateFormat}
          onChange={set('dateFormat')}
          options={{ mdy: 'MM/DD/YYYY', dmy: 'DD/MM/YYYY', ymd: 'YYYY-MM-DD' }}
        />
      </div>
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={updatePreferences.isPending}>
          {updatePreferences.isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </>
  );
}

export function SettingsPage() {
  const profileQuery = useProfile();
  const prefsQuery = usePreferences();

  const header = (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
      <p className="text-gray-600 mt-1">Manage your account and preferences</p>
    </div>
  );

  if (profileQuery.isPending || prefsQuery.isPending) {
    return (
      <div className="p-6 space-y-6">
        {header}
        <SkeletonLoader type="details" />
      </div>
    );
  }

  if (profileQuery.isError || prefsQuery.isError) {
    return (
      <div className="p-6 space-y-6">
        {header}
        <EmptyState
          type="error"
          title="Couldn't load your settings"
          description={(profileQuery.error ?? prefsQuery.error)?.message ?? ''}
          action={{
            label: 'Try again',
            onClick: () => {
              profileQuery.refetch();
              prefsQuery.refetch();
            },
          }}
        />
      </div>
    );
  }

  const prefs = prefsQuery.data;

  return (
    <div className="p-6 space-y-6">
      {header}
      <div className="bg-white border border-gray-200 rounded-xl">
        <Tabs defaultValue="account" className="w-full">
          <TabsList className="w-full justify-start rounded-none border-b border-gray-200 bg-transparent p-0 h-auto">
            <TabsTrigger value="account" className={tabClass}>
              <User className="w-4 h-4 mr-2" />
              Account
            </TabsTrigger>
            <TabsTrigger value="notifications" className={tabClass}>
              <Bell className="w-4 h-4 mr-2" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="security" className={tabClass}>
              <Lock className="w-4 h-4 mr-2" />
              Security
            </TabsTrigger>
            <TabsTrigger value="appearance" className={tabClass}>
              <Palette className="w-4 h-4 mr-2" />
              Appearance
            </TabsTrigger>
          </TabsList>

          <TabsContent value="account" className="p-6 space-y-6">
            <AccountTab profile={profileQuery.data} prefs={prefs} />
          </TabsContent>
          <TabsContent value="notifications" className="p-6 space-y-6">
            <NotificationsTab prefs={prefs} />
          </TabsContent>
          <TabsContent value="security" className="p-6 space-y-6">
            <SecurityTab />
            <Separator />
            <TwoFactorSettings />
          </TabsContent>
          <TabsContent value="appearance" className="p-6 space-y-6">
            <AppearanceTab prefs={prefs} />
            {profileQuery.data.role === 'admin' && <CompanyCurrency />}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
