import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Award, BadgeCheck, Plus } from 'lucide-react';
import { Button, Card, EmptyState, LoadingState, useToast } from '../../design';
import { api } from '../../api';

const CERTIFICATIONS = [
  { name: 'AWS Certified Solutions Architect - Associate', issuer: 'Amazon Web Services', roles: ['Backend', 'Cloud', 'Software'] },
  { name: 'AWS Certified Developer - Associate', issuer: 'Amazon Web Services', roles: ['Frontend', 'Full-Stack', 'Software'] },
  { name: 'AWS Certified Machine Learning Engineer - Associate', issuer: 'Amazon Web Services', roles: ['AI', 'ML', 'Data'] },
  { name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', roles: ['Cloud', 'Software'] },
  { name: 'Google Professional Data Engineer', issuer: 'Google Cloud', roles: ['Data', 'AI', 'ML'] },
  { name: 'Google Cloud Associate Cloud Engineer', issuer: 'Google Cloud', roles: ['Cloud', 'DevOps'] },
  { name: 'Microsoft Certified: Azure Developer Associate', issuer: 'Microsoft', roles: ['Backend', 'Full-Stack', 'Cloud'] },
  { name: 'Microsoft Certified: Power BI Data Analyst Associate', issuer: 'Microsoft', roles: ['Data', 'Analytics'] },
  { name: 'Certified Kubernetes Administrator (CKA)', issuer: 'The Linux Foundation', roles: ['Cloud', 'DevOps'] },
  { name: 'HashiCorp Certified: Terraform Associate', issuer: 'HashiCorp', roles: ['Cloud', 'DevOps'] },
  { name: 'CompTIA Security+', issuer: 'CompTIA', roles: ['Security', 'Software'] },
  { name: 'Google Cybersecurity Professional Certificate', issuer: 'Google', roles: ['Security'] },
  { name: 'Meta Front-End Developer Professional Certificate', issuer: 'Meta', roles: ['Frontend', 'Full-Stack'] },
  { name: 'Meta Back-End Developer Professional Certificate', issuer: 'Meta', roles: ['Backend', 'Full-Stack'] },
  { name: 'Salesforce Certified Administrator', issuer: 'Salesforce', roles: ['Product', 'Business'] },
  { name: 'Professional Scrum Product Owner I (PSPO I)', issuer: 'Scrum.org', roles: ['Product'] },
];

export function CertificationsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [certifications, setCertifications] = useState([]);
  const [goalRole, setGoalRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingName, setSavingName] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customCert, setCustomCert] = useState({ name: '', issuer: '', issue_date: '', certificate_url: '' });

  useEffect(() => {
    async function loadPage() {
      try {
        const [certData, profile] = await Promise.all([api.getCertifications(), api.getMe()]);
        setCertifications(certData || []);
        setGoalRole(profile?.goal_role || '');
      } catch {
        toast.error('Failed to load certifications');
      } finally {
        setLoading(false);
      }
    }
    loadPage();
  }, []);

  const addCertification = async (certification) => {
    if (!certification.name.trim()) return;
    setSavingName(certification.name);
    try {
      const created = await api.addCertification(certification);
      setCertifications((previous) => [created, ...previous]);
      setCustomCert({ name: '', issuer: '', issue_date: '', certificate_url: '' });
      setShowCustomForm(false);
      toast.success('Certification added to your profile');
    } catch {
      toast.error('Could not add certification');
    } finally {
      setSavingName('');
    }
  };

  if (loading) return <LoadingState />;

  const ownedNames = new Set(certifications.map((cert) => cert.name.toLowerCase()));
  const roleTerms = goalRole.toLowerCase().split(/[^a-z]+/).filter(Boolean);
  const suggestions = [...CERTIFICATIONS].sort((first, second) => {
    const score = (cert) => cert.roles.reduce((total, role) => total + (roleTerms.some((term) => role.toLowerCase().includes(term)) ? 1 : 0), 0);
    return score(second) - score(first);
  });

  return (
    <div className="min-h-screen bg-[#faf9f7] px-4 py-6 dark:bg-zinc-950 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/profile')}>
              <ArrowLeft className="h-4 w-4" />
              Profile
            </Button>
            <h1 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-zinc-900 dark:text-zinc-50 sm:text-3xl">
              <Award className="h-7 w-7 text-emerald-600" />
              Certifications
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {goalRole ? `Credentials that support your ${goalRole} goal.` : 'Add credentials to strengthen your career profile.'}
            </p>
          </div>
          <Button variant="outline" onClick={() => setShowCustomForm((visible) => !visible)}>
            <Plus className="h-4 w-4" />
            Add custom certification
          </Button>
        </header>

        {showCustomForm && (
          <Card className="p-5">
            <h2 className="mb-4 text-base font-semibold text-zinc-900 dark:text-zinc-50">Custom certification</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={customCert.name}
                onChange={(event) => setCustomCert((current) => ({ ...current, name: event.target.value }))}
                placeholder="Certification name"
                className="field"
              />
              <input
                value={customCert.issuer}
                onChange={(event) => setCustomCert((current) => ({ ...current, issuer: event.target.value }))}
                placeholder="Issuing organization"
                className="field"
              />
              <label className="text-xs text-zinc-500">
                Issue date
                <input
                  type="date"
                  value={customCert.issue_date}
                  onChange={(event) => setCustomCert((current) => ({ ...current, issue_date: event.target.value }))}
                  className="field mt-1"
                />
              </label>
              <input
                type="url"
                value={customCert.certificate_url}
                onChange={(event) => setCustomCert((current) => ({ ...current, certificate_url: event.target.value }))}
                placeholder="Credential URL (optional)"
                className="field"
              />
            </div>
            <Button className="mt-4" onClick={() => addCertification(customCert)} disabled={!customCert.name.trim() || Boolean(savingName)}>
              <Plus className="h-4 w-4" />
              Save certification
            </Button>
          </Card>
        )}

        <section>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Suggested credentials</h2>
            <span className="text-xs text-zinc-500">{CERTIFICATIONS.length} options</span>
          </div>
          <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {suggestions.map((certification) => {
              const owned = ownedNames.has(certification.name.toLowerCase());
              return (
                <div key={certification.name} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{certification.name}</p>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{certification.issuer} · {certification.roles.join(', ')}</p>
                  </div>
                  <Button
                    size="sm"
                    variant={owned ? 'secondary' : 'outline'}
                    disabled={owned || Boolean(savingName)}
                    onClick={() => addCertification({ name: certification.name, issuer: certification.issuer })}
                  >
                    {owned ? <BadgeCheck className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    {owned ? 'Added' : savingName === certification.name ? 'Adding...' : 'Add'}
                  </Button>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Your credentials</h2>
          {certifications.length ? (
            <div className="space-y-2">
              {certifications.map((cert) => (
                <Card key={cert.id || cert.name} className="flex flex-wrap items-center gap-3 p-4">
                  <Award className="h-5 w-5 shrink-0 text-emerald-600" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{cert.name}</p>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {[cert.issuer, cert.issue_date].filter(Boolean).join(' · ') || 'Issuer or date not provided'}
                    </p>
                  </div>
                  {cert.certificate_url && (
                    <a href={cert.certificate_url} target="_blank" rel="noreferrer" className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                      View credential
                    </a>
                  )}
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState message="No certifications on your profile yet." icon={Award} compact />
          )}
        </section>
      </div>
    </div>
  );
}
