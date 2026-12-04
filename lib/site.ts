export const site = {
  brand: "M.Design",
  name: "Manohar Negi",
  role: "Product Designer",
  location: "Dehradun, India",
  email: "",
  url: process.env.NEXT_PUBLIC_SITE_URL,
  linkedin: "https://www.linkedin.com/in/manoharnegi1764/",
  linkedinPublicProfile: "https://in.linkedin.com/in/manoharnegi1764/",
  behance: "https://www.behance.net/Manoharnegi1764",
  description: "M.Design — Manohar Negi’s product design portfolio, shaped by care, storytelling, and roots in Tehri Garhwal. Based in Dehradun, India.",
  bio: "I’m Manohar, a product designer based in Dehradun, India. My work spans IT, healthcare, and the social sector, turning ideas into useful digital experiences.",
  approach: "I bring research and empathy to the design process, working from understanding a problem through to the details of its execution.",
} as const;

export const contact = {
  href: site.email ? `mailto:${site.email}` : site.linkedin,
  label: site.email || "Connect on LinkedIn",
};

// Listed on the Behance profile that links to the supplied LinkedIn account.
// The source does not provide employment dates or identify a current employer.
export const experience = [
  { role: "User Experience Designer", company: "Ailoitte" },
  { role: "UI-UX Designer", company: "SankalpTaru Foundation" },
  { role: "UI Designer", company: "ETechDreams" },
] as const;
