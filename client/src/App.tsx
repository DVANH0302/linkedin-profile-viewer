import { ProfileForm } from "./components/ProfileForm";
import { ProfileSkeleton } from "./components/ProfileSkeleton";
import { ProfileView } from "./components/ProfileView";
import { Alert, AlertDescription } from "./components/ui/alert";
import { useProfile } from "./hooks/useProfile";

export function App() {
  const { state, search } = useProfile();

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-4 sm:py-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold sm:text-3xl">LinkedIn Profile Viewer</h1>
        <p className="text-muted-foreground">
          Paste a LinkedIn profile URL to see their experience, education and skills.
        </p>
      </header>
      <ProfileForm isLoading={state.status === "loading"} onSearch={search} />

      {state.status === "loading" && <ProfileSkeleton />}
      {state.status === "error" && (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      {state.status === "success" && <ProfileView profile={state.profile} />}
    </main>
  );
}
