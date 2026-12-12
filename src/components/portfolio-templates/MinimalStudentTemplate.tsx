import Image from "next/image";
import {
  Award,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  MapPin,
} from "lucide-react";
import {
  GitHubIcon,
  LinkedInIcon,
} from "@/components/portfolio-templates/SocialIcons";
import type { PortfolioRenderData } from "@/lib/db/types";

export function MinimalStudentTemplate({ data }: { data: PortfolioRenderData }) {
  const allSkills = [
    ...data.skills.languages,
    ...data.skills.frameworks,
    ...data.skills.technical,
    ...data.skills.tools,
    ...data.skills.other,
  ];
  const location = [data.personal.city, data.personal.country].filter(Boolean).join(", ");

  return (
    <div className="min-h-screen bg-white text-[#1d1d1f]">
      <header className="border-b border-black/10 bg-white/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-6 h-12 flex items-center justify-between text-xs">
          <span className="font-semibold text-[#1d1d1f]">
            {data.personal.fullName}
          </span>
          <nav className="flex items-center gap-5 text-[#6e6e73]">
            {data.education.length > 0 && <a href="#education" className="hover:text-[#1d1d1f]">Education</a>}
            {allSkills.length > 0 && <a href="#skills" className="hover:text-[#1d1d1f]">Skills</a>}
            {data.projects.length > 0 && <a href="#projects" className="hover:text-[#1d1d1f]">Projects</a>}
            {data.certifications.length > 0 && <a href="#certifications" className="hover:text-[#1d1d1f]">Certifications</a>}
            <a href="#contact" className="hover:text-[#1d1d1f]">Contact</a>
          </nav>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-16 space-y-16">
        {/* Minimalist Hero */}
        <section className="text-center space-y-5">
          {data.personal.profilePhotoUrl && (
            <Image
              src={data.personal.profilePhotoUrl}
              alt={data.personal.fullName}
              width={112}
              height={112}
              unoptimized
              className="w-24 h-24 rounded-full object-cover mx-auto border border-black/10"
            />
          )}
          <div className="space-y-2">
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#1d1d1f]">
              {data.personal.fullName}
            </h1>
            {data.personal.headline && (
              <p className="text-lg sm:text-xl text-[#6e6e73]">
                {data.personal.headline}
              </p>
            )}
            {location && (
              <p className="text-xs text-[#6e6e73] inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {location}
              </p>
            )}
          </div>

          {data.personal.aboutMe && (
            <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#1d1d1f]/80 leading-relaxed">
              {data.personal.aboutMe}
            </p>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {data.resumeUrl && (
              <a
                href={data.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-5 py-2.5 text-sm text-white hover:bg-[#0076df] transition-colors"
              >
                <FileText className="h-4 w-4" /> Download Resume
              </a>
            )}
            {data.personal.email && (
              <a
                href={`mailto:${data.personal.email}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#0066cc] px-5 py-2.5 text-sm text-[#0066cc] hover:bg-[#0066cc] hover:text-white transition-colors"
              >
                <Mail className="h-4 w-4" /> Contact Me
              </a>
            )}
          </div>
        </section>

        {/* Education */}
        {data.education.length > 0 && (
          <section id="education" className="space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight">Education</h2>
            <div className="grid grid-cols-1 gap-4">
              {data.education.map((edu, idx) => (
                <div
                  key={`${edu.institution}-${idx}`}
                  className="rounded-2xl bg-[#f5f5f7] border border-black/5 p-6"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold text-base text-[#1d1d1f]">
                      {edu.institution}
                    </h3>
                    {edu.year_or_graduation && (
                      <span className="text-xs text-[#6e6e73]">
                        {edu.year_or_graduation}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#1d1d1f]/80 mt-1">
                    {[edu.degree, edu.specialization].filter(Boolean).join(" — ")}
                  </p>
                  {edu.academic_details && (
                    <p className="text-xs text-[#6e6e73] mt-2 leading-relaxed">
                      {edu.academic_details}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills */}
        {allSkills.length > 0 && (
          <section id="skills" className="space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight">Skills</h2>
            <div className="rounded-2xl bg-[#f5f5f7] border border-black/5 p-6 flex flex-wrap gap-2">
              {allSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-black/10 text-xs font-medium text-[#1d1d1f]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <section id="projects" className="space-y-5">
            <h2 className="text-2xl font-semibold tracking-tight">Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data.projects.map((proj, idx) => (
                <article
                  key={`${proj.title}-${idx}`}
                  className="rounded-2xl bg-[#f5f5f7] border border-black/5 overflow-hidden flex flex-col justify-between"
                >
                  {proj.thumbnail_url && (
                    <Image
                      src={proj.thumbnail_url}
                      alt={proj.title}
                      width={600}
                      height={320}
                      unoptimized
                      className="w-full h-40 object-cover border-b border-black/5"
                    />
                  )}
                  <div className="p-6 space-y-3 flex-1">
                    <h3 className="text-lg font-semibold text-[#1d1d1f]">
                      {proj.title}
                    </h3>
                    <p className="text-sm text-[#6e6e73] leading-relaxed">
                      {proj.description}
                    </p>
                    {proj.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {proj.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="text-[11px] px-2.5 py-0.5 rounded-full bg-white text-[#1d1d1f] border border-black/10"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {(proj.github_url || proj.live_url) && (
                    <div className="px-6 py-3.5 border-t border-black/10 flex gap-4 text-xs">
                      {proj.github_url && (
                        <a
                          href={proj.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0066cc] hover:underline"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" /> GitHub
                        </a>
                      )}
                      {proj.live_url && (
                        <a
                          href={proj.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0066cc] hover:underline"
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
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight">Experience</h2>
            <div className="space-y-3">
              {data.experience.map((exp, idx) => (
                <div
                  key={`${exp.organization}-${idx}`}
                  className="rounded-2xl bg-[#f5f5f7] border border-black/5 p-6"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <h3 className="font-semibold text-[#1d1d1f]">
                      {exp.role} • {exp.organization}
                    </h3>
                    {(exp.start_date || exp.end_date) && (
                      <span className="text-xs text-[#6e6e73]">
                        {[exp.start_date, exp.end_date].filter(Boolean).join(" – ")}
                      </span>
                    )}
                  </div>
                  {exp.description && (
                    <p className="text-sm text-[#6e6e73] mt-2">{exp.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certifications */}
        {data.certifications.length > 0 && (
          <section id="certifications" className="space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight">Certifications</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.certifications.map((cert, idx) => (
                <div
                  key={`${cert.name}-${idx}`}
                  className="rounded-2xl bg-[#f5f5f7] border border-black/5 p-5 space-y-1.5"
                >
                  <div className="flex items-start gap-2">
                    <Award className="h-4 w-4 text-[#0071e3] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-sm text-[#1d1d1f]">
                        {cert.name}
                      </h3>
                      <p className="text-xs text-[#6e6e73]">
                        {[cert.issuing_organization, cert.issue_date]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    </div>
                  </div>
                  {(cert.credential_url || cert.certificate_url) && (
                    <a
                      href={cert.credential_url || cert.certificate_url || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#0066cc] hover:underline"
                    >
                      Verify Credential <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Contact */}
        <footer
          id="contact"
          className="rounded-2xl bg-[#f5f5f7] border border-black/5 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h2 className="text-lg font-semibold text-[#1d1d1f]">Connect</h2>
            {data.personal.email && (
              <a
                href={`mailto:${data.personal.email}`}
                className="text-sm text-[#0066cc] hover:underline"
              >
                {data.personal.email}
              </a>
            )}
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-[#0066cc]">
            {data.links.github && (
              <a href={data.links.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                <GitHubIcon className="h-3.5 w-3.5" /> GitHub
              </a>
            )}
            {data.links.linkedin && (
              <a href={data.links.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                <LinkedInIcon className="h-3.5 w-3.5" /> LinkedIn
              </a>
            )}
            {data.links.blog && (
              <a href={data.links.blog} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                <Globe className="h-3.5 w-3.5" /> Website
              </a>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
