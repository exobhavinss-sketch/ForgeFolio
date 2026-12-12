import Image from "next/image";
import {
  Award,
  Briefcase,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Terminal,
} from "lucide-react";
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
} from "@/components/portfolio-templates/SocialIcons";
import type { PortfolioRenderData } from "@/lib/db/types";

export function DeveloperProTemplate({ data }: { data: PortfolioRenderData }) {
  const allSkills = [
    ...data.skills.languages,
    ...data.skills.frameworks,
    ...data.skills.technical,
    ...data.skills.tools,
    ...data.skills.other,
  ];
  const location = [data.personal.city, data.personal.country].filter(Boolean).join(", ");

  return (
    <div className="min-h-screen bg-[#0a0a0d] text-[#f5f5f7] font-sans">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#0a0a0d]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="font-mono text-sm font-semibold text-white flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[#3b82f6]" />
            {data.personal.fullName}
          </span>
          <nav className="flex items-center gap-5 text-xs text-white/70">
            {data.projects.length > 0 && <a href="#projects" className="hover:text-white">Projects</a>}
            {allSkills.length > 0 && <a href="#skills" className="hover:text-white">Skills</a>}
            {data.experience.length > 0 && <a href="#experience" className="hover:text-white">Experience</a>}
            {data.education.length > 0 && <a href="#education" className="hover:text-white">Education</a>}
            <a href="#contact" className="hover:text-white">Contact</a>
          </nav>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-16 space-y-20">
        {/* Hero */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-[#3b82f6]">
              Developer Portfolio
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
              {data.personal.fullName}
            </h1>
            {data.personal.headline && (
              <p className="text-xl text-white/80 font-medium">
                {data.personal.headline}
              </p>
            )}
            {data.personal.aboutMe && (
              <p className="text-sm sm:text-base text-white/65 leading-relaxed max-w-2xl">
                {data.personal.aboutMe}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {data.resumeUrl && (
                <a
                  href={data.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#3b82f6] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2563eb] transition-colors"
                >
                  <FileText className="h-4 w-4" />
                  Download Resume
                </a>
              )}
              {data.links.github && (
                <a
                  href={data.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm text-white/90 hover:border-white/50 transition-colors"
                >
                  <GitHubIcon className="h-4 w-4" />
                  GitHub
                </a>
              )}
            </div>
          </div>

          {data.personal.profilePhotoUrl && (
            <div className="md:col-span-4 flex justify-center md:justify-end">
              <Image
                src={data.personal.profilePhotoUrl}
                alt={data.personal.fullName}
                width={200}
                height={200}
                unoptimized
                className="w-44 h-44 rounded-2xl object-cover border border-white/15"
              />
            </div>
          )}
        </section>

        {/* Skills */}
        {allSkills.length > 0 && (
          <section id="skills" className="space-y-6">
            <h2 className="text-2xl font-semibold text-white font-mono">
              {"// Technical Stack"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(
                [
                  ["Languages", data.skills.languages],
                  ["Frameworks", data.skills.frameworks],
                  ["Technical", data.skills.technical],
                  ["Tools", [...data.skills.tools, ...data.skills.other]],
                ] as const
              )
                .filter(([, list]) => list.length > 0)
                .map(([label, list]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-5"
                  >
                    <h3 className="font-mono text-xs uppercase tracking-wider text-[#3b82f6] mb-3">
                      {label}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {list.map((skill) => (
                        <span
                          key={skill}
                          className="text-xs px-2.5 py-1 rounded-md bg-white/10 text-white/90"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <section id="projects" className="space-y-6">
            <h2 className="text-2xl font-semibold text-white font-mono">
              {"// Featured Projects"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.projects.map((proj, idx) => (
                <article
                  key={`${proj.title}-${idx}`}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden flex flex-col justify-between"
                >
                  {proj.thumbnail_url && (
                    <Image
                      src={proj.thumbnail_url}
                      alt={proj.title}
                      width={640}
                      height={340}
                      unoptimized
                      className="w-full h-44 object-cover border-b border-white/10"
                    />
                  )}
                  <div className="p-6 space-y-3 flex-1">
                    <h3 className="text-lg font-semibold text-white">{proj.title}</h3>
                    <p className="text-sm text-white/70 leading-relaxed">
                      {proj.description}
                    </p>
                    {proj.highlights.length > 0 && (
                      <ul className="list-disc list-inside text-xs text-white/60 space-y-1">
                        {proj.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    )}
                    {proj.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {proj.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#3b82f6]/15 text-[#93c5fd]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {(proj.github_url || proj.live_url) && (
                    <div className="px-6 py-3.5 border-t border-white/10 flex items-center gap-4 text-xs">
                      {proj.github_url && (
                        <a
                          href={proj.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-white/80 hover:text-white"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" /> Source
                        </a>
                      )}
                      {proj.live_url && (
                        <a
                          href={proj.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#3b82f6] hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Live Demo
                        </a>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Experience */}
        {data.experience.length > 0 && (
          <section id="experience" className="space-y-5">
            <h2 className="text-2xl font-semibold text-white font-mono flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-[#3b82f6]" />
              Experience
            </h2>
            <div className="space-y-4">
              {data.experience.map((exp, idx) => (
                <div
                  key={`${exp.organization}-${idx}`}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold text-white">
                      {exp.role} — {exp.organization}
                    </h3>
                    {(exp.start_date || exp.end_date) && (
                      <span className="font-mono text-xs text-white/50">
                        {[exp.start_date, exp.end_date].filter(Boolean).join(" – ")}
                      </span>
                    )}
                  </div>
                  {exp.description && (
                    <p className="mt-2 text-sm text-white/70 leading-relaxed">
                      {exp.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education & Certifications */}
        {(data.education.length > 0 || data.certifications.length > 0) && (
          <section id="education" className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.education.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-white font-mono flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-[#3b82f6]" />
                  Education
                </h2>
                {data.education.map((edu, idx) => (
                  <div
                    key={`${edu.institution}-${idx}`}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-1"
                  >
                    <h3 className="font-semibold text-white">{edu.institution}</h3>
                    <p className="text-sm text-white/80">
                      {[edu.degree, edu.specialization].filter(Boolean).join(" • ")}
                    </p>
                    {edu.year_or_graduation && (
                      <p className="font-mono text-xs text-white/50">
                        {edu.year_or_graduation}
                      </p>
                    )}
                    {edu.academic_details && (
                      <p className="text-xs text-white/65 pt-1">{edu.academic_details}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {data.certifications.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-white font-mono flex items-center gap-2">
                  <Award className="h-5 w-5 text-[#3b82f6]" />
                  Certifications
                </h2>
                {data.certifications.map((cert, idx) => (
                  <div
                    key={`${cert.name}-${idx}`}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-1"
                  >
                    <h3 className="font-semibold text-white">{cert.name}</h3>
                    <p className="text-xs text-white/70">
                      {[cert.issuing_organization, cert.issue_date].filter(Boolean).join(" • ")}
                    </p>
                    {(cert.credential_url || cert.certificate_url) && (
                      <a
                        href={cert.credential_url || cert.certificate_url || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#3b82f6] hover:underline pt-1"
                      >
                        View Credential <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Achievements */}
        {data.achievements.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-white font-mono">
              {"// Achievements"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.achievements.map((ach, idx) => (
                <div
                  key={`${ach.title}-${idx}`}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <h3 className="font-semibold text-white">{ach.title}</h3>
                  {ach.achievement_date && (
                    <p className="font-mono text-xs text-white/50 mt-0.5">
                      {ach.achievement_date}
                    </p>
                  )}
                  {ach.description && (
                    <p className="text-xs text-white/70 mt-2">{ach.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Contact */}
        <section
          id="contact"
          className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
        >
          <div className="space-y-1.5">
            <h2 className="text-xl font-semibold text-white">Get in Touch</h2>
            {location && (
              <p className="text-xs text-white/60 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" /> {location}
              </p>
            )}
            {data.personal.email && (
              <a
                href={`mailto:${data.personal.email}`}
                className="inline-flex items-center gap-1.5 text-sm text-[#3b82f6] hover:underline"
              >
                <Mail className="h-4 w-4" /> {data.personal.email}
              </a>
            )}
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            {data.links.github && (
              <a
                href={data.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 hover:border-white/40"
              >
                <GitHubIcon className="h-3.5 w-3.5" /> GitHub
              </a>
            )}
            {data.links.linkedin && (
              <a
                href={data.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 hover:border-white/40"
              >
                <LinkedInIcon className="h-3.5 w-3.5" /> LinkedIn
              </a>
            )}
            {data.links.instagram && (
              <a
                href={data.links.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 hover:border-white/40"
              >
                <InstagramIcon className="h-3.5 w-3.5" /> Instagram
              </a>
            )}
            {data.links.blog && (
              <a
                href={data.links.blog}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 hover:border-white/40"
              >
                <Globe className="h-3.5 w-3.5" /> Website
              </a>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
