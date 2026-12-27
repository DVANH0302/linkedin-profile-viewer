import { useState, type SubmitEvent } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

type Props = {
  isLoading: boolean;
  onSearch: (url: string) => void;
};

export function ProfileForm({ isLoading, onSearch }: Props) {
  const [url, setUrl] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // Without this, the browser reloads the page.
    event.preventDefault();
    onSearch(url);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <label htmlFor="profile-url" className="text-sm font-medium">
        LinkedIn profile URL
      </label>
      {/* Phone: button below the input. Wider screens: side by side. */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="profile-url"
          className="h-10"
          placeholder="linkedin.com/in/name"
          autoCapitalize="none"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          disabled={isLoading}
          required
        />
        <Button type="submit" className="h-10 px-4" disabled={isLoading}>
          {isLoading ? "Loading..." : "View profile"}
        </Button>
      </div>
    </form>
  );
}
