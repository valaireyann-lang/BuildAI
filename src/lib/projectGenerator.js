const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import JSZip from "jszip";

// Appelle notre fonction serverless Vercel — la clé Gemini reste cachée côté serveur
const PROXY_URL = "https://proxy-gemini-murex.vercel.app/api/generate";

async function callGemini({ prompt, schema }) {
  const res = await fetch(PROXY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, schema }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Erreur lors de la génération IA");
  }
  return data.result;
}

// Certains modèles (notamment les versions "Lite") ne respectent pas toujours
// le schéma et renvoient parfois filename/content comme deux objets séparés
// au lieu d'un seul objet {filename, content}. Cette fonction répare ce cas
// en recollant les morceaux dans l'ordre, tout en laissant intacte une
// réponse déjà bien formée.
function repairFiles(rawFiles) {
  if (!Array.isArray(rawFiles)) return [];
  const repaired = [];
  let pending = null;

  for (const item of rawFiles) {
    const hasFilename = item && typeof item.filename === "string";
    const hasContent = item && typeof item.content === "string";

    if (hasFilename && hasContent) {
      // Objet déjà complet, on garde tel quel
      if (pending) repaired.push(pending); // sécurité, ne devrait pas arriver
      pending = null;
      repaired.push({ filename: item.filename, content: item.content });
    } else if (hasFilename && !hasContent) {
      if (pending) repaired.push(pending);
      pending = { filename: item.filename, content: "" };
    } else if (!hasFilename && hasContent) {
      if (pending) {
        pending.content = item.content;
        repaired.push(pending);
        pending = null;
      }
    }
  }
  if (pending) repaired.push(pending);
  return repaired;
}

const GENERATION_PROMPTS = {
  apps_sites: `Tu es un développeur web expert. Basé sur ce cahier des charges, génère le code COMPLET et FONCTIONNEL d'un site web moderne.
Génère les fichiers suivants:
- index.html (page principale, structure HTML5 complète, liens vers style.css et script.js)
- style.css (styles modernes, responsive, avec variables CSS)
- script.js (interactivité, animations)
Le site doit être professionnel, responsive (mobile + desktop), avec un design moderne.
Inclus TOUT le contenu dans les fichiers - pas de placeholders.`,
  agent_ia: `Tu es un expert en intelligence artificielle. Basé sur ce cahier des charges, génère le code COMPLET d'un agent IA fonctionnel.
Génère les fichiers suivants:
- agent.js (logique principale de l'agent, avec gestion de conversation)
- config.json (configuration de l'agent: nom, personnalité, paramètres)
- README.md (instructions d'installation et d'utilisation)
L'agent doit être prêt à l'emploi avec des exemples concrets.`,
  prompts_ia: `Tu es un expert en prompt engineering. Basé sur ce cahier des charges, génère des prompts IA optimisés et prêts à l'emploi.
Génère les fichiers suivants:
- Un fichier .txt par prompt (prompt_01.txt, prompt_02.txt, etc.)
- README.md (explications et cas d'usage de chaque prompt)
Chaque prompt doit être détaillé, structuré avec un contexte clair, des instructions précises et un format de sortie attendu.`,
  workflows_ia: `Tu es un expert en automatisation. Basé sur ce cahier des charges, génère les scripts et configurations d'un workflow IA complet.
Génère les fichiers suivants:
- workflow.js (script principal avec déclencheurs et actions)
- config.json (configuration: triggers, API keys placeholders, schedules)
- README.md (instructions de configuration et d'utilisation)
Le workflow doit être fonctionnel, documenté et prêt à personnaliser.`,
};

const MODIFICATION_PROMPT = `Tu es un expert développeur. Voici les fichiers actuels d'un projet ainsi qu'une demande de modification du client.
Applique la modification demandée et renvoie TOUS les fichiers mis à jour avec leur contenu complet.
Si la modification ne concerne qu'un fichier, renvoie quand même tous les fichiers (y compris ceux qui n'ont pas changé).
Ne supprime aucune fonctionnalité existante, ajoute ou modifie uniquement ce qui est demandé.`;

// Generate project files via LLM (no ZIP, no email)
export async function generateProjectFiles(project, onProgress) {
  const brief = project.brief;
  const serviceType = project.service_type;

  onProgress?.("Génération du code par l'IA...");
  const response = await callGemini({
    prompt: `${GENERATION_PROMPTS[serviceType] || GENERATION_PROMPTS.apps_sites}\n\n=== CAHIER DES CHARGES ===\n${JSON.stringify(brief, null, 2)}\n\nGénère TOUS les fichiers nécessaires. Chaque fichier doit avoir un "filename" et un "content" complet.`,
    schema: {
      type: "object",
      properties: {
        files: {
          type: "array",
          items: {
            type: "object",
            properties: {
              filename: { type: "string" },
              content: { type: "string" },
            },
            required: ["filename", "content"],
          },
        },
      },
      required: ["files"],
    },
  });

  const generated_files = repairFiles(response.files);
  onProgress?.("Projet généré !");
  return { generated_files };
}

// Regenerate project files with a modification request
export async function modifyProjectFiles(project, modificationRequest, onProgress) {
  const brief = project.brief;
  const serviceType = project.service_type;
  const existingFiles = project.generated_files || [];

  onProgress?.("Application de votre modification...");
  const response = await callGemini({
    prompt: `${GENERATION_PROMPTS[serviceType] || GENERATION_PROMPTS.apps_sites}\n\n=== CAHIER DES CHARGES ===\n${JSON.stringify(brief, null, 2)}\n\n=== FICHIERS ACTUELS ===\n${existingFiles.map((f) => `--- ${f.filename} ---\n${f.content}`).join("\n\n")}\n\n=== DEMANDE DE MODIFICATION DU CLIENT ===\n${modificationRequest}\n\n${MODIFICATION_PROMPT}\n\nRenvoie TOUS les fichiers avec un "filename" et un "content" complet.`,
    schema: {
      type: "object",
      properties: {
        files: {
          type: "array",
          items: {
            type: "object",
            properties: {
              filename: { type: "string" },
              content: { type: "string" },
            },
            required: ["filename", "content"],
          },
        },
      },
      required: ["files"],
    },
  });

  const generated_files = repairFiles(response.files) || existingFiles;
  onProgress?.("Modification appliquée !");
  return { generated_files };
}

// Create ZIP from existing generated files and send email
export async function deliverProject(project, onProgress) {
  const brief = project.brief;
  const serviceType = project.service_type;
  const safeTitle = (brief.title || "projet_buildai")
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "_")
    .replace(/_+/g, "_")
    .substring(0, 40);

  // 1. Create ZIP
  onProgress?.("Création du package ZIP...");
  const zip = new JSZip();
  const folder = zip.folder(safeTitle);

  const files = project.generated_files || [];
  for (const file of files) {
    folder.file(file.filename, file.content || "");
  }

  // Add README
  folder.file(
    "README_BUILDAI.md",
    `# ${brief.title || "Projet BuildAI"}\n\n${brief.description || ""}\n\n## Formule\n${brief.pricing_tier || "N/A"} — ${brief.estimated_price || 0} €\n\n## Fonctionnalités\n${(brief.features || []).map((f) => `- ${f}`).join("\n")}\n\n## Suggestions\n${(brief.suggestions || []).map((s) => `- ${s}`).join("\n")}\n\n## Détails\n- Temps de traitement IA: ${brief.estimated_hours || 0}h\n- Service: ${serviceType}\n- Date: ${new Date().toLocaleDateString("fr-FR")}\n\n---\nGénéré par BuildAI\nContact: 07 49 94 74 45 | valaire.yann@gmail.com | csala4226@gmail.com`
  );

  const blob = await zip.generateAsync({ type: "blob" });

  // 2. Convert ZIP to base64 (nécessaire pour l'envoyer en pièce jointe)
  onProgress?.("Préparation de l'envoi...");
  const zipBase64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]); // enlève le préfixe data:...;base64,
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  // 3. Envoie le ZIP en pièce jointe directement par email (plus d'upload séparé)
  onProgress?.("Envoi de l'email au client...");
  if (project.client_email) {
    const DELIVER_URL = "https://proxy-gemini-murex.vercel.app/api/deliver";
    const emailBody = `Bonjour,\n\nVotre projet "${brief.title || "Projet"}" a été généré avec succès par notre IA !\n\nFormule: ${brief.pricing_tier || "N/A"}\nPrix: ${brief.estimated_price || 0} €\n\nVous trouverez votre projet en pièce jointe de cet email (fichier ZIP).\n\nDescription du projet:\n${brief.description || ""}\n\nFonctionnalités incluses:\n${(brief.features || []).map((f) => `- ${f}`).join("\n")}\n\nSi vous avez des questions, n'hésitez pas à nous contacter:\n- Téléphone: 07 49 94 74 45\n- Email: valaire.yann@gmail.com ou csala4226@gmail.com\n\nCordialement,\nL'équipe BuildAI`;

    const deliverRes = await fetch(DELIVER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: project.client_email,
        subject: `Votre projet BuildAI est prêt : ${brief.title || "Projet"}`,
        body: emailBody,
        filename: `${safeTitle}.zip`,
        zipBase64: zipBase64,
      }),
    });

    if (!deliverRes.ok) {
      const err = await deliverRes.json().catch(() => ({}));
      throw new Error(err.error || "Échec de l'envoi de l'email");
    }
  }

  onProgress?.("Projet livré !");
  return { delivered: true };
}