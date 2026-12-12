import Image from "next/image";
import {
  ExternalLink,
  FileText,
  Globe,
  Mail,
} from "lucide-react";
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
} from "@/components/portfolio-templates/SocialIcons";
import type { PortfolioRenderData } from "@/lib/db/types";

export function CreativeProfessionalTemplate({
  data,
}: {
  data: PortfolioRenderData;
}) {
  const allSkills = [
    ...data.skills.technical,
    ...data.skills.frameworks,
    ...data.skills.languages,
    ...data.skills.tools,
    ...data.skills.other,
  ];
  const location = [data.personal.city, data.personal.country].filter(Boolean).join(", ");

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#1a1917]">
      <header className="border-b border-[#1a1917]/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="text-lg font-serif font-semibold tracking-tight">
            {data.personal.fullName}
          </span>
          <nav className="flex items-center gap-6 text-xs uppercase tracking-widest text-[#1a1917]/70">
            {data.projects.length > 0 && <a href="#work" className="hover:text-[#1a1917]">Work</a>}
            {data.experience.length > 0 && <a href="#experience" className="hover:text-[#1a1917]">Experience</a>}
            {data.achievements.length > 0 && <a href="#achievements" className="hover:text-[#1a1917]">Honors</a>}
            <a href="#contact" className="hover:text-[#1a1917]">Contact</a>
          </nav>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-20 space-y-24">
        {/* Editorial Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
          <div className="lg:col-span-8 space-y-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[#1a1917]/60">
              {location || "Portfolio"}
            </p>
            <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl font-normal tracking-tight leading-[1.03]">
              {data.personal.headline || data.personal.fullName}
            </h1>
            {data.personal.aboutMe && (
              <p className="text-base sm:text-lg text-[#1a1917]/75 max-w-2xl leading-relaxed">
                {data.personal.aboutMe}
              </p>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              {data.resumeUrl && (
                <a
                  href={data.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1a1917] px-6 py-3 text-sm text-[#faf8f5] hover:opacity-90 transition-opacity"
                >
                  <FileText className="h-4 w-4" /> Curriculum Vitae
                </a>
              )}
              {data.personal.email && (
                <a
                  href={`mailto:${data.personal.email}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#1a1917] px-6 py-3 text-sm text-[#1a1917] hover:bg-[#1a1917] hover:text-[#faf8f5] transition-colors"
                >
                  <Mail className="h-4 w-4" /> Get in Touch
                </a>
              )}
            </div>
          </div>

          {data.personal.profilePhotoUrl && (
            <div className="lg:col-span-4">
              <Image
                src={data.personal.profilePhotoUrl}
                alt={data.personal.fullName}
                width={380}
                height={440}
                unoptimized
                className="w-full max-w-xs aspect-[4/5] object-cover rounded-2xl border border-[#1a1917]/10"
              />
            </div>
          )}
        </section>

        {/* Featured Work */}
        {data.projects.length > 0 && (
          <section id="work" className="space-y-8">
            <div className="border-b border-[#1a1917]/15 pb-3 flex items-baseline justify-between">
              <h2 className="font-serif text-3xl">Selected Work</h2>
              <span className="text-xs uppercase tracking-widest text-[#1a1917]/50">
                {data.projects.length} Projects
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {data.projects.map((proj, idx) => (
                <article key={`${proj.title}-${idx}`} className="space-y-4">
                  {proj.thumbnail_url && (
                    <Image
                      src={proj.thumbnail_url}
                      alt={proj.title}
                      width={640}
                      height={400}
                      unoptimized
                      className="w-full aspect-[16/10] object-cover rounded-xl border border-[#1a1917]/10"
                    />
                  )}
                  <div className="space-y-2">
                    <h3 className="font-serif text-2xl">{proj.title}</h3>
                    <p className="text-sm text-[#1a1917]/75 leading-relaxed">
                      {proj.description}
                    </p>
                    {proj.technologies.length > 0 && (
                      <p className="text-xs uppercase tracking-wider text-[#1a1917]/50">
                        {proj.technologies.join(" · ")}
                      </p>
                    )}
                    <div className="flex gap-4 pt-1 text-xs font-medium">
                      {proj.live_url && (
                        <a
                          href={proj.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 underline"
                        >
                          View Project <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {proj.github_url && (
                        <a
                          href={proj.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 underline"
                        >
                          Repository <GitHubIcon className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Experience & Achievements */}
        {(data.experience.length > 0 || data.achievements.length > 0) && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {data.experience.length > 0 && (
              <div id="experience" className="space-y-5">
                <h2 className="font-serif text-2xl border-b border-[#1a1917]/15 pb-3">
                  Experience
                </h2>
                <div className="space-y-6">
                  {data.experience.map((exp, idx) => (
                    <div key={`${exp.organization}-${idx}`} className="space-y-1">
                      <p className="text-xs uppercase tracking-wider text-[#1a1917]/50">
                        {[exp.start_date, exp.end_date].filter(Boolean).join(" – ")}
                      </p>
                      <h3 className="font-semibold text-base">
                        {exp.role} — {exp.organization}
                      </h3>
                      {exp.description && (
                        <p className="text-sm text-[#1a1917]/75">{exp.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.achievements.length > 0 && (
              <div id="achievements" className="space-y-5">
                <h2 className="font-serif text-2xl border-b border-[#1a1917]/15 pb-3">
                  Achievements
                </h2>
                <div className="space-y-6">
                  {data.achievements.map((ach, idx) => (
                    <div key={`${ach.title}-${idx}`} className="space-y-1">
                      {ach.achievement_date && (
                        <p className="text-xs uppercase tracking-wider text-[#1a1917]/50">
                          {ach.achievement_date}
                        </p>
                      )}
                      <h3 className="font-semibold text-base">{ach.title}</h3>
                      {ach.description && (
                        <p className="text-sm text-[#1a1917]/75">{ach.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Education & Capabilities */}
        {(data.education.length > 0 || allSkills.length > 0) && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-12 border-t border-[#1a1917]/15 pt-12">
            {data.education.length > 0 && (
              <div className="space-y-3">
                <h2 className="font-serif text-2xl">Education</h2>
                {data.education.map((edu, idx) => (
                  <div key={`${edu.institution}-${idx}`}>
                    <h3 className="font-semibold">{edu.institution}</h3>
                    <p className="text-sm text-[#1a1917]/75">
                      {[edu.degree, edu.specialization, edu.year_or_graduation]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {allSkills.length > 0 && (
              <div className="space-y-3">
                <h2 className="font-serif text-2xl">Capabilities</h2>
                <p className="text-sm text-[#1a1917]/75 leading-relaxed">
                  {allSkills.join(" · ")}
                </p>
              </div>
            )}
          </section>
        )}

        {/* Contact */}
        <footer
          id="contact"
          className="border-t border-[#1a1917]/15 pt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <p className="font-serif text-2xl">{data.personal.fullName}</p>
            {data.personal.email && (
              <a
                href={`mailto:${data.personal.email}`}
                className="text-sm underline text-[#1a1917]/80"
              >
                {data.personal.email}
              </a>
            )}
          </div>
          <div className="flex flex-wrap gap-4 text-xs uppercase tracking-wider">
            {data.links.linkedin && (
              <a href={data.links.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                <LinkedInIcon className="h-3.5 w-3.5" /> LinkedIn
              </a>
            )}
            {data.links.github && (
              <a href={data.links.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                <GitHubIcon className="h-3.5 w-3.5" /> GitHub
              </a>
            )}
            {data.links.instagram && (
              <a href={data.links.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                <InstagramIcon className="h-3.5 w-3.5" /> Instagram
              </a>
            )}
            {data.links.blog && (
              <a href={data.links.blog} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                <Globe className="h-3.5 w-3.5" /> Blog
              </a>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
