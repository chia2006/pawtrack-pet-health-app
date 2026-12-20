import { getErrorMessage } from "../../api/client";
import { ProfileForm } from "../../components/ProfileForm/ProfileForm";
import { useCurrentUser } from "../../hooks/useCurrentUser";

// Settings → Profile: edit your name and email.
export function ProfileSettingsPage() {
  const { user, isLoading, error, saveProfile } = useCurrentUser();

  if (isLoading) return <p className="muted">Loading your profile…</p>;

  if (error) {
    return <p className="alert alert--error">{getErrorMessage(error)}</p>;
  }

  return <ProfileForm user={user} onSave={saveProfile} />;
}
