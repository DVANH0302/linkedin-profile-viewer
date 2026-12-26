// The profile our API returns. Missing text is null and a missing list is [].
export type Profile = {
  name: string;
  headline: string | null;
  photoUrl: string | null;
  location: string | null;
  about: string | null;
  experience: {
    title: string | null;
    company: string | null;
    start: string | null;
    end: string | null;
    description: string | null;
  }[];
  education: {
    school: string | null;
    degree: string | null;
    field: string | null;
    start: string | null;
    end: string | null;
  }[];
  skills: string[];
};
