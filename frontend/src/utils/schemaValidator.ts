export interface SchemaValidationResult {
  isValid: boolean;
  formatted?: string;
  formattedJson?: string;
  error?: string;
}

export function validateAndFormatSchema(rawJson: string): SchemaValidationResult {
  if (!rawJson || !rawJson.trim()) {
    return { isValid: true, formatted: "", formattedJson: "" };
  }

  try {
    const parsed = JSON.parse(rawJson);
    if (typeof parsed !== "object" || parsed === null) {
      return { isValid: false, error: "Schema must be a valid JSON object." };
    }
    const formatted = JSON.stringify(parsed, null, 2);
    return {
      isValid: true,
      formatted,
      formattedJson: formatted,
    };
  } catch (err) {
    return {
      isValid: false,
      error: err instanceof Error ? err.message : "Malformed JSON syntax.",
    };
  }
}

export interface DefaultSchemaParams {
  title: string;
  description: string;
  url: string;
  imageUrl: string;
  datePublished: string;
  authorName: string;
}

export function generateDefaultArticleSchema({
  title,
  description,
  url,
  imageUrl,
  datePublished,
  authorName,
}: DefaultSchemaParams): string {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: description,
    image: imageUrl ? [imageUrl] : [],
    datePublished: datePublished || new Date().toISOString(),
    dateModified: new Date().toISOString(),
    author: {
      "@type": "Person",
      name: authorName || "Cameron Hughes",
      jobTitle: "CEC Accredited Master Electrician",
    },
    publisher: {
      "@type": "Organization",
      name: "Sky Electrical & Solar",
      url: "https://skyelectricalandsolar.com.au",
      logo: {
        "@type": "ImageObject",
        url: "https://skyelectricalandsolar.com/logo.webp",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
  };

  return JSON.stringify(schema, null, 2);
}
