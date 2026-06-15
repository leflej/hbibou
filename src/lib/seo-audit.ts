import * as cheerio from "cheerio";

export type AuditIssueStatus = "success" | "warning" | "error";

export interface AuditIssue {
  id: string;
  title: string;
  status: AuditIssueStatus;
  description: string;
  recommendation: string;
}

export interface AuditMetrics {
  statusCode: number;
  isHttps: boolean;
  title: string | null;
  titleLength: number;
  metaDescription: string | null;
  metaDescriptionLength: number;
  h1Count: number;
  h1Text: string | null;
  h2Count: number;
  wordCount: number;
  imageCount: number;
  imagesMissingAlt: number;
  internalLinks: number;
  externalLinks: number;
  hasCanonical: boolean;
  hasViewport: boolean;
  hasStructuredData: boolean;
  hasOpenGraph: boolean;
  hasRobotsNoindex: boolean;
  lang: string | null;
  pageSizeKb: number;
}

export interface AuditResult {
  url: string;
  score: number;
  issues: AuditIssue[];
  metrics: AuditMetrics;
}

const TIMEOUT_MS = 12000;

export async function runSeoAudit(targetUrl: string): Promise<AuditResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let html = "";
  let statusCode = 0;

  try {
    const res = await fetch(targetUrl, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; RankFiveBot/1.0; +https://rankfive.app/bot)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    statusCode = res.status;
    html = await res.text();
  } catch (error) {
    clearTimeout(timeout);
    const message =
      error instanceof Error && error.name === "AbortError"
        ? "Le site n'a pas répondu à temps (délai dépassé)."
        : "Impossible d'accéder à cette URL. Vérifiez qu'elle est correcte et accessible publiquement.";
    return {
      url: targetUrl,
      score: 0,
      issues: [
        {
          id: "fetch-error",
          title: "Page inaccessible",
          status: "error",
          description: message,
          recommendation:
            "Vérifiez que l'URL est correcte, que le site est en ligne et qu'il ne bloque pas les robots externes.",
        },
      ],
      metrics: emptyMetrics(targetUrl, statusCode),
    };
  } finally {
    clearTimeout(timeout);
  }

  const $ = cheerio.load(html);
  const parsedUrl = new URL(targetUrl);

  // Title
  const title = $("title").first().text().trim() || null;
  const titleLength = title?.length ?? 0;

  // Meta description
  const metaDescription =
    $('meta[name="description"]').attr("content")?.trim() || null;
  const metaDescriptionLength = metaDescription?.length ?? 0;

  // Headings
  const h1Elements = $("h1");
  const h1Count = h1Elements.length;
  const h1Text = h1Count > 0 ? h1Elements.first().text().trim() : null;
  const h2Count = $("h2").length;

  // Word count (strip script/style/nav/footer noise)
  const bodyClone = $("body").clone();
  bodyClone.find("script, style, noscript, nav, footer, svg").remove();
  const bodyText = bodyClone.text().replace(/\s+/g, " ").trim();
  const wordCount = bodyText.length ? bodyText.split(" ").length : 0;

  // Images
  const images = $("img");
  const imageCount = images.length;
  let imagesMissingAlt = 0;
  images.each((_, el) => {
    const alt = $(el).attr("alt");
    if (!alt || alt.trim().length === 0) imagesMissingAlt++;
  });

  // Links
  let internalLinks = 0;
  let externalLinks = 0;
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
      return;
    }
    try {
      const linkUrl = new URL(href, parsedUrl.origin);
      if (linkUrl.hostname === parsedUrl.hostname) {
        internalLinks++;
      } else {
        externalLinks++;
      }
    } catch {
      // ignore malformed URLs
    }
  });

  // Canonical
  const hasCanonical = $('link[rel="canonical"]').length > 0;

  // Viewport
  const hasViewport = $('meta[name="viewport"]').length > 0;

  // Structured data
  const hasStructuredData = $('script[type="application/ld+json"]').length > 0;

  // Open Graph
  const hasOpenGraph =
    $('meta[property="og:title"]').length > 0 &&
    $('meta[property="og:description"]').length > 0;

  // Robots
  const robotsContent = $('meta[name="robots"]').attr("content")?.toLowerCase() ?? "";
  const hasRobotsNoindex = robotsContent.includes("noindex");

  // Lang
  const lang = $("html").attr("lang") || null;

  // HTTPS
  const isHttps = parsedUrl.protocol === "https:";

  const pageSizeKb = Math.round((Buffer.byteLength(html, "utf8") / 1024) * 10) / 10;

  const metrics: AuditMetrics = {
    statusCode,
    isHttps,
    title,
    titleLength,
    metaDescription,
    metaDescriptionLength,
    h1Count,
    h1Text,
    h2Count,
    wordCount,
    imageCount,
    imagesMissingAlt,
    internalLinks,
    externalLinks,
    hasCanonical,
    hasViewport,
    hasStructuredData,
    hasOpenGraph,
    hasRobotsNoindex,
    lang,
    pageSizeKb,
  };

  const { issues, score } = buildIssuesAndScore(metrics);

  return { url: targetUrl, score, issues, metrics };
}

function emptyMetrics(url: string, statusCode: number): AuditMetrics {
  return {
    statusCode,
    isHttps: url.startsWith("https://"),
    title: null,
    titleLength: 0,
    metaDescription: null,
    metaDescriptionLength: 0,
    h1Count: 0,
    h1Text: null,
    h2Count: 0,
    wordCount: 0,
    imageCount: 0,
    imagesMissingAlt: 0,
    internalLinks: 0,
    externalLinks: 0,
    hasCanonical: false,
    hasViewport: false,
    hasStructuredData: false,
    hasOpenGraph: false,
    hasRobotsNoindex: false,
    lang: null,
    pageSizeKb: 0,
  };
}

interface Check {
  id: string;
  weight: number;
  evaluate: (m: AuditMetrics) => { ratio: number; issue: AuditIssue };
}

const CHECKS: Check[] = [
  {
    id: "https",
    weight: 5,
    evaluate: (m) => ({
      ratio: m.isHttps ? 1 : 0,
      issue: m.isHttps
        ? success("https", "Connexion sécurisée (HTTPS)", "Le site utilise HTTPS, un critère de confiance pour Google.")
        : error("https", "Pas de HTTPS", "Le site n'utilise pas HTTPS.", "Migrez votre site vers HTTPS : c'est un facteur de classement et de confiance pour les utilisateurs."),
    }),
  },
  {
    id: "title",
    weight: 12,
    evaluate: (m) => {
      if (!m.title) {
        return {
          ratio: 0,
          issue: error("title", "Balise <title> manquante", "Aucune balise <title> n'a été trouvée sur la page.", "Ajoutez un titre unique et descriptif contenant votre mot-clé principal (50 à 60 caractères)."),
        };
      }
      if (m.titleLength >= 30 && m.titleLength <= 65) {
        return {
          ratio: 1,
          issue: success("title", "Titre optimisé", `Titre de ${m.titleLength} caractères : « ${m.title} ».`),
        };
      }
      return {
        ratio: 0.5,
        issue: warning("title", "Longueur du titre à améliorer", `Le titre fait ${m.titleLength} caractères (« ${m.title} »).`, "Visez un titre entre 30 et 65 caractères pour un affichage optimal dans les résultats Google."),
      };
    },
  },
  {
    id: "meta-description",
    weight: 10,
    evaluate: (m) => {
      if (!m.metaDescription) {
        return {
          ratio: 0,
          issue: error("meta-description", "Meta description manquante", "Aucune balise meta description n'a été trouvée.", "Rédigez une meta description unique de 70 à 160 caractères incluant votre mot-clé cible et un appel à l'action."),
        };
      }
      if (m.metaDescriptionLength >= 50 && m.metaDescriptionLength <= 160) {
        return {
          ratio: 1,
          issue: success("meta-description", "Meta description optimisée", `${m.metaDescriptionLength} caractères, bien dimensionnée.`),
        };
      }
      return {
        ratio: 0.5,
        issue: warning("meta-description", "Longueur de la meta description à ajuster", `La meta description fait ${m.metaDescriptionLength} caractères.`, "Visez entre 70 et 160 caractères pour éviter la troncature dans les résultats de recherche."),
      };
    },
  },
  {
    id: "h1",
    weight: 10,
    evaluate: (m) => {
      if (m.h1Count === 0) {
        return {
          ratio: 0,
          issue: error("h1", "Balise H1 manquante", "La page ne contient aucun titre H1.", "Ajoutez un titre H1 unique contenant votre mot-clé principal."),
        };
      }
      if (m.h1Count === 1) {
        return {
          ratio: 1,
          issue: success("h1", "Une seule balise H1", `Titre H1 : « ${m.h1Text} ».`),
        };
      }
      return {
        ratio: 0.4,
        issue: warning("h1", "Plusieurs balises H1 détectées", `${m.h1Count} balises H1 trouvées.`, "Conservez une seule balise H1 par page pour clarifier le sujet principal aux yeux de Google."),
      };
    },
  },
  {
    id: "h2",
    weight: 5,
    evaluate: (m) => ({
      ratio: m.h2Count > 0 ? 1 : 0.3,
      issue:
        m.h2Count > 0
          ? success("h2", "Structure de contenu présente", `${m.h2Count} sous-titres H2 détectés.`)
          : warning("h2", "Aucune sous-section (H2)", "Aucune balise H2 n'a été trouvée.", "Structurez votre contenu avec des sous-titres H2/H3 pour améliorer la lisibilité et le référencement."),
    }),
  },
  {
    id: "word-count",
    weight: 13,
    evaluate: (m) => {
      if (m.wordCount >= 600) {
        return {
          ratio: 1,
          issue: success("word-count", "Contenu riche", `${m.wordCount} mots détectés sur la page.`),
        };
      }
      if (m.wordCount >= 300) {
        return {
          ratio: 0.7,
          issue: warning("word-count", "Contenu un peu léger", `${m.wordCount} mots détectés.`, "Pour viser le top 5, enrichissez votre contenu (600+ mots) en répondant précisément à l'intention de recherche."),
        };
      }
      return {
        ratio: 0.2,
        issue: error("word-count", "Contenu trop court", `Seulement ${m.wordCount} mots détectés.`, "Les pages bien positionnées dépassent généralement 600 mots. Développez votre contenu avec des informations utiles et uniques."),
      };
    },
  },
  {
    id: "images-alt",
    weight: 8,
    evaluate: (m) => {
      if (m.imageCount === 0) {
        return {
          ratio: 0.8,
          issue: success("images-alt", "Pas d'image à vérifier", "Aucune image détectée sur la page."),
        };
      }
      const ratio = 1 - m.imagesMissingAlt / m.imageCount;
      if (ratio === 1) {
        return {
          ratio: 1,
          issue: success("images-alt", "Toutes les images ont un attribut alt", `${m.imageCount} image(s) avec attribut alt renseigné.`),
        };
      }
      return {
        ratio,
        issue: warning("images-alt", "Attributs alt manquants", `${m.imagesMissingAlt} image(s) sur ${m.imageCount} sans attribut alt.`, "Renseignez un attribut alt descriptif pour chaque image (accessibilité + SEO image)."),
      };
    },
  },
  {
    id: "canonical",
    weight: 5,
    evaluate: (m) => ({
      ratio: m.hasCanonical ? 1 : 0.3,
      issue: m.hasCanonical
        ? success("canonical", "Balise canonique présente", "Une balise <link rel=\"canonical\"> a été trouvée.")
        : warning("canonical", "Balise canonique absente", "Aucune balise canonique n'a été trouvée.", "Ajoutez une balise canonical pour éviter les problèmes de contenu dupliqué."),
    }),
  },
  {
    id: "viewport",
    weight: 10,
    evaluate: (m) => ({
      ratio: m.hasViewport ? 1 : 0,
      issue: m.hasViewport
        ? success("viewport", "Site adapté au mobile", "La balise viewport est configurée.")
        : error("viewport", "Balise viewport manquante", "Aucune balise meta viewport n'a été trouvée.", "Ajoutez <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"> : l'indexation mobile-first de Google l'exige."),
    }),
  },
  {
    id: "open-graph",
    weight: 5,
    evaluate: (m) => ({
      ratio: m.hasOpenGraph ? 1 : 0.4,
      issue: m.hasOpenGraph
        ? success("open-graph", "Balises Open Graph présentes", "og:title et og:description sont configurées.")
        : warning("open-graph", "Balises Open Graph incomplètes", "og:title ou og:description sont absentes.", "Ajoutez les balises Open Graph pour améliorer l'apparence de vos partages sur les réseaux sociaux."),
    }),
  },
  {
    id: "structured-data",
    weight: 7,
    evaluate: (m) => ({
      ratio: m.hasStructuredData ? 1 : 0.3,
      issue: m.hasStructuredData
        ? success("structured-data", "Données structurées détectées", "Au moins un bloc JSON-LD a été trouvé.")
        : warning("structured-data", "Pas de données structurées", "Aucun balisage Schema.org (JSON-LD) détecté.", "Ajoutez des données structurées (Organization, Product, FAQ, Article…) pour obtenir des rich snippets dans Google."),
    }),
  },
  {
    id: "indexability",
    weight: 15,
    evaluate: (m) => {
      if (m.hasRobotsNoindex) {
        return {
          ratio: 0,
          issue: error("indexability", "Page bloquée pour l'indexation", "La balise meta robots contient « noindex ».", "Retirez la directive noindex si vous souhaitez que cette page apparaisse dans Google."),
        };
      }
      if (m.statusCode >= 200 && m.statusCode < 300) {
        return {
          ratio: 1,
          issue: success("indexability", "Page indexable", `Code de réponse HTTP ${m.statusCode}.`),
        };
      }
      return {
        ratio: 0.2,
        issue: error("indexability", "Code de réponse problématique", `Code de réponse HTTP ${m.statusCode}.`, "Assurez-vous que la page renvoie un code 200 pour être correctement indexée."),
      };
    },
  },
];

const TOTAL_WEIGHT = CHECKS.reduce((sum, c) => sum + c.weight, 0);

function buildIssuesAndScore(metrics: AuditMetrics) {
  const issues: AuditIssue[] = [];
  let weightedSum = 0;

  for (const check of CHECKS) {
    const { ratio, issue } = check.evaluate(metrics);
    weightedSum += ratio * check.weight;
    issues.push(issue);
  }

  const score = Math.round((weightedSum / TOTAL_WEIGHT) * 100);

  // Sort: errors first, then warnings, then successes
  const order: Record<AuditIssueStatus, number> = { error: 0, warning: 1, success: 2 };
  issues.sort((a, b) => order[a.status] - order[b.status]);

  return { issues, score };
}

function success(id: string, title: string, description: string): AuditIssue {
  return { id, title, status: "success", description, recommendation: "" };
}

function warning(id: string, title: string, description: string, recommendation: string): AuditIssue {
  return { id, title, status: "warning", description, recommendation };
}

function error(id: string, title: string, description: string, recommendation: string): AuditIssue {
  return { id, title, status: "error", description, recommendation };
}
