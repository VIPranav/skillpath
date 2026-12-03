import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Edit3, Share2, Plus, X, Trophy, Star, Award, Camera, Save, ChevronRight, Target, Flame, Crown, Calendar } from 'lucide-react';
import { Button, Card, Badge, AchievementBadge, Modal, ProgressBar, LoadingState, EmptyState, ErrorState, useToast, XPCounter, StreakFlame } from '../../design';
import { useAuth } from '../../auth';
import { api } from '../../api';

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [gamification, setGamification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [newCert, setNewCert] = useState({ name: '', issuer: '', date: '', url: '' });
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [showAddCert, setShowAddCert] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [profileData, skillsData, certsData, gamData] = await Promise.all([
        api.getMe(),
        api.getSkills(),
        api.getCertifications(),
        api.getGamification()
      ]);
      setProfile(profileData);
      setSkills(skillsData);
      setCertifications(certsData);
      setGamification(gamData);
      setEditForm({
        name: profileData?.name || '',
        bio: profileData?.bio || ''
      });
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await api.updateProfile(editForm);
      setProfile(prev => ({ ...prev, ...editForm }));
      setEditing(false);
      toast.success('Profile updated!');
      refreshUser?.();
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = async () => {
    if (!newSkill.trim()) return;
    try {
      const skill = await api.addSkill(newSkill.trim());
      setSkills(prev => [...prev, skill]);
      setNewSkill('');
      setShowAddSkill(false);
      toast.success('Skill added!');
    } catch (error) {
      toast.error('Failed to add skill');
    }
  };

  const handleAddCert = async () => {
    if (!newCert.name.trim()) return;
    try {
      const cert = await api.addCertification(newCert);
      setCertifications(prev => [...prev, cert]);
      setNewCert({ name: '', issuer: '', date: '', url: '' });
      setShowAddCert(false);
      toast.success('Certification added!');
    } catch (error) {
      toast.error('Failed to add certification');
    }
  };

  const handleShare = async () => {
    const slug = profile?.slug || user?.slug;
    if (slug) {
      const url = `${window.location.origin}/profile/${slug}`;
      await navigator.clipboard.writeText(url);
      toast.success('Profile link copied!');
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white dark:from-gray-900 dark:to-gray-950 p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="relative group">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-3xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-4xl md:text-5xl font-display font-bold">
                {profile?.name?.charAt(0)?.toUpperCase() || user?.name?.charAt(0)?.toUpperCase() || '?'}
              </div>
              <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-white dark:bg-gray-800 rounded-full shadow-lg flex items-center justify-center border-2 border-purple-300 opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-4 h-4 text-purple-500" />
              </button>
            </div>

            <div className="flex-1">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-900 dark:text-white">
                    {profile?.name || user?.name || 'Your Name'}
                  </h1>
                  {profile?.slug && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      @{profile.slug}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleShare}>
                    <Share2 className="w-4 h-4 mr-1" />
                    Share
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setEditing(!editing)}>
                    <Edit3 className="w-4 h-4 mr-1" />
                    {editing ? 'Cancel' : 'Edit'}
                  </Button>
                </div>
              </div>

              {editing ? (
                <div className="mt-4 space-y-3">
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Your name"
                    className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-purple-500 outline-none"
                  />
                  <textarea
                    value={editForm.bio}
                    onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="Tell us about yourself..."
                    rows={3}
                    className="w-full px-4 py-2 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-purple-500 outline-none resize-none"
                  />
                  <Button onClick={handleSaveProfile} disabled={saving}>
                    <Save className="w-4 h-4 mr-1" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              ) : (
                <p className="text-gray-600 dark:text-gray-400 mt-3">
                  {profile?.bio || 'No bio yet. Click edit to add one!'}
                </p>
              )}
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 text-center">
            <XPCounter xp={gamification?.xp || 0} size="md" />
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Total XP</p>
          </Card>
          <Card className="p-4 text-center">
            <StreakFlame streak={gamification?.streak || 0} size="md" />
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Day Streak</p>
          </Card>
          <Card className="p-4 text-center">
            <Crown className="w-8 h-8 text-yellow-500 mx-auto" />
            <p className="text-lg font-display font-bold text-gray-900 dark:text-white mt-1">
              {gamification?.league || 'Bronze'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">League</p>
          </Card>
          <Card className="p-4 text-center">
            <Target className="w-8 h-8 text-green-500 mx-auto" />
            <p className="text-lg font-display font-bold text-gray-900 dark:text-white mt-1">
              {gamification?.daily_goal_progress || 0}%
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Daily Goal</p>
          </Card>
        </div>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-blue-500" />
              Skills
            </h2>
            <Button variant="outline" size="sm" onClick={() => setShowAddSkill(!showAddSkill)}>
              <Plus className="w-4 h-4 mr-1" />
              Add Skill
            </Button>
          </div>

          {showAddSkill && (
            <div className="flex gap-2 mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="e.g., React, Python, Machine Learning..."
                onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-blue-500 outline-none"
              />
              <Button size="sm" onClick={handleAddSkill}>Add</Button>
            </div>
          )}

          {skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, i) => (
                <Badge key={i} variant="info" size="lg" className="flex items-center gap-1">
                  {typeof skill === 'string' ? skill : skill.name}
                  {skill.level && <span className="text-xs opacity-70">Lv.{skill.level}</span>}
                </Badge>
              ))}
            </div>
          ) : (
            <EmptyState message="No skills added yet. Add your first skill!" icon={Star} compact />
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-green-500" />
              Certifications
            </h2>
            <Button variant="outline" size="sm" onClick={() => setShowAddCert(!showAddCert)}>
              <Plus className="w-4 h-4 mr-1" />
              Add Cert
            </Button>
          </div>

          {showAddCert && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <input
                type="text"
                value={newCert.name}
                onChange={(e) => setNewCert(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Certification name"
                className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-green-500 outline-none"
              />
              <input
                type="text"
                value={newCert.issuer}
                onChange={(e) => setNewCert(prev => ({ ...prev, issuer: e.target.value }))}
                placeholder="Issuing organization"
                className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-green-500 outline-none"
              />
              <input
                type="text"
                value={newCert.date}
                onChange={(e) => setNewCert(prev => ({ ...prev, date: e.target.value }))}
                placeholder="Date obtained"
                className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-green-500 outline-none"
              />
              <input
                type="url"
                value={newCert.url}
                onChange={(e) => setNewCert(prev => ({ ...prev, url: e.target.value }))}
                placeholder="Credential URL (optional)"
                className="px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-green-500 outline-none"
              />
              <div className="md:col-span-2">
                <Button size="sm" onClick={handleAddCert}><Plus className="w-4 h-4 mr-1" />Add Certification</Button>
              </div>
            </div>
          )}

          {certifications.length > 0 ? (
            <div className="space-y-3">
              {certifications.map((cert, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
                  <Award className="w-8 h-8 text-green-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">
                      {cert.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {cert.issuer}{cert.date ? ` · ${cert.date}` : ''}
                    </p>
                  </div>
                  {cert.url && (
                    <a href={cert.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-600">
                      <ChevronRight className="w-5 h-5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState message="No certifications yet. Showcase your achievements!" icon={Award} compact />
          )}
        </Card>

        {gamification?.all_badges?.length > 0 && (
          <Card className="p-6">
            <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Badge Shelf
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {gamification.all_badges.map((badge, i) => (
                <AchievementBadge
                  key={i}
                  name={badge.name}
                  description={badge.description}
                  rarity={badge.rarity || 'common'}
                  earnedAt={badge.earned_at}
                  icon={badge.icon}
                />
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
