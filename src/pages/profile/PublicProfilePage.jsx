import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { User, MapPin, Calendar, Star, Award, Trophy, ArrowLeft, Sparkles, Target, Flame, Crown } from 'lucide-react';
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
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white dark:from-gray-900 dark:to-gray-950 p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link to="/" className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        <Card className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-3xl bg-gradient-to-br from-indigo-400 to-purple-400 flex items-center justify-center text-white text-4xl md:text-5xl font-display font-bold flex-shrink-0">
              {profile.name?.charAt(0)?.toUpperCase() || '?'}
            </div>

            <div className="flex-1">
              <h1 className="text-2xl md:text-3xl font-display font-bold text-gray-900 dark:text-white">
                {profile.name}
              </h1>
              {profile.slug && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  @{profile.slug}
                </p>
              )}
              {profile.bio && (
                <p className="text-gray-600 dark:text-gray-400 mt-3 max-w-xl">
                  {profile.bio}
                </p>
              )}
              
              <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-500 dark:text-gray-400">
                {profile.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {profile.location}
                  </span>
                )}
                {profile.joined_at && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    Joined {new Date(profile.joined_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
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
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Total XP</p>
          </Card>
          <Card className="p-4 text-center">
            <StreakFlame streak={profile.streak || 0} size="md" />
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Day Streak</p>
          </Card>
          <Card className="p-4 text-center">
            <Crown className="w-8 h-8 text-yellow-500 mx-auto" />
            <p className="text-lg font-display font-bold text-gray-900 dark:text-white mt-1">
              {profile.league || 'Bronze'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">League</p>
          </Card>
          <Card className="p-4 text-center">
            <Target className="w-8 h-8 text-green-500 mx-auto" />
            <p className="text-lg font-display font-bold text-gray-900 dark:text-white mt-1">
              {profile.skills_count || (profile.skills?.length) || 0}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Skills</p>
          </Card>
        </div>

        {profile.skills?.length > 0 && (
          <Card className="p-6">
            <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Star className="w-5 h-5 text-blue-500" />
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
            <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Award className="w-5 h-5 text-green-500" />
              Certifications
            </h2>
            <div className="space-y-3">
              {profile.certifications.map((cert, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                  <Award className="w-8 h-8 text-green-500 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{cert.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {cert.issuer}{cert.date ? ` · ${cert.date}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {profile.badges?.length > 0 && (
          <Card className="p-6">
            <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-yellow-500" />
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
          <Sparkles className="w-12 h-12 text-purple-500 mx-auto mb-4" />
          <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
            Start Your Own Journey
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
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
