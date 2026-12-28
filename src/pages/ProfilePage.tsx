import { useEffect, useState } from 'react';
import { Save, UserRound } from 'lucide-react';
import { getMyProfile, saveMyProfile } from '../lib/social';
import type { AccountType, UserProfile } from '../types/social';

const accountTypes: AccountType[] = [
  'customer', 'professional', 'seller', 'business', 'both',
];

export default function ProfilePage() {
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    display_name: '',
    username: '',
    avatar_url: '',
    bio: '',
    location: '',
    account_type: 'customer',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    getMyProfile()
      .then((data) => {
        if (data) setProfile(data);
      })
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, []);

  function update(field: string, value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      await saveMyProfile(profile);
      setMessage('Your profile has been saved.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="social-page">Loading profile...</div>;

  return (
    <section className="social-page">
      <div className="social-page-heading">
        <div>
          <span className="social-eyebrow">YOUR ACCOUNT</span>
          <h1>My profile</h1>
          <p>Manage how people see you on AFRINET.</p>
        </div>
        <UserRound size={30} />
      </div>

      <form className="social-form" onSubmit={submit}>
        <label>
          Display name
          <input
            value={profile.display_name || ''}
            onChange={(e) => update('display_name', e.target.value)}
            required
            maxLength={80}
          />
        </label>

        <label>
          Username
          <input
            value={profile.username || ''}
            onChange={(e) => update('username', e.target.value)}
            placeholder="yourusername"
            maxLength={30}
          />
        </label>

        <label>
          Profile image URL
          <input
            type="url"
            value={profile.avatar_url || ''}
            onChange={(e) => update('avatar_url', e.target.value)}
            placeholder="https://..."
          />
        </label>

        <label>
          Location
          <input
            value={profile.location || ''}
            onChange={(e) => update('location', e.target.value)}
            placeholder="City, State"
            maxLength={100}
          />
        </label>

        <label>
          Account type
          <select
            value={profile.account_type || 'customer'}
            onChange={(e) => update('account_type', e.target.value)}
          >
            {accountTypes.map((type) => (
              <option value={type} key={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </label>

        <label>
          About me
          <textarea
            value={profile.bio || ''}
            onChange={(e) => update('bio', e.target.value)}
            maxLength={500}
            rows={4}
            placeholder="Tell people a little about yourself or your business."
          />
        </label>

        {message && <p className="social-message">{message}</p>}

        <button className="social-primary-button" disabled={saving}>
          <Save size={17} /> {saving ? 'Saving...' : 'Save profile'}
        </button>
      </form>
    </section>
  );
}
