import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit3, Share2, Plus, Trophy, Star, Award, Camera, Save, ChevronRight, Target, Crown } from 'lucide-react';
import { Button, Card, Badge, AchievementBadge, LoadingState, EmptyState, useToast, XPCounter, StreakFlame } from '../../design';
import { useAuth } from '../../auth';
import { api } from '../../api';

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [projects, setProjects] = useState([]);
  const [gamification, setGamification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [newCert, setNewCert] = useState({ name: '', issuer: '', date: '', url: '' });
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [showAddCert, setShowAddCert] = useState(false);
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '', url: '' });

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
      setProjects(Array.isArray(profileData?.projects) ? profileData.projects : []);
      setSkills(skillsData);
      setCertifications(certsData);
      setGamification(gamData);
      setEditForm({
        display_name: profileData?.display_name || profileData?.name || '',
        bio: profileData?.bio || ''
      });
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProject = async () => {
    if (!newProject.name.trim()) return;
    const updated = [...projects, {
      name: newProject.name.trim(),
      description: newProject.description.trim(),
      url: newProject.url.trim(),
    }];
    try {
      await api.updateProfile({ projects: updated });
      setProjects(updated);
      setNewProject({ name: '', description: '', url: '' });
      setShowAddProject(false);
      toast.success('Project added to your profile.');
    } catch {
      toast.error('Could not save this project.');
    }
  };

  const handleRemoveProject = async (index) => {
    const updated = projects.filter((_, projectIndex) => projectIndex !== index);
    try {
      await api.updateProfile({ projects: updated });
      setProjects(updated);
      toast.success('Project removed.');
    } catch {
      toast.error('Could not update your projects.');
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
      const skill = await api.addSkill({ name: newSkill.trim(), level: 0, source: 'manual' });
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
      const cert = await api.addCertification({
        name: newCert.name,
        issuer: newCert.issuer,
        issue_date: newCert.date || null,
        certificate_url: newCert.url || null,
      });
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
      const url = `${window.location.origin}/u/${slug}`;
      await navigator.clipboard.writeText(url);
      toast.success('Profile link copied!');
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div className="min-h-screen bg-[#faf9f7] px-4 py-6 dark:bg-zinc-950 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <Card className="p-6 md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-start">
            <div className="relative group">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-zinc-900 text-3xl font-semibold text-zinc-100 md:h-32 md:w-32 md:text-4xl">
                {(profile?.display_name || profile?.name || user?.name)?.charAt(0)?.toUpperCase() || '?'}
              </div>
              <button className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 dark:border-zinc-800 dark:bg-zinc-900">
                <Camera className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />
              </button>
            </div>

            <div className="flex-1">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-3xl">
                    {profile?.display_name || profile?.name || user?.name || 'Your Name'}
                  </h1>
                  {profile?.slug && (
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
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
                    value={editForm.display_name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, display_name: e.target.value }))}
                    placeholder="Your name"
                    className="w-full px-4 py-2 rounded-xl border-2 border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white focus:border-zinc-500 outline-none"
                  />
                  <textarea
                    value={editForm.bio}
                    onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="Tell us about yourself..."
                    rows={3}
                    className="w-full px-4 py-2 rounded-xl border-2 border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white focus:border-zinc-500 outline-none resize-none"
                  />
                  <Button onClick={handleSaveProfile} disabled={saving}>
                    <Save className="w-4 h-4 mr-1" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              ) : (
                <p className="mt-3 text-zinc-600 dark:text-zinc-400">
                  {profile?.bio || 'No bio yet. Click edit to add one!'}
                </p>
              )}
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 text-center">
            <XPCounter xp={gamification?.xp || 0} size="md" />
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Total XP</p>
          </Card>
          <Card className="p-4 text-center">
            <StreakFlame streak={gamification?.streak || 0} size="md" />
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Day streak</p>
          </Card>
          <Card className="p-4 text-center">
            <Crown className="mx-auto mt-1 h-8 w-8 text-amber-500" />
            <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">{gamification?.league || 'Bronze'}</p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">League</p>
          </Card>
          <Card className="p-4 text-center">
            <Target className="mx-auto mt-1 h-8 w-8 text-emerald-600" />
            <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {gamification?.daily_goal_percent || 0}%
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Daily Goal</p>
          </Card>
        </div>

        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Projects</h2>
            <Button variant="outline" size="sm" onClick={() => setShowAddProject((shown) => !shown)}>
              <Plus className="mr-1 h-4 w-4" /> Add Project
            </Button>
          </div>
          {showAddProject && (
            <div className="mb-4 grid gap-3 rounded-xl bg-zinc-50 p-4 dark:bg-zinc-800/60">
              <input value={newProject.name} onChange={(event) => setNewProject((project) => ({ ...project, name: event.target.value }))} placeholder="Project name" className="field" />
              <textarea value={newProject.description} onChange={(event) => setNewProject((project) => ({ ...project, description: event.target.value }))} placeholder="What did you build and what skills did you use?" rows={2} className="field resize-y" />
              <input type="url" value={newProject.url} onChange={(event) => setNewProject((project) => ({ ...project, url: event.target.value }))} placeholder="Project link (optional)" className="field" />
              <div><Button size="sm" disabled={!newProject.name.trim()} onClick={handleAddProject}>Save Project</Button></div>
            </div>
          )}
          {projects.length ? (
            <div className="space-y-3">
              {projects.map((project, index) => (
                <div key={`${project.name}-${index}`} className="flex items-start gap-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-zinc-900 dark:text-zinc-50">{project.name}</p>
                    {project.description && <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{project.description}</p>}
                    {project.url && <a href={project.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-emerald-700 underline dark:text-emerald-400">View project</a>}
                  </div>
                  <button type="button" onClick={() => handleRemoveProject(index)} className="text-sm text-zinc-500 hover:text-rose-600">Remove</button>
                </div>
              ))}
            </div>
          ) : <EmptyState message="Add a project to show how you apply your skills." compact />}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              <Star className="h-5 w-5 text-emerald-600" />
              Skills
            </h2>
            <Button variant="outline" size="sm" onClick={() => setShowAddSkill(!showAddSkill)}>
              <Plus className="w-4 h-4 mr-1" />
              Add Skill
            </Button>
          </div>

          {showAddSkill && (
            <div className="mb-4 flex items-center gap-2 p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="e.g., React, Python, Machine Learning..."
                onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <Button size="sm" onClick={handleAddSkill}>Add</Button>
            </div>
          )}

          {skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, i) => (
                <Badge key={i} variant="neutral" size="lg" className="flex items-center gap-1">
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
            <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              <Award className="h-5 w-5 text-emerald-600" />
              Certifications
            </h2>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => navigate('/profile/certifications')}>
                Certification page
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowAddCert(!showAddCert)}>
                <Plus className="w-4 h-4 mr-1" />
                Add Cert
              </Button>
            </div>
          </div>

          {showAddCert && (
            <div className="mb-4 grid grid-cols-1 gap-3 p-4 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl md:grid-cols-2">
              <input
                type="text"
                value={newCert.name}
                onChange={(e) => setNewCert(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Certification name"
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <input
                type="text"
                value={newCert.issuer}
                onChange={(e) => setNewCert(prev => ({ ...prev, issuer: e.target.value }))}
                placeholder="Issuing organization"
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <input
                type="text"
                value={newCert.date}
                onChange={(e) => setNewCert(prev => ({ ...prev, date: e.target.value }))}
                placeholder="Date obtained"
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <input
                type="url"
                value={newCert.url}
                onChange={(e) => setNewCert(prev => ({ ...prev, url: e.target.value }))}
                placeholder="Credential URL (optional)"
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <div className="md:col-span-2">
                <Button size="sm" onClick={handleAddCert}><Plus className="w-4 h-4 mr-1" />Add Certification</Button>
              </div>
            </div>
          )}

          {certifications.length > 0 ? (
            <div className="space-y-3">
              {certifications.map((cert, i) => (
                <div key={i} className="flex items-center gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-800/50">
                  <Award className="h-8 w-8 flex-shrink-0 text-emerald-600" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                      {cert.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {cert.issuer}{cert.issue_date ? ` · ${cert.issue_date}` : ''}
                    </p>
                  </div>
                  {cert.certificate_url && (
                    <a href={cert.certificate_url} target="_blank" rel="noopener noreferrer" className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100">
                      <ChevronRight className="h-5 w-5" />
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
            <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              <Trophy className="h-5 w-5 text-amber-600" />
              Badge shelf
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
