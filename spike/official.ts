// REJECTED: this API is for login. It only returns the person who owns the token,
// so there is nowhere to send the profile URL.
export async function official() {
  const response = await fetch("https://api.linkedin.com/v2/userinfo", {
    headers: { Authorization: `Bearer ${process.env.LINKEDIN_ACCESS_TOKEN}` },
  });
  if (!response.ok) throw new Error(`LinkedIn error ${response.status}: ${await response.text()}`);

  return response.json();
}
