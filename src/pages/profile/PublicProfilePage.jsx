import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { User, MapPin, Calendar, Star, Award, Trophy, ArrowLeft, Sparkles, Target, Crown } from 'lucide-react';
import { Button, Card, Badge, AchievementBadge, XPCounter, StreakFlame, LoadingState, EmptyState, ErrorState } from '../../design';
import { api } from '../../api';

export function PublicProfilePage() {
  const { slug } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) {
      setError('No profile specified');
      setLoading(false);
      return;
    }

    async function fetchProfile() {
      try {
        setLoading(true);
        setError(null);
        const data = await api.getPublicProfile(slug);
        setProfile(data);
      } catch (err) {
        setError(err.message || 'Profile not found');
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [slug]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  if (!profile) return <EmptyState message="This profile doesn't exist or is private." icon={User} />;

  return (
    <div className="min-h-screen bg-[#faf9f7] px-4 py-6 dark:bg-zinc-950 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <Link to="/" className="inline-flex items-center gap-2 text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>

        <Card className="p-6 md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-start">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 text-3xl font-semibold text-zinc-100 md:h-32 md:w-32 md:text-4xl">
              {profile.display_name?.charAt(0)?.toUpperCase() || profile.name?.charAt(0)?.toUpperCase() || '?'}
            </div>

            <div className="flex-1">
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-3xl">
                {profile.display_name || profile.name}
              </h1>
              {profile.slug && (
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  @{profile.slug}
                </p>
              )}
              {profile.bio && (
                <p className="mt-3 max-w-xl text-zinc-600 dark:text-zinc-400">
                  {profile.bio}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-4 text-sm text-zinc-500 dark:text-zinc-400">
                {profile.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {profile.location}
                  </span>
                )}
                {(profile.created_at || profile.joined_at) && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    Joined {new Date(profile.created_at || profile.joined_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </span>
                )}
              </div>
            </div>

            <Button onClick={() => window.location.href = '/'}>
              <Sparkles className="w-4 h-4 mr-1" />
              Join PathUp
            </Button>
          </div>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 text-center">
            <XPCounter xp={profile.xp || 0} size="md" />
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Total XP</p>
          </Card>
          <Card className="p-4 text-center">
            <StreakFlame streak={profile.streak || 0} size="md" />
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Day streak</p>
          </Card>
          <Card className="p-4 text-center">
            <Crown className="mx-auto mt-1 h-8 w-8 text-amber-500" />
            <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {profile.league || 'Bronze'}
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">League</p>
          </Card>
          <Card className="p-4 text-center">
            <Target className="mx-auto mt-1 h-8 w-8 text-emerald-600" />
            <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {profile.skill_count ?? profile.skills_count ?? profile.skills?.length ?? 0}
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Skills</p>
          </Card>
        </div>

        {profile.skills?.length > 0 && (
          <Card className="p-6">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              <Star className="h-5 w-5 text-emerald-600" />
              Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill, i) => (
                <Badge key={i} variant="info" size="lg">
                  {typeof skill === 'string' ? skill : skill.name}
                </Badge>
              ))}
            </div>
          </Card>
        )}

        {profile.certifications?.length > 0 && (
          <Card className="p-6">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              <Award className="h-5 w-5 text-emerald-600" />
              Certifications
            </h2>
            <div className="space-y-3">
              {profile.certifications.map((cert, i) => (
                <div key={i} className="flex items-center gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-800/50">
                  <Award className="h-8 w-8 flex-shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{cert.name}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {cert.issuer}{(cert.issue_date || cert.date) ? ` · ${cert.issue_date || cert.date}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {profile.projects?.length > 0 && (
          <Card className="p-6">
            <h2 className="mb-4 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Projects</h2>
            <div className="space-y-3">
              {profile.projects.map((project, index) => (
                <div key={`${project.name}-${index}`} className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                  <p className="font-medium text-zinc-900 dark:text-zinc-50">{project.name}</p>
                  {project.description && <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{project.description}</p>}
                  {project.url && <a href={project.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-emerald-700 underline dark:text-emerald-400">View project</a>}
                </div>
              ))}
            </div>
          </Card>
        )}

        {profile.badges?.length > 0 && (
          <Card className="p-6">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              <Trophy className="h-5 w-5 text-amber-600" />
              Achievements
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {profile.badges.map((badge, i) => (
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

        <Card className="p-8 text-center">
          <Sparkles className="mx-auto mb-4 h-12 w-12 text-zinc-500" />
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 mb-2">
            Start Your Own Journey
          </h2>
          <p className="mb-6 max-w-md mx-auto text-zinc-600 dark:text-zinc-400">
            Join PathUp to build your own career roadmap, earn XP, and unlock your potential.
          </p>
          <Button size="lg" onClick={() => window.location.href = '/'}>
            Get Started for Free
          </Button>
        </Card>
      </div>
    </div>
  );
}
