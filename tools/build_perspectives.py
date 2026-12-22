#!/usr/bin/env python3
"""Build indexable Perspectives pages from owner-edited JSON articles."""
import argparse, datetime, html, json, pathlib, re, urllib.parse

ROOT = pathlib.Path(__file__).resolve().parents[1]
BASE = "https://enzosafadi.com"
LANGS = {"en":"", "fr":"fr/", "ar":"ar/", "es":"es/", "pt-BR":"pt-br/"}
LANG_LABELS = {"en":"English","fr":"Français","ar":"العربية","es":"Español","pt-BR":"Português (Brasil)"}
COPY = {
"en":dict(name="Perspectives",tagline="Engineering, artificial intelligence and the future of business.",intro="Independent writing on the logic behind efficient systems, meaningful technology and business value.",about="About Me",consult="Consulting",assessment="Assessment",portfolio="Portfolio",search="Search articles",all="All topics",ai="AI & Automation",engineering="Industrial Engineering",read="Read article",no="No articles match your search.",back="All perspectives",share="Share on LinkedIn",feedback="Was this article useful?",like="Like",dislike="Dislike",pending="Article reactions will be available soon.",privacy="No name or email is required. A random browser identifier helps limit duplicate votes; Cloudflare verifies requests.",working="Submitting your vote…",saved="Your vote was recorded.",failed="Unable to record your vote. Please try again.",verify="Complete the verification to vote.",unavailable="Shared vote counts are temporarily unavailable.",cta="Put these principles into practice.",ctadesc="Assess your business for free or discuss a focused improvement plan.",free="Assess your business — free",discuss="Discuss your business problem",related="More perspectives",date="December 22, 2026",skip="Skip to content"),
"fr":dict(name="Perspectives",tagline="Ingénierie, intelligence artificielle et avenir des entreprises.",intro="Des réflexions indépendantes sur la logique des systèmes efficaces, la technologie utile et la valeur d’affaires.",about="À propos",consult="Conseil",assessment="Évaluation",portfolio="Portfolio",search="Rechercher des articles",all="Tous les sujets",ai="IA et automatisation",engineering="Génie industriel",read="Lire l’article",no="Aucun article ne correspond à votre recherche.",back="Toutes les perspectives",share="Partager sur LinkedIn",feedback="Cet article vous a-t-il été utile ?",like="J’aime",dislike="Je n’aime pas",pending="Les réactions seront bientôt disponibles.",privacy="Aucun nom ni courriel n’est requis. Un identifiant aléatoire du navigateur limite les votes répétés ; Cloudflare vérifie les demandes.",working="Enregistrement du vote…",saved="Votre vote a été enregistré.",failed="Impossible d’enregistrer le vote. Réessayez.",verify="Terminez la vérification pour voter.",unavailable="Les totaux des votes sont temporairement indisponibles.",cta="Mettez ces principes en pratique.",ctadesc="Évaluez gratuitement votre entreprise ou discutez d’un plan d’amélioration ciblé.",free="Évaluez votre entreprise — gratuit",discuss="Parlons de votre problème d’affaires",related="Autres perspectives",date="22 décembre 2026",skip="Aller au contenu"),
"ar":dict(name="وجهات نظر",tagline="الهندسة والذكاء الاصطناعي ومستقبل الأعمال.",intro="كتابات مستقلة حول منطق الأنظمة الكفؤة والتكنولوجيا ذات الجدوى وقيمة الأعمال.",about="نبذة عني",consult="الاستشارات",assessment="التقييم",portfolio="المشاريع",search="البحث في المقالات",all="جميع المواضيع",ai="الذكاء الاصطناعي والأتمتة",engineering="الهندسة الصناعية",read="اقرأ المقال",no="لا توجد مقالات تطابق بحثك.",back="جميع وجهات النظر",share="مشاركة على LinkedIn",feedback="هل كان هذا المقال مفيداً؟",like="أعجبني",dislike="لم يعجبني",pending="ستتوفر التفاعلات قريباً.",privacy="لا يُطلب اسم أو بريد إلكتروني. يحد معرّف عشوائي للمتصفح من تكرار التصويت، وتتحقق Cloudflare من الطلبات.",working="جارٍ تسجيل التصويت…",saved="تم تسجيل تصويتك.",failed="تعذر تسجيل التصويت. حاول مجدداً.",verify="أكمل التحقق للتصويت.",unavailable="إجمالي التصويت غير متاح مؤقتاً.",cta="طبّق هذه المبادئ عملياً.",ctadesc="قيّم أعمالك مجاناً أو ناقش خطة تحسين مركزة.",free="قيّم أعمالك مجاناً",discuss="ناقش مشكلة أعمالك",related="وجهات نظر أخرى",date="22 ديسمبر 2026",skip="انتقل إلى المحتوى"),
"es":dict(name="Perspectivas",tagline="Ingeniería, inteligencia artificial y el futuro de los negocios.",intro="Reflexiones independientes sobre la lógica de los sistemas eficientes, la tecnología útil y el valor empresarial.",about="Sobre mí",consult="Consultoría",assessment="Evaluación",portfolio="Proyectos",search="Buscar artículos",all="Todos los temas",ai="IA y automatización",engineering="Ingeniería industrial",read="Leer artículo",no="Ningún artículo coincide con su búsqueda.",back="Todas las perspectivas",share="Compartir en LinkedIn",feedback="¿Le resultó útil este artículo?",like="Me gusta",dislike="No me gusta",pending="Las reacciones estarán disponibles próximamente.",privacy="No se requiere nombre ni correo electrónico. Un identificador aleatorio del navegador ayuda a limitar los votos repetidos; Cloudflare verifica las solicitudes.",working="Registrando su voto…",saved="Su voto se ha registrado.",failed="No se pudo registrar el voto. Inténtelo de nuevo.",verify="Complete la verificación para votar.",unavailable="Los totales de votos no están disponibles temporalmente.",cta="Ponga estos principios en práctica.",ctadesc="Evalúe su empresa gratis o analice un plan de mejora específico.",free="Evalúe su empresa — gratis",discuss="Hablemos de su problema empresarial",related="Más perspectivas",date="22 de diciembre de 2026",skip="Ir al contenido"),
"pt-BR":dict(name="Perspectivas",tagline="Engenharia, inteligência artificial e o futuro dos negócios.",intro="Reflexões independentes sobre a lógica de sistemas eficientes, tecnologia útil e valor de negócio.",about="Sobre mim",consult="Consultoria",assessment="Avaliação",portfolio="Projetos",search="Pesquisar artigos",all="Todos os tópicos",ai="IA e automação",engineering="Engenharia industrial",read="Ler artigo",no="Nenhum artigo corresponde à pesquisa.",back="Todas as perspectivas",share="Compartilhar no LinkedIn",feedback="Este artigo foi útil?",like="Gostei",dislike="Não gostei",pending="As reações estarão disponíveis em breve.",privacy="Não é necessário informar nome ou e-mail. Um identificador aleatório do navegador ajuda a limitar votos repetidos; a Cloudflare verifica as solicitações.",working="Registrando seu voto…",saved="Seu voto foi registrado.",failed="Não foi possível registrar o voto. Tente novamente.",verify="Conclua a verificação para votar.",unavailable="Os totais de votos estão temporariamente indisponíveis.",cta="Coloque esses princípios em prática.",ctadesc="Avalie seu negócio gratuitamente ou converse sobre um plano de melhoria direcionado.",free="Avalie seu negócio — grátis",discuss="Vamos discutir seu problema de negócios",related="Mais perspectivas",date="22 de dezembro de 2026",skip="Ir para o conteúdo")}
def e(value): return html.escape(str(value), quote=True)
def path(lang, slug=""):
    return f"/perspectives/{LANGS[lang]}{slug + '/' if slug else ''}"
def url(lang, slug=""): return BASE + path(lang, slug)
def home(lang, fragment): return f"/?lang={urllib.parse.quote(lang)}#{fragment}"
def alternates(slug=""):
    return "\n".join(f'<link rel="alternate" hreflang="{l}" href="{url(l,slug)}">' for l in LANGS) + f'\n<link rel="alternate" hreflang="x-default" href="{url("en",slug)}">'
def head(lang,title,description,slug="",published=None):
    canonical=url(lang,slug); kind="article" if published else "website"
    social=f'<meta property="article:published_time" content="{e(published)}"><meta property="article:author" content="{BASE}/">' if published else ""
    structured=""
    if published:
        schema={"@context":"https://schema.org","@type":"Article","headline":title,"description":description,"datePublished":published,"inLanguage":lang,"author":{"@type":"Person","name":"Hamza Enzo Safadi","url":BASE+"/"},"mainEntityOfPage":canonical,"image":BASE+"/projects-banner.jpg"}
        structured='<script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False).replace("<","\\u003c")+'</script>'
    return f'''<!doctype html>
<html lang="{lang}" dir="{'rtl' if lang=='ar' else 'ltr'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)} | Enzo Safadi</title><meta name="description" content="{e(description)}">
<link rel="canonical" href="{canonical}">{alternates(slug)}
<meta property="og:type" content="{kind}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(description)}"><meta property="og:url" content="{canonical}"><meta property="og:image" content="{BASE}/projects-banner.jpg">{social}
<meta name="twitter:card" content="summary_large_image">{structured}
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-KFC9MPNQ"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());</script>
<link rel="stylesheet" href="/perspectives/perspectives.css?v=20261222">
<script defer src="/perspectives/voting/config.js?v=2"></script><script defer src="/perspectives/perspectives.js?v=20261222"></script>
</head><body>'''
def header(lang,slug=""):
    c=COPY[lang]
    links="".join(f'<a href="{e(home(lang,fragment))}">{e(c[k])}</a>' for k,fragment in [("about","about"),("consult","consulting"),("assessment","assessment")])
    links+=f'<a href="{path(lang)}" aria-current="page">{e(c["name"])}</a><a href="{e(home(lang,"projects"))}">{e(c["portfolio"])}</a>'
    langlinks="".join(f'<a href="{path(l,slug)}" lang="{l}" hreflang="{l}"'+(' aria-current="page"' if lang==l else '')+f'>{e(label)}</a>' for l,label in LANG_LABELS.items())
    return f'<a class="skip" href="#main">{e(c["skip"])}</a><header class="site-header"><a class="brand" href="{e(home(lang,"about"))}">Hamza Enzo Safadi</a><nav>{links}</nav><nav class="languages" aria-label="Language">{langlinks}</nav></header>'
VOTING_PRIVACY_LABEL = {"en":"Voting privacy", "fr":"Confidentialité des votes", "ar":"خصوصية التصويت", "es":"Privacidad de los votos", "pt-BR":"Privacidade dos votos"}
def footer(lang=None):
    privacy = f'<details class="voting-privacy"><summary>{e(VOTING_PRIVACY_LABEL[lang])}</summary><p>{e(COPY[lang]["privacy"])}</p></details>' if lang else ""
    return f'<footer>© 2026 Hamza Enzo Safadi{privacy}</footer></body></html>\n'
def date_label(date,lang):
    # First edition has a localized full date; future dates use an ISO date to avoid incorrect localization.
    return COPY[lang]["date"] if date == "2026-12-22" else date
def article_card(a,lang):
    c=COPY[lang]; t=a["locales"][lang]
    return f'''<article class="article-card" data-category="{a["category"]}" data-search="{e(t["title"]+" "+t["description"]+" "+c[a["category"]])}">
<p class="category">{e(c[a["category"]])}</p><h2><a href="{path(lang,a["slug"])}">{e(t["title"])}</a></h2><p class="article-summary">{e(t["description"])}</p><div class="article-meta"><span>{e(a["author"])}</span><time datetime="{a["published"]}">{e(date_label(a["published"],lang))}</time></div><a class="read-link" href="{path(lang,a["slug"])}">{e(c["read"])} <span aria-hidden="true">{'←' if lang=='ar' else '→'}</span></a></article>'''
def cta(lang):
    c=COPY[lang];return f'''<aside class="cta"><h2>{e(c["cta"])}</h2><p>{e(c["ctadesc"])}</p><div class="actions"><a class="button primary" href="{e(home(lang,"assessment"))}">{e(c["free"])}</a><a href="{e(home(lang,"diagnostic-request"))}">{e(c["discuss"])}</a></div></aside>'''
def index_page(articles,lang):
    c=COPY[lang]; categories=sorted({a["category"] for a in articles})
    options=f'<option value="">{e(c["all"])}</option>'+"".join(f'<option value="{cat}">{e(c[cat])}</option>' for cat in categories)
    cards="\n".join(article_card(a,lang) for a in articles)
    return head(lang,c["name"],c["tagline"])+header(lang)+f'''<main id="main" class="listing"><section class="intro"><h1>{e(c["name"])}</h1><p class="tagline">{e(c["tagline"])}</p><p>{e(c["intro"])}</p></section>
<div class="article-filters"><label for="article-search">{e(c["search"])}</label><div class="filter-row"><input type="search" id="article-search" placeholder="{e(c["search"])}"><select id="article-category" aria-label="{e(c["all"])}">{options}</select></div></div>
<div class="article-grid">{cards}</div><p id="no-articles" role="status" hidden>{e(c["no"])}</p>{cta(lang)}</main>'''+footer()
def article_page(a,articles,lang):
    c=COPY[lang]; t=a["locales"][lang]; slug=a["slug"]; sections=""
    for s in t["sections"]:
        sections+=f'<section><h2>{e(s["heading"])}</h2>'+''.join(f'<p>{e(p)}</p>' for p in s["paragraphs"])
        if s.get("list"): sections+='<ol>'+"".join(f'<li>{e(item)}</li>' for item in s["list"])+'</ol>'
        sections+='</section>'
    share="https://www.linkedin.com/sharing/share-offsite/?url="+urllib.parse.quote(url(lang,slug),safe="")
    feedback_data=e(json.dumps({k:c[k] for k in ("working","saved","failed","verify","unavailable")},ensure_ascii=False))
    other="".join(f'<li><a href="{path(lang,b["slug"])}">{e(b["locales"][lang]["title"])}</a></li>' for b in articles if b["slug"]!=slug)
    return head(lang,t["title"],t["description"],slug,a["published"])+header(lang,slug)+f'''<main id="main" class="reading"><a class="back" href="{path(lang)}">{'→' if lang=='ar' else '←'} {e(c["back"])}</a><article class="essay"><header class="essay-header"><p class="category">{e(c[a["category"]])}</p><h1>{e(t["title"])}</h1><div class="article-meta"><a href="{e(home(lang,"about"))}">{e(a["author"])}</a><time datetime="{a["published"]}">{e(date_label(a["published"],lang))}</time></div><p class="lead">{e(t["lead"])}</p></header><div class="essay-content">{sections}</div></article>
<section class="feedback" data-article="{slug}" data-labels="{feedback_data}"><h2>{e(c["feedback"])}</h2><p class="feedback-pending">{e(c["pending"])}</p><div class="vote-controls" hidden><div class="actions"><button type="button" data-vote="like" aria-pressed="false">{e(c["like"])} <span data-count="like">—</span></button><button type="button" data-vote="dislike" aria-pressed="false">{e(c["dislike"])} <span data-count="dislike">—</span></button></div><div class="turnstile-slot"></div><p class="feedback-status" role="status" aria-live="polite"></p></div><a class="share-link" href="{e(share)}" target="_blank" rel="noopener noreferrer">{e(c["share"])}</a></section>
{cta(lang)}<aside class="related"><h2>{e(c["related"])}</h2><ul>{other}</ul></aside></main>'''+footer(lang)
MIN_ENGLISH_BODY_WORDS = 550
def article_body_words(t):
    body = " ".join([t["lead"]] + [p for section in t["sections"] for p in section["paragraphs"] + section.get("list", [])])
    return len(re.findall(r"\b[\w]+(?:[-’'][\w]+)*\b", body))

def load_articles():
    articles=[json.loads(p.read_text(encoding="utf-8")) for p in sorted((ROOT/"perspectives/content").glob("*.json"))]
    seen=set()
    for a in articles:
        slug=a["slug"]; assert re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*",slug) and slug not in seen;seen.add(slug)
        datetime.date.fromisoformat(a["published"]); assert a["category"] in ("ai","engineering")
        assert set(a["locales"])==set(LANGS)
        if article_body_words(a["locales"]["en"]) < MIN_ENGLISH_BODY_WORDS:
            raise ValueError(f"{slug}: English body must contain at least {MIN_ENGLISH_BODY_WORDS} words (approximately one US Letter page).")
        for t in a["locales"].values():
            assert all(t.get(k) for k in ("title","description","lead","sections"))
            assert all(s["heading"] and s["paragraphs"] for s in t["sections"])
    return sorted(articles,key=lambda a:(a["published"],a["category"]=="ai",a["slug"]),reverse=True)
def sitemap(articles,original):
    start="  <!-- PERSPECTIVES GENERATED START -->"; end="  <!-- PERSPECTIVES GENERATED END -->"
    original=re.sub(re.escape(start)+r".*?"+re.escape(end)+r"\n?","",original,flags=re.S)
    entries=[]
    for a in [None]+articles:
        slug=a["slug"] if a else ""
        for l in LANGS:
            links=''.join(f'\n    <xhtml:link rel="alternate" hreflang="{la}" href="{url(la,slug)}"/>' for la in LANGS)
            last=f'<lastmod>{a["published"]}</lastmod>' if a else ""
            entries.append(f'  <url><loc>{url(l,slug)}</loc>{last}{links}\n    <xhtml:link rel="alternate" hreflang="x-default" href="{url("en",slug)}"/>\n  </url>')
    return original.replace("</urlset>",start+"\n"+"\n".join(entries)+"\n"+end+"\n</urlset>")
def build(check=False):
    articles=load_articles(); output={}
    for l in LANGS:
        output[path(l).strip("/")+"/index.html"]=index_page(articles,l)
        for a in articles: output[path(l,a["slug"]).strip("/")+"/index.html"]=article_page(a,articles,l)
    output["sitemap.xml"]=sitemap(articles,(ROOT/"sitemap.xml").read_text(encoding="utf-8"))
    for name,content in output.items():
        p=ROOT/name
        if check:
            if not p.is_file() or p.read_text(encoding="utf-8")!=content: raise SystemExit(f"Generated output differs: {name}")
        else:
            p.parent.mkdir(parents=True,exist_ok=True);p.write_text(content,encoding="utf-8")
    print(f'{"Checked" if check else "Generated"} {len(output)} files for {len(articles)} articles in {len(LANGS)} languages.')
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--check",action="store_true");build(p.parse_args().check)
