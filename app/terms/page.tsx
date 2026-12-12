import { brand } from "@/lib/config";

export default function TermsPage() {
  return (
    <section className="py-20 lg:py-24 bg-background text-foreground">
      <div className="ff-container">
        <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-[48px] font-semibold tracking-[-0.025em] mb-3 text-foreground">
            Terms and Conditions
          </h1>
          <p className="text-muted text-base">
            Last updated: December 2026
          </p>
        </div>

        <div className="space-y-8 text-muted leading-relaxed text-sm md:text-base">
          <section>
            <h2 className="text-xl font-semibold mb-2.5 text-foreground">
              Overview
            </h2>
            <p>
              These terms and conditions govern the use of {brand.name}&apos;s
              website and services. By accessing or using our website, you accept
              these terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2.5 text-foreground">
              Service Description
            </h2>
            <p>
              {brand.name} provides personal portfolio website design and
              development services for students, developers, and freshers. All
              websites are custom-designed based on client requirements.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2.5 text-foreground">
              Order Process
            </h2>
            <ol className="list-decimal list-inside space-y-2">
              <li>
                Students submit an enquiry form with their details and package
                selection.
              </li>
              <li>
                {brand.name} reviews the information and generates a WhatsApp
                enquiry message.
              </li>
              <li>Payment is processed via WhatsApp.</li>
              <li>
                {brand.name} designs and develops the personalized website.
              </li>
              <li>
                The student reviews and approves the design with included
                revisions.
              </li>
              <li>
                The website is deployed and the student receives their live link.
              </li>
            </ol>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2.5 text-foreground">
              Revisions
            </h2>
            <p>
              Starter and Professional packages include 2 revision rounds. The
              Premium package includes 3 revision rounds. Additional revisions may
              be subject to extra charges.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2.5 text-foreground">
              Intellectual Property
            </h2>
            <p>
              Once delivered, you fully own your website. The code, design, and
              all content are transferred to you.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2.5 text-foreground">
              Limitation of Liability
            </h2>
            <p>
              {brand.name} is not liable for any indirect, incidental, or
              consequential damages arising from the use or inability to use our
              services.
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
