import { brand } from "@/lib/config";

export default function PrivacyPage() {
  return (
    <section className="py-20 lg:py-24 bg-background text-foreground">
      <div className="ff-container">
        <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-[48px] font-semibold tracking-[-0.025em] mb-3 text-foreground">
            Privacy Policy
          </h1>
          <p className="text-muted text-base">
            Last updated: December 2026
          </p>
        </div>

        <div className="space-y-8 text-muted leading-relaxed text-sm md:text-base">
          <section>
            <h2 className="text-xl font-semibold mb-2.5 text-foreground">
              Information We Collect
            </h2>
            <p>
              We collect information that you provide to us, including your name,
              email address, WhatsApp number, college/university, course, year of
              study, and other details when you contact us or enquire about our
              services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2.5 text-foreground">
              How We Use Your Information
            </h2>
            <p>
              We use the information we collect to respond to your enquiries,
              provide our services, improve our website, and send you occasional
              communications about our offerings.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2.5 text-foreground">
              Data Protection
            </h2>
            <p>
              We take reasonable measures to protect your information. However,
              no method of transmission over the internet or electronic storage is
              100% secure.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2.5 text-foreground">
              Third-Party Services
            </h2>
            <p>
              We may use third-party service providers to facilitate our services,
              handle payments, or analyze how our website is used. These third
              parties have access to your information only as necessary to perform
              their tasks.
            </p>
          </section>

          <p className="pt-6 border-t border-border text-sm">
            For more information, please contact us at{" "}
            <a
              href={`mailto:${brand.email}`}
              className="text-accent underline hover:text-accent-hover"
            >
              {brand.email}
            </a>
            .
          </p>
        </div>
        </div>
      </div>
    </section>
  );
}
