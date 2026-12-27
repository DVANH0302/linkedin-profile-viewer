import { ProfileForm } from "./components/ProfileForm";
import { ProfileSkeleton } from "./components/ProfileSkeleton";
import { Alert, AlertDescription } from "./components/ui/alert";
import { useProfile } from "./hooks/useProfile";

export function App() {
  const { state, search } = useProfile();

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-4 sm:py-10">
      <h1 className="text-2xl font-bold">LinkedIn Profile Viewer</h1>
      <ProfileForm isLoading={state.status === "loading"} onSearch={search} />

      {state.status === "loading" && <ProfileSkeleton />}
      {state.status === "error" && (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      {/* Task 9 replaces this with the full profile. */}
      {state.status === "success" && <h2 className="text-xl font-bold">{state.profile.name}</h2>}
    </main>
  );
}
