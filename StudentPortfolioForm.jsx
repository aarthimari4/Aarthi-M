import { useState } from "react";

const INITIAL_PROJECT = { title: "", techStack: "", link: "", description: "" };
const INITIAL_ACHIEVEMENT = { title: "", details: "" };

const THEMES = [
  { id: "clean", label: "Clean Minimal", description: "Bright, spacious, and simple" },
  { id: "dark", label: "Dark Developer", description: "A dark theme with a technical feel" },
  { id: "editorial", label: "Classic Editorial", description: "Warm tones and a traditional layout" },
];

const PORTFOLIO_CSS = `
  * { box-sizing: border-box; }
  .portfolio-shell {
    --bg: #fff;
    --surface: #f5f7fa;
    --text: #172033;
    --muted: #647084;
    --accent: #3159cc;
    --border: #e2e7ef;
    max-width: 960px;
    margin: 0 auto;
    padding: 48px 24px;
    background: var(--bg);
    color: var(--text);
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    line-height: 1.65;
  }
  .portfolio-shell.theme-dark {
    --bg: #10141c;
    --surface: #191f2a;
    --text: #edf2fb;
    --muted: #a4afc1;
    --accent: #80a8ff;
    --border: #303949;
  }
  .portfolio-shell.theme-editorial {
    --bg: #faf6ed;
    --surface: #f1eadd;
    --text: #30291f;
    --muted: #766b5d;
    --accent: #8a4c30;
    --border: #dfd3c1;
    font-family: Georgia, "Times New Roman", serif;
  }
  .portfolio-shell h1, .portfolio-shell h2, .portfolio-shell h3, .portfolio-shell p {
    margin-top: 0;
  }
  .portfolio-shell a { color: var(--accent); overflow-wrap: anywhere; }
  .portfolio-hero {
    display: flex;
    align-items: center;
    gap: 24px;
    padding-bottom: 30px;
    border-bottom: 1px solid var(--border);
  }
  .portfolio-photo {
    width: 112px;
    height: 112px;
    object-fit: cover;
    border-radius: 50%;
    border: 3px solid var(--border);
  }
  .portfolio-hero h1 { margin-bottom: 4px; font-size: clamp(2rem, 5vw, 3.2rem); line-height: 1.1; }
  .portfolio-degree, .portfolio-muted { color: var(--muted); }
  .portfolio-degree { margin-bottom: 10px; }
  .portfolio-links { display: flex; flex-wrap: wrap; gap: 8px 18px; margin-top: 16px; }
  .portfolio-section { margin-top: 32px; }
  .portfolio-section h2 { font-size: 1.35rem; padding-bottom: 8px; border-bottom: 1px solid var(--border); }
  .portfolio-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 16px; }
  .portfolio-card {
    padding: 18px;
    border: 1px solid var(--border);
    border-radius: 12px;
    background: var(--surface);
    break-inside: avoid;
  }
  .portfolio-card h3 { margin-bottom: 6px; font-size: 1.08rem; }
  .portfolio-card p:last-child { margin-bottom: 0; }
  .portfolio-tags { display: flex; flex-wrap: wrap; gap: 8px; padding: 0; list-style: none; }
  .portfolio-tags li {
    padding: 4px 10px;
    border: 1px solid var(--border);
    border-radius: 999px;
    color: var(--muted);
    font-size: .9rem;
  }
  .portfolio-contact { margin-top: 36px; padding-top: 20px; border-top: 1px solid var(--border); }
  @media (max-width: 560px) {
    .portfolio-shell { padding: 28px 16px; }
    .portfolio-hero { align-items: flex-start; flex-direction: column; }
  }
  @media print {
    .portfolio-shell { max-width: none; padding: 0; }
    a { color: inherit; }
  }
`;

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function safeUrl(value = "") {
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function PortfolioContent({ data }) {
  const skills = data.skills.split(",").map((skill) => skill.trim()).filter(Boolean);
  const links = [
    data.email && {
      label: data.email,
      href: `mailto:${data.email.trim()}`,
    },
    data.github && { label: "GitHub", href: safeUrl(data.github) },
    data.linkedin && { label: "LinkedIn", href: safeUrl(data.linkedin) },
    data.website && { label: "Portfolio / Website", href: safeUrl(data.website) },
  ].filter((link) => link && link.href);

  return (
    <div className={`portfolio-shell theme-${data.theme}`}>
      <header className="portfolio-hero">
        {data.photo && (
          <img className="portfolio-photo" src={data.photo} alt={`${data.fullName || "Student"} profile`} />
        )}
        <div>
          <h1>{data.fullName || "Your Name"}</h1>
          <p className="portfolio-degree">
            {data.degree || "Bachelor's Degree & Field of Study"}
            {data.university ? ` · ${data.university}` : ""}
            {data.graduationYear ? ` · Class of ${data.graduationYear}` : ""}
          </p>
          <div className="portfolio-links">
            {links.map((link) => (
              <a key={link.href} href={link.href} target={link.href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer">
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </header>

      {data.bio.trim() && (
        <section className="portfolio-section">
          <h2>About Me</h2>
          <p>{data.bio}</p>
        </section>
      )}

      {skills.length > 0 && (
        <section className="portfolio-section">
          <h2>Technical Skills</h2>
          <ul className="portfolio-tags">
            {skills.map((skill, index) => <li key={`${skill}-${index}`}>{skill}</li>)}
          </ul>
        </section>
      )}

      {data.projects.some((project) => project.title || project.description) && (
        <section className="portfolio-section">
          <h2>Projects</h2>
          <div className="portfolio-grid">
            {data.projects.filter((project) => project.title || project.description).map((project, index) => (
              <article className="portfolio-card" key={index}>
                <h3>{project.title || "Project"}</h3>
                {project.techStack && <p className="portfolio-muted">{project.techStack}</p>}
                {project.description && <p>{project.description}</p>}
                {safeUrl(project.link) && (
                  <a href={safeUrl(project.link)} target="_blank" rel="noreferrer">View project</a>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {data.achievements.some((item) => item.title || item.details) && (
        <section className="portfolio-section">
          <h2>Achievements & Certifications</h2>
          <div className="portfolio-grid">
            {data.achievements.filter((item) => item.title || item.details).map((item, index) => (
              <article className="portfolio-card" key={index}>
                <h3>{item.title || "Achievement"}</h3>
                {item.details && <p>{item.details}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      {links.length > 0 && (
        <footer className="portfolio-contact">
          <span className="portfolio-muted">Get in touch</span>
          <div className="portfolio-links">
            {links.map((link) => (
              <a key={`footer-${link.href}`} href={link.href} target={link.href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer">
                {link.label}
              </a>
            ))}
          </div>
        </footer>
      )}
    </div>
  );
}

function createStandaloneHtml(data) {
  const esc = escapeHtml;
  const themeClass = `theme-${data.theme}`;
  const skills = data.skills.split(",").map((skill) => skill.trim()).filter(Boolean);

  const links = [
    data.email?.trim() && { label: data.email.trim(), href: `mailto:${data.email.trim()}` },
    data.github?.trim() && { label: "GitHub", href: safeUrl(data.github) },
    data.linkedin?.trim() && { label: "LinkedIn", href: safeUrl(data.linkedin) },
    data.website?.trim() && { label: "Portfolio / Website", href: safeUrl(data.website) },
  ].filter((link) => link && link.href);

  const linkMarkup = links.map((link) =>
    `<a href="${esc(link.href)}"${link.href.startsWith("mailto:") ? "" : ' target="_blank" rel="noreferrer"'}>${esc(link.label)}</a>`
  ).join("");

  const projectMarkup = data.projects
    .filter((project) => project.title || project.description)
    .map((project) => `<article class="portfolio-card">
      <h3>${esc(project.title || "Project")}</h3>
      ${project.techStack ? `<p class="portfolio-muted">${esc(project.techStack)}</p>` : ""}
      ${project.description ? `<p>${esc(project.description)}</p>` : ""}
      ${safeUrl(project.link) ? `<a href="${esc(safeUrl(project.link))}" target="_blank" rel="noreferrer">View project</a>` : ""}
    </article>`)
    .join("");

  const achievementMarkup = data.achievements
    .filter((item) => item.title || item.details)
    .map((item) => `<article class="portfolio-card">
      <h3>${esc(item.title || "Achievement")}</h3>
      ${item.details ? `<p>${esc(item.details)}</p>` : ""}
    </article>`)
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${esc((data.bio || `${data.fullName} — student portfolio`).slice(0, 155))}">
  <title>${esc(data.fullName || "Student Portfolio")}</title>
  <style>${PORTFOLIO_CSS}</style>
</head>
<body>
  <main class="portfolio-shell ${themeClass}">
    <header class="portfolio-hero">
      ${data.photo ? `<img class="portfolio-photo" src="${esc(data.photo)}" alt="${esc(data.fullName || "Student")} profile">` : ""}
      <div>
        <h1>${esc(data.fullName || "Your Name")}</h1>
        <p class="portfolio-degree">${esc(data.degree || "Bachelor's Degree & Field of Study")}${data.university ? ` · ${esc(data.university)}` : ""}${data.graduationYear ? ` · Class of ${esc(data.graduationYear)}` : ""}</p>
        ${linkMarkup ? `<div class="portfolio-links">${linkMarkup}</div>` : ""}
      </div>
    </header>
    ${data.bio.trim() ? `<section class="portfolio-section"><h2>About Me</h2><p>${esc(data.bio)}</p></section>` : ""}
    ${skills.length ? `<section class="portfolio-section"><h2>Technical Skills</h2><ul class="portfolio-tags">${skills.map((skill) => `<li>${esc(skill)}</li>`).join("")}</ul></section>` : ""}
    ${projectMarkup ? `<section class="portfolio-section"><h2>Projects</h2><div class="portfolio-grid">${projectMarkup}</div></section>` : ""}
    ${achievementMarkup ? `<section class="portfolio-section"><h2>Achievements &amp; Certifications</h2><div class="portfolio-grid">${achievementMarkup}</div></section>` : ""}
    ${links.length ? `<footer class="portfolio-contact"><span class="portfolio-muted">Get in touch</span><div class="portfolio-links">${linkMarkup}</div></footer>` : ""}
  </main>
</body>
</html>`;
}

export default function StudentPortfolioForm() {
  const [data, setData] = useState({
    photo: "",
    fullName: "",
    degree: "",
    university: "",
    graduationYear: "",
    email: "",
    github: "",
    linkedin: "",
    website: "",
    bio: "",
    skills: "",
    projects: [{ ...INITIAL_PROJECT }],
    achievements: [{ ...INITIAL_ACHIEVEMENT }],
    theme: "clean",
  });
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");

  const update = (field, value) => setData((current) => ({ ...current, [field]: value }));

  const updateRow = (field, index, key, value) => {
    setData((current) => ({
      ...current,
      [field]: current[field].map((row, rowIndex) =>
        rowIndex === index ? { ...row, [key]: value } : row
      ),
    }));
  };

  const addRow = (field, initialValue) => {
    setData((current) => ({ ...current, [field]: [...current[field], { ...initialValue }] }));
  };

  const removeRow = (field, index) => {
    setData((current) => ({
      ...current,
      [field]: current[field].filter((_, rowIndex) => rowIndex !== index),
    }));
  };

  const handlePhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage("Please select an image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      update("photo", typeof reader.result === "string" ? reader.result : "");
      setMessage("");
    };
    reader.onerror = () => setMessage("The selected image could not be read.");
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    setMessage("");
    window.scrollTo?.({ top: 0, behavior: "smooth" });
  };

  const downloadHtml = () => {
    const blob = new Blob([createStandaloneHtml(data)], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${(data.fullName || "student-portfolio").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}.html`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setMessage("Standalone HTML downloaded.");
  };

  const copyHtml = async () => {
    const html = createStandaloneHtml(data);
    try {
      await navigator.clipboard.writeText(html);
      setMessage("HTML code copied to clipboard.");
    } catch {
      setMessage("Could not access the clipboard. Try downloading the HTML instead.");
    }
  };

  if (submitted) {
    return (
      <div className="spf-app">
        <style>{`
          .spf-app { color: #172033; font-family: system-ui, sans-serif; }
          .spf-output-actions { max-width: 960px; margin: 24px auto 0; padding: 0 24px; display: flex; flex-wrap: wrap; gap: 10px; }
          .spf-button { border: 0; border-radius: 8px; padding: 11px 16px; font: inherit; font-weight: 650; cursor: pointer; background: #3159cc; color: white; }
          .spf-button.secondary { background: #e9edf5; color: #172033; }
          .spf-message { max-width: 960px; margin: 12px auto; padding: 0 24px; color: #3159cc; }
          ${PORTFOLIO_CSS}
        `}</style>
        <PortfolioContent data={data} />
        <div className="spf-output-actions">
          <button className="spf-button secondary" type="button" onClick={() => { setSubmitted(false); setMessage(""); }}>
            Edit Form
          </button>
          <button className="spf-button" type="button" onClick={downloadHtml}>Download Standalone HTML</button>
          <button className="spf-button secondary" type="button" onClick={copyHtml}>Copy HTML Code</button>
        </div>
        {message && <p className="spf-message" role="status">{message}</p>}
      </div>
    );
  }

  return (
    <div className="spf-app">
      <style>{`
        .spf-app { max-width: 900px; margin: 0 auto; padding: 32px 20px 56px; color: #172033; font: 16px/1.5 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
        .spf-app * { box-sizing: border-box; }
        .spf-header { margin-bottom: 28px; }
        .spf-header h1 { margin: 0 0 8px; font-size: clamp(1.8rem, 4vw, 2.5rem); }
        .spf-header p { color: #647084; margin: 0; }
        .spf-section { margin: 22px 0; padding: 24px; border: 1px solid #e0e5ed; border-radius: 14px; background: #fff; }
        .spf-section h2 { margin: 0 0 18px; font-size: 1.25rem; }
        .spf-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
        .spf-field { display: flex; flex-direction: column; gap: 6px; }
        .spf-field.full { grid-column: 1 / -1; }
        .spf-field label, .spf-label { font-weight: 650; font-size: .94rem; }
        .spf-field input, .spf-field textarea { width: 100%; padding: 10px 12px; border: 1px solid #cbd3df; border-radius: 8px; font: inherit; background: #fff; color: #172033; }
        .spf-field textarea { min-height: 100px; resize: vertical; }
        .spf-hint { color: #647084; font-size: .85rem; }
        .spf-row { position: relative; margin: 14px 0; padding: 16px; border: 1px solid #e0e5ed; border-radius: 10px; }
        .spf-row .spf-grid { padding-right: 72px; }
        .spf-remove { position: absolute; top: 12px; right: 12px; border: 0; background: #fff0f0; color: #a22626; border-radius: 7px; padding: 7px 9px; cursor: pointer; font: inherit; }
        .spf-button { border: 0; border-radius: 8px; padding: 11px 16px; font: inherit; font-weight: 650; cursor: pointer; background: #3159cc; color: white; }
        .spf-button.secondary { background: #e9edf5; color: #172033; }
        .spf-add { margin-top: 4px; }
        .spf-themes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
        .spf-theme-card { display: block; border: 1px solid #cbd3df; border-radius: 10px; padding: 14px; cursor: pointer; }
        .spf-theme-card:has(input:checked) { border-color: #3159cc; box-shadow: 0 0 0 2px #3159cc22; }
        .spf-theme-card input { margin-right: 6px; }
        .spf-theme-card span { display: block; margin: 6px 0 0 22px; color: #647084; font-size: .86rem; }
        .spf-error { color: #a22626; font-size: .9rem; }
        .spf-message { color: #3159cc; }
        @media (max-width: 650px) {
          .spf-grid, .spf-themes { grid-template-columns: 1fr; }
          .spf-row .spf-grid { padding-right: 0; padding-top: 34px; }
          .spf-section { padding: 18px; }
        }
      `}</style>

      <header className="spf-header">
        <h1>Student Portfolio Builder</h1>
        <p>Share your education, skills, projects, and achievements in a portfolio you can publish anywhere.</p>
      </header>

      <form onSubmit={handleSubmit}>
        <section className="spf-section">
          <h2>Input Context</h2>
          <div className="spf-grid">
            <div className="spf-field full">
              <label htmlFor="spf-photo">Profile Photo</label>
              <input id="spf-photo" type="file" accept="image/*" onChange={handlePhoto} />
              <span className="spf-hint">The selected image is embedded in the exported HTML as base64.</span>
              {data.photo && <img src={data.photo} alt="Profile preview" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: "50%" }} />}
            </div>
            <div className="spf-field">
              <label htmlFor="spf-name">Full Name *</label>
              <input id="spf-name" required value={data.fullName} onChange={(event) => update("fullName", event.target.value)} />
            </div>
            <div className="spf-field">
              <label htmlFor="spf-degree">Bachelor's Degree &amp; Field of Study *</label>
              <input id="spf-degree" required placeholder="e.g., Bachelor of Science in Computer Science" value={data.degree} onChange={(event) => update("degree", event.target.value)} />
            </div>
            <div className="spf-field">
              <label htmlFor="spf-university">University / College Name</label>
              <input id="spf-university" value={data.university} onChange={(event) => update("university", event.target.value)} />
            </div>
            <div className="spf-field">
              <label htmlFor="spf-year">Graduation Year</label>
              <input id="spf-year" type="text" inputMode="numeric" placeholder="e.g., 2026" value={data.graduationYear} onChange={(event) => update("graduationYear", event.target.value)} />
            </div>
            <div className="spf-field">
              <label htmlFor="spf-email">Email</label>
              <input id="spf-email" type="email" value={data.email} onChange={(event) => update("email", event.target.value)} />
            </div>
            <div className="spf-field">
              <label htmlFor="spf-github">GitHub URL</label>
              <input id="spf-github" type="url" placeholder="https://github.com/username" value={data.github} onChange={(event) => update("github", event.target.value)} />
            </div>
            <div className="spf-field">
              <label htmlFor="spf-linkedin">LinkedIn URL</label>
              <input id="spf-linkedin" type="url" placeholder="https://linkedin.com/in/username" value={data.linkedin} onChange={(event) => update("linkedin", event.target.value)} />
            </div>
            <div className="spf-field">
              <label htmlFor="spf-website">Portfolio / Website URL</label>
              <input id="spf-website" type="url" placeholder="https://example.com" value={data.website} onChange={(event) => update("website", event.target.value)} />
            </div>
            <div className="spf-field full">
              <label htmlFor="spf-bio">Short Bio / About Me</label>
              <textarea id="spf-bio" value={data.bio} onChange={(event) => update("bio", event.target.value)} placeholder="Introduce yourself, your interests, and what you hope to build." />
            </div>
          </div>
        </section>

        <section className="spf-section">
          <h2>Body Context</h2>
          <div className="spf-field">
            <label htmlFor="spf-skills">Technical Skills</label>
            <input id="spf-skills" placeholder="JavaScript, React, Python, SQL" value={data.skills} onChange={(event) => update("skills", event.target.value)} />
            <span className="spf-hint">Separate skills with commas.</span>
          </div>

          <h3>Projects</h3>
          {data.projects.map((project, index) => (
            <div className="spf-row" key={`project-${index}`}>
              <div className="spf-grid">
                <div className="spf-field">
                  <label htmlFor={`spf-project-title-${index}`}>Project Title</label>
                  <input id={`spf-project-title-${index}`} value={project.title} onChange={(event) => updateRow("projects", index, "title", event.target.value)} />
                </div>
                <div className="spf-field">
                  <label htmlFor={`spf-project-stack-${index}`}>Tech Stack</label>
                  <input id={`spf-project-stack-${index}`} value={project.techStack} onChange={(event) => updateRow("projects", index, "techStack", event.target.value)} />
                </div>
                <div className="spf-field full">
                  <label htmlFor={`spf-project-link-${index}`}>Live / GitHub Link</label>
                  <input id={`spf-project-link-${index}`} type="url" placeholder="https://..." value={project.link} onChange={(event) => updateRow("projects", index, "link", event.target.value)} />
                </div>
                <div className="spf-field full">
                  <label htmlFor={`spf-project-description-${index}`}>Description</label>
                  <textarea id={`spf-project-description-${index}`} value={project.description} onChange={(event) => updateRow("projects", index, "description", event.target.value)} />
                </div>
              </div>
              {data.projects.length > 1 && <button className="spf-remove" type="button" onClick={() => removeRow("projects", index)}>Remove</button>}
            </div>
          ))}
          <button className="spf-button secondary spf-add" type="button" onClick={() => addRow("projects", INITIAL_PROJECT)}>+ Add Project</button>

          <h3 style={{ marginTop: 28 }}>Achievements &amp; Certifications</h3>
          {data.achievements.map((item, index) => (
            <div className="spf-row" key={`achievement-${index}`}>
              <div className="spf-grid">
                <div className="spf-field full">
                  <label htmlFor={`spf-achievement-title-${index}`}>Achievement / Certification</label>
                  <input id={`spf-achievement-title-${index}`} value={item.title} onChange={(event) => updateRow("achievements", index, "title", event.target.value)} />
                </div>
                <div className="spf-field full">
                  <label htmlFor={`spf-achievement-details-${index}`}>Issuer, Year, or Details</label>
                  <input id={`spf-achievement-details-${index}`} value={item.details} onChange={(event) => updateRow("achievements", index, "details", event.target.value)} />
                </div>
              </div>
              {data.achievements.length > 1 && <button className="spf-remove" type="button" onClick={() => removeRow("achievements", index)}>Remove</button>}
            </div>
          ))}
          <button className="spf-button secondary spf-add" type="button" onClick={() => addRow("achievements", INITIAL_ACHIEVEMENT)}>+ Add Achievement</button>

          <h3 style={{ marginTop: 28 }}>Choose a Theme</h3>
          <div className="spf-themes">
            {THEMES.map((theme) => (
              <label className="spf-theme-card" key={theme.id}>
                <input type="radio" name="spf-theme" value={theme.id} checked={data.theme === theme.id} onChange={() => update("theme", theme.id)} />
                <strong>{theme.label}</strong>
                <span>{theme.description}</span>
              </label>
            ))}
          </div>
        </section>

        {message && <p className="spf-error" role="status">{message}</p>}
        <button className="spf-button" type="submit">Build My Portfolio</button>
      </form>
    </div>
  );
}