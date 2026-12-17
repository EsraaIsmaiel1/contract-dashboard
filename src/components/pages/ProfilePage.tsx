'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Phone,
  Calendar,
  MapPin,
  Briefcase,
  Award,
  TrendingUp,
  FileText,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { EmptyState } from '@/components/EmptyState';
import { toast } from 'sonner';
import { useProfile, useTimeZone, useUpdateProfile, type Profile } from '@/lib/queries/profile';

type ProfileForm = Pick<Profile, 'name' | 'email'> & {
  phone: string;
  location: string;
  bio: string;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(value);

const formatDateTime = (dateString: string, timeZone?: string) =>
  new Date(dateString).toLocaleDateString('en-US', {
    timeZone,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

const roleBadgeColor: Record<Profile['role'], string> = {
  admin: 'bg-purple-100 text-purple-800',
  sales: 'bg-blue-100 text-blue-800',
  viewer: 'bg-gray-100 text-gray-800',
};

export function ProfilePage() {
  const profileQuery = useProfile();
  const updateProfile = useUpdateProfile();
  const [form, setForm] = useState<ProfileForm | null>(null);
  const timeZone = useTimeZone();

  const header = (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900">Profile</h1>
      <p className="text-gray-600 mt-1">Manage your personal information and view your activity</p>
    </div>
  );

  if (profileQuery.isPending) {
    return (
      <div className="p-6 space-y-6">
        {header}
        <SkeletonLoader type="details" />
      </div>
    );
  }

  if (profileQuery.isError) {
    return (
      <div className="p-6 space-y-6">
        {header}
        <EmptyState
          type="error"
          title="Couldn't load your profile"
          description={profileQuery.error.message}
          action={{ label: 'Try again', onClick: () => profileQuery.refetch() }}
        />
      </div>
    );
  }

  const profile = profileQuery.data;
  const { stats } = profile;
  const isEditing = form !== null;

  const achievements = [
    {
      title: 'First Contract',
      description: 'Created your first contract',
      earned: stats.contractsCreated >= 1,
      icon: Award,
      color: 'purple',
    },
    {
      title: 'Rising Star',
      description: '5+ approved contracts',
      earned: stats.approvedContracts >= 5,
      icon: TrendingUp,
      color: 'blue',
    },
    {
      title: 'Deal Maker',
      description: '$500K+ in contracts',
      earned: stats.totalValue >= 500_000,
      icon: Briefcase,
      color: 'green',
    },
  ] as const;
  const tileColors = {
    purple: { tile: 'bg-purple-50', icon: 'bg-purple-100 text-purple-600' },
    blue: { tile: 'bg-blue-50', icon: 'bg-blue-100 text-blue-600' },
    green: { tile: 'bg-green-50', icon: 'bg-green-100 text-green-600' },
    locked: { tile: 'bg-gray-50 opacity-60', icon: 'bg-gray-100 text-gray-400' },
  };

  const startEditing = () =>
    setForm({
      name: profile.name,
      email: profile.email,
      phone: profile.phone ?? '',
      location: profile.location ?? '',
      bio: profile.bio ?? '',
    });

  const field =
    (key: keyof ProfileForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => f && { ...f, [key]: e.target.value });

  const handleSaveProfile = () => {
    if (!form) return;
    updateProfile.mutate(form, {
      onSuccess: () => {
        setForm(null);
        toast.success('Profile updated successfully');
      },
      onError: (err) => toast.error(err.message),
    });
  };

  const details = [
    { icon: Mail, value: profile.email },
    { icon: Phone, value: profile.phone },
    { icon: MapPin, value: profile.location },
    {
      icon: Calendar,
      value: `Joined ${new Date(profile.createdAt).toLocaleDateString('en-US', {
        timeZone,
        month: 'long',
        year: 'numeric',
      })}`,
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {header}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Card */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center text-white text-2xl font-semibold">
                  {initials(profile.name)}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{profile.name}</h2>
                  <Badge className={`mt-1 ${roleBadgeColor[profile.role]}`}>
                    {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
                  </Badge>
                </div>
              </div>
              {!isEditing ? (
                <Button variant="outline" onClick={startEditing}>
                  Edit Profile
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setForm(null)}
                    disabled={updateProfile.isPending}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSaveProfile} disabled={updateProfile.isPending}>
                    {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              )}
            </div>

            <Separator className="mb-6" />

            {isEditing ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" value={form.name} onChange={field('name')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={form.email} onChange={field('email')} />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={form.phone}
                      onChange={field('phone')}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={form.location}
                      onChange={field('location')}
                      placeholder="San Francisco, CA"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={form.bio}
                    onChange={field('bio')}
                    placeholder="Tell us about yourself..."
                    rows={4}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {details
                  .filter((d) => d.value)
                  .map(({ icon: Icon, value }) => (
                    <div key={value} className="flex items-center gap-3 text-gray-700">
                      <Icon className="w-5 h-5 text-gray-400" />
                      <span>{value}</span>
                    </div>
                  ))}
                {profile.bio && <p className="text-gray-700 whitespace-pre-line">{profile.bio}</p>}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            {profile.activities.length === 0 ? (
              <p className="text-sm text-gray-500">
                No activity yet. Creating or updating a contract shows up here.
              </p>
            ) : (
              <div className="space-y-4">
                {profile.activities.map((activity) => (
                  <Link
                    key={activity.id}
                    href={`/dashboard/contracts/${activity.contractId}`}
                    className="flex gap-4 rounded-lg -m-2 p-2 hover:bg-gray-50"
                  >
                    <div className="flex-shrink-0 w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                      <FileText className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900">{activity.action}</p>
                      <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDateTime(activity.createdAt, timeZone)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Stats */}
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Contracts Created</span>
                </div>
                <span className="text-2xl font-semibold text-gray-900">
                  {stats.contractsCreated}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Approved</span>
                </div>
                <span className="text-2xl font-semibold text-green-600">
                  {stats.approvedContracts}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Total Value</span>
                </div>
                <span className="text-2xl font-semibold text-gray-900">
                  {formatCurrency(stats.totalValue)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Achievements</h3>
            <div className="space-y-3">
              {achievements.map(({ title, description, earned, icon: Icon, color }) => {
                const c = tileColors[earned ? color : 'locked'];
                return (
                  <div key={title} className={`flex items-center gap-3 p-3 rounded-lg ${c.tile}`}>
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${c.icon}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{title}</div>
                      <div className="text-xs text-gray-600">{description}</div>
                    </div>
                    {!earned && <span className="text-xs text-gray-500">Locked</span>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/dashboard/contracts">
                <FileText className="w-4 h-4 mr-2" />
                View Contracts
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
