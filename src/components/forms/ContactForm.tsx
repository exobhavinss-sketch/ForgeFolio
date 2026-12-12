"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import { Controller, useForm, type FieldErrors, type Resolver } from "react-hook-form";
import { z } from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Copy, ExternalLink } from "lucide-react";

import { brand, pricingPackages } from "@/lib/config";
import { buildWhatsAppUrl, getWhatsAppNumber } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";

const PACKAGE_IDS = ["starter", "professional", "premium"] as const;
type PackageId = (typeof PACKAGE_IDS)[number];

const contactFormSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().min(1, "Email is required").email("Valid email is required"),
  whatsapp: z.string().trim().min(10, "Valid WhatsApp number is required").max(20),
  college: z.string().trim().min(2, "College/university is required").max(100),
  course: z.string().trim().min(2, "Course is required").max(100),
  year: z.string().trim().min(1, "Year of study is required").max(50),
  package: z.enum(PACKAGE_IDS, { message: "Please select a package" }),
  designStyle: z.string().trim().min(1, "Design style is required").max(100),
  additionalRequirements: z.string().max(500).optional(),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

const zodFormResolver: Resolver<ContactFormValues> = async (values) => {
  const result = contactFormSchema.safeParse(values);
  if (result.success) {
    return { values: result.data, errors: {} };
  }

  const fieldErrors: FieldErrors<ContactFormValues> = {};
  for (const issue of result.error.issues) {
    const fieldName = issue.path[0] as keyof ContactFormValues | undefined;
    if (fieldName && !fieldErrors[fieldName]) {
      fieldErrors[fieldName] = {
        type: issue.code,
        message: issue.message,
      };
    }
  }
  return { values: {}, errors: fieldErrors };
};

function isValidPackageId(value: string | null): value is PackageId {
  return Boolean(value && PACKAGE_IDS.includes(value as PackageId));
}

export const ContactForm = () => {
  const [generatedMessage, setGeneratedMessage] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const packageParam = searchParams.get("package");
  const initialPackage: PackageId = isValidPackageId(packageParam)
    ? packageParam
    : "starter";

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodFormResolver,
    defaultValues: {
      fullName: "",
      email: "",
      whatsapp: "",
      college: "",
      course: "",
      year: "",
      package: initialPackage,
      designStyle: "",
      additionalRequirements: "",
    },
  });

  useEffect(() => {
    if (isValidPackageId(packageParam)) {
      setValue("package", packageParam, { shouldValidate: true });
    }
  }, [packageParam, setValue]);

  const generateWhatsAppMessage = (data: ContactFormValues) => {
    const pkg = pricingPackages[data.package];
    const requirements = data.additionalRequirements?.trim()
      ? `\nAdditional Requirements: ${data.additionalRequirements.trim()}`
      : "";

    return [
      `${brand.name} Enquiry`,
      "",
      `Package: ${pkg.name} (${pkg.priceLabel})`,
      `Full Name: ${data.fullName}`,
      `Email: ${data.email}`,
      `WhatsApp: ${data.whatsapp}`,
      `College/University: ${data.college}`,
      `Course: ${data.course}`,
      `Year of Study: ${data.year}`,
      `Design Style: ${data.designStyle}${requirements}`,
      "",
      "Please contact me regarding my portfolio website enquiry.",
    ].join("\n");
  };

  const submitHandler = async (data: ContactFormValues) => {
    try {
      await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch {
      // Keep WhatsApp enquiry flow resilient even if background persistence fails
    }

    const message = generateWhatsAppMessage(data);
    setGeneratedMessage(message);
    setCopied(false);

    const phoneNumber = getWhatsAppNumber(brand.businessPhone);
    if (phoneNumber) {
      const url = buildWhatsAppUrl(phoneNumber, message);
      setWhatsappUrl(url);
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      setWhatsappUrl(null);
    }
  };

  const handleCopyMessage = async () => {
    if (!generatedMessage) return;
    try {
      await navigator.clipboard.writeText(generatedMessage);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    reset({
      fullName: "",
      email: "",
      whatsapp: "",
      college: "",
      course: "",
      year: "",
      package: initialPackage,
      designStyle: "",
      additionalRequirements: "",
    });
    setGeneratedMessage(null);
    setWhatsappUrl(null);
    setCopied(false);
  };

  return (
    <form onSubmit={handleSubmit(submitHandler)} className="space-y-4" noValidate>
      <div>
        <label htmlFor="fullName" className="block text-xs font-medium text-foreground mb-1.5">
          Full Name
        </label>
        <Input
          id="fullName"
          {...register("fullName")}
          placeholder="Enter your full name"
          error={errors.fullName?.message}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="email" className="block text-xs font-medium text-foreground mb-1.5">
            Email Address
          </label>
          <Input
            id="email"
            {...register("email")}
            type="email"
            placeholder="you@example.com"
            error={errors.email?.message}
          />
        </div>

        <div>
          <label htmlFor="whatsapp" className="block text-xs font-medium text-foreground mb-1.5">
            WhatsApp Number
          </label>
          <Input
            id="whatsapp"
            {...register("whatsapp")}
            type="tel"
            placeholder="+91 99999 99999"
            error={errors.whatsapp?.message}
          />
        </div>
      </div>

      <div>
        <label htmlFor="college" className="block text-xs font-medium text-foreground mb-1.5">
          College / University
        </label>
        <Input
          id="college"
          {...register("college")}
          placeholder="Enter your college or university"
          error={errors.college?.message}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="course" className="block text-xs font-medium text-foreground mb-1.5">
            Course
          </label>
          <Input
            id="course"
            {...register("course")}
            placeholder="e.g., B.Tech, BCA, MCA"
            error={errors.course?.message}
          />
        </div>

        <div>
          <label htmlFor="year" className="block text-xs font-medium text-foreground mb-1.5">
            Current Year of Study
          </label>
          <Input
            id="year"
            {...register("year")}
            placeholder="e.g., 2nd year, Final year"
            error={errors.year?.message}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-foreground mb-1.5">
            Selected Package
          </label>
          <Controller
            name="package"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(value) => {
                  if (isValidPackageId(value)) {
                    field.onChange(value);
                  }
                }}
              >
                <SelectTrigger aria-label="Selected Package">
                  <SelectValue placeholder="Select a package" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="starter">Starter — ₹999</SelectItem>
                  <SelectItem value="professional">Professional — ₹1,499</SelectItem>
                  <SelectItem value="premium">Premium — ₹2,499</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.package && (
            <p className="mt-1 text-xs text-destructive">{errors.package.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="designStyle" className="block text-xs font-medium text-foreground mb-1.5">
            Preferred Design Style
          </label>
          <Input
            id="designStyle"
            {...register("designStyle")}
            placeholder="e.g., Minimalist, Dark, Editorial"
            error={errors.designStyle?.message}
          />
        </div>
      </div>

      <div>
        <label htmlFor="additionalRequirements" className="block text-xs font-medium text-foreground mb-1.5">
          Additional Requirements
        </label>
        <Textarea
          id="additionalRequirements"
          {...register("additionalRequirements")}
          placeholder="Any specific requirements or preferences..."
          error={errors.additionalRequirements?.message}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button
          type="submit"
          variant="default"
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? "Preparing..." : "Submit Enquiry"}
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/")}
        >
          Cancel
        </Button>
      </div>

      {generatedMessage && (
        <div
          role="status"
          className="rounded-xl border border-border bg-background p-5 space-y-3 mt-4"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">
              Enquiry Ready
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs text-accent hover:underline"
            >
              Reset Form
            </button>
          </div>
          <p className="text-xs text-muted">
            {whatsappUrl
              ? "Your WhatsApp enquiry has been prepared. If the window did not open, use the button below."
              : `WhatsApp business number is not configured yet. Copy your formatted enquiry below and email it to ${brand.email}.`}
          </p>
          <pre className="whitespace-pre-wrap rounded-lg bg-surface p-3 text-xs text-foreground font-mono border border-border">
            {generatedMessage}
          </pre>
          <div className="flex flex-wrap gap-2">
            {whatsappUrl && (
              <Button asChild variant="default" size="sm">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2"
                >
                  Open WhatsApp
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleCopyMessage}
              className="inline-flex items-center gap-2"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy Message"}
            </Button>
          </div>
        </div>
      )}
    </form>
  );
};
