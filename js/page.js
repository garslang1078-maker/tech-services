const TYPES = { services: ["Services", "services", "sort_order"], portfolio: ["Case studies", "projects"], insights: ["Insights", "blog_posts"], team: ["Our team", "team_members"], pricing: ["Pricing", "pricing_plans"] };
async function init() {
  const p = new URLSearchParams(location.search), t = TYPES[p.get("t")] ? p.get("t") : "services", [title, table, ord] = TYPES[t], slug = p.get("slug");
  const rows = await pub(table, ord), cats = sb ? (await sb.from("categories").select("id,name")).data || [] : [];
  document.title = title; $("#h").textContent = title;
  const catName = (id) => cats.find((c) => c.id === id)?.name;
  if (rows === null) return ($("#out").innerHTML = empty("This content could not be loaded. Please try again."));
  if (slug) {
    const r = rows.find((x) => x.slug === slug);
    if (!r) return ($("#out").innerHTML = empty("Not found. <a href='index.html'>Go home</a>"));
    document.title = r.title; $("#h").textContent = r.title;
    const gal = t === "portfolio" ? (await sb.from("project_images").select("image_url,alt").eq("project_id", r.id)).data || [] : [];
    const rel = t === "insights" ? rows.filter((x) => x.id !== r.id && x.category_id === r.category_id).slice(0, 3) : [];
    $("#out").innerHTML = `<p><small>${esc([catName(r.category_id), r.author, r.published_at].filter(Boolean).join(", "))}</small></p>${url(r.image_url) ? `<img src="${url(r.image_url)}" alt="">` : ""}<p style="font-size:1.2rem">${esc(r.summary)}</p><div style="white-space:pre-line">${esc(r.body)}</div><p>${esc((r.features || r.technologies || []).join(", "))}</p>${gal.map((g) => `<img src="${url(g.image_url)}" alt="${esc(g.alt)}" loading="lazy">`).join("")}${rel.length ? `<h2>Related articles</h2>${rel.map((x) => `<p><a href="page.html?t=insights&slug=${encodeURIComponent(x.slug)}">${esc(x.title)}</a></p>`).join("")}` : ""}`;
    return;
  }
  const draw = () => {
    const q = $("#q").value.toLowerCase(), c = $("#c").value;
    const list = rows.filter((r) => (!c || r.category_id === c) && `${r.title} ${r.summary}`.toLowerCase().includes(q));
    $("#out").innerHTML = list.length ? `<div class="rows">${list.map((r) => { const link = ["services", "portfolio", "insights"].includes(t) ? `page.html?t=${t}&slug=${encodeURIComponent(r.slug)}` : null; return `<${link ? `a href="${link}"` : "div"}><h3>${esc(r.title)}</h3><div>${url(r.image_url) ? `<img src="${url(r.image_url)}" alt="" loading="lazy" style="max-height:240px">` : ""}<p>${esc(r.price || r.job_role)}</p><p>${esc(r.summary)}</p><p><small>${esc((r.features || []).join(", "))}</small></p></div></${link ? "a" : "div"}>`; }).join("")}</div>` : empty("Nothing has been published here yet.");
  };
  if (t === "insights") { $("#f").hidden = false; $("#c").innerHTML = `<option value="">All categories</option>${cats.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}`; $("#q").oninput = $("#c").onchange = draw; }
  draw();
}
