"""Build the static customer pages in public/customers-site from pages.py.

Run from the repository root:  python3 scripts/customer-pages/build.py
Each page is written to public/customers-site/<slug>.html and served by the
rewrites in next.config.ts (/customers and /customers/<slug>).
"""
import json
import pathlib
import sys
from html import escape

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from pages import PAGES  # noqa: E402
from guides import GUIDES  # noqa: E402
import re  # noqa: E402

OUT = HERE.parent.parent / "public" / "customers-site"
HEADER = (HERE / "_header.html").read_text()
FOOTER = (HERE / "_footer.html").read_text()
BASE = "/customers-site"


def src(name):
    """An asset name like "nico" or an absolute path."""
    return name if name.startswith("/") else f"{BASE}/assets/{name}.webp"


def cloud(word):
    return f'<span class="cloud-word" data-word="{word}">{word}<canvas aria-hidden="true"></canvas></span>'


def card(c, chosen=False):
    rows = []
    for r in c["rows"]:
        icon, label = r["icon"], r["label"]
        tail = f'<span>{r["info"]}</span>' if r.get("info") else ""
        if "href" in r:
            rows.append(f'<a href="{r["href"]}"><i data-i="{icon}"></i>{label}{tail}</a>')
        else:
            rows.append(f'<button data-demo="{r["demo"]}"><i data-i="{icon}"></i>{label}{tail}</button>')
    return f'''          <article class="profile {c["style"]}{" chosen" if chosen else ""}" id="{c["id"]}" aria-label="{escape(c["aria"])}">
            <div class="cover"><img src="{src(c["cover"])}" alt="{escape(c["alt"])}"{f' style="object-position:{c["pos"]}"' if c.get("pos") else ""}></div>
            <img class="sticker" src="{src(c["sticker"])}" data-loop="{c["sticker"]}" alt="">
            <div class="info"><h3>{c["name"]}</h3><span>{c["role"]}</span></div>
            <div class="rows">
              {chr(10).join("              " + r if i else r for i, r in enumerate(rows))}
            </div>
          </article>'''


def plain(text):
    return re.sub(r"<[^>]+>", "", text)


def guide_html(g):
    body = "".join(f"<p>{x}</p>" for x in g["body"])
    ticks = "".join(f'<li><i data-i="check"></i><span>{b}</span></li>' for b in g["bullets"])
    aside = "".join(f"<li>{b}</li>" for b in g["aside"])
    return f'''  <section id="guide" class="guide" aria-labelledby="guide-title">
    <div class="questions shell">
      <div><p class="kicker">{g["kicker"]}</p><h2 id="guide-title">{g["heading"]}</h2></div>
      <div class="guide-copy">{body}<ul class="ticks">{ticks}</ul><aside class="tips"><h3>Quick checklist</h3><ul>{aside}</ul></aside></div>
    </div>
  </section>'''


def page(p):
    slug = p["slug"]
    g = GUIDES[slug]
    p = {**p, "report": g["report"], "faq": list(p["faq"])[:-1] + list(g["faq"]) + [p["faq"][-1]]}
    url = "https://kompi.app/customers" + ("" if slug == "customers" else "/" + slug)
    film = p.get("film", f"{BASE}/film/{slug}")
    cards = p["cards"]
    middle = cards[1]["id"]
    v = p["visual"]
    poster, story, promo = v["poster"], v["story"], v["promo"]
    first = p["sources"][p["channels"][0][0]]
    faq = "\n".join(
        f'        <details><summary>{q}<i data-i="plus"></i></summary><p>{a}</p></details>' for q, a in p["faq"]
    )
    choose = "".join(
        f'<button data-person="{c["id"]}" aria-pressed="{"true" if c["id"] == middle else "false"}">{c["short"]}</button>'
        for c in cards
    )
    channels = "".join(
        f'<button data-channel="{k}" aria-pressed="{"true" if i == 0 else "false"}"><i data-i="{icon}"></i>{label}</button>'
        for i, (k, label, icon) in enumerate(p["channels"])
    )
    data = {
        "middle": middle,
        "demos": p["demos"],
        "sources": p["sources"],
        "report": p["report"],
        "clicks": p["clicks"],
        "qr": url,
    }
    crumbs = [("Kompi", "https://kompi.app/"), ("Use cases", "https://kompi.app/customers")] + ([] if slug == "customers" else [(p["byline"].replace("Kompi for ", "").capitalize(), url)])
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": url, "url": url, "name": p["page_title"], "description": p["description"], "dateModified": "2026-12-20"},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(crumbs)]},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": plain(a)}} for q, a in p["faq"]]},
    ]}
    t1, t2, word = p["title"]
    f1, f2, fword = p["finale"]
    avatars = "".join(f'<img src="{src(a)}" alt="">' for a in p["avatars"])
    og = f"https://kompi.app{film}/wide.webp" if film.startswith("/") else film + "/wide.webp"
    html = f'''<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#10110f">
  <title>{p["page_title"]}</title>
  <meta name="description" content="{escape(p["description"])}">
  <link rel="canonical" href="{url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Kompi">
  <meta property="og:url" content="{url}">
  <meta property="og:title" content="{escape(p["page_title"])}">
  <meta property="og:description" content="{escape(p["description"])}">
  <meta property="og:image" content="{og}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/svg+xml" href="{BASE}/assets/mark.svg">
  <link rel="preload" href="{BASE}/assets/inter.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="{BASE}/assets/figtree.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="{film}/tall.webp" as="image" media="(max-aspect-ratio:4/5)">
  <link rel="preload" href="{film}/wide.webp" as="image" media="(aspect-ratio > 4/5)">
  <link rel="stylesheet" href="{BASE}/kompi.css">
  <link rel="stylesheet" href="{BASE}/customers.css">
  <script>window.PAGE={json.dumps(data, ensure_ascii=False)};</script>
  <script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
  <script src="{BASE}/assets/lenis.min.js" defer></script>
  <script src="{BASE}/assets/qr.js" defer></script>
  <script src="{BASE}/navigation.js" defer></script>
  <script src="{BASE}/customers.js" defer></script>
  <script src="{BASE}/lettering.js" defer></script>
  <script src="{BASE}/film.js" defer></script>
</head>
<body data-film="{film}" data-webm="{"1" if p.get("webm") else "0"}">
<a class="skip" href="#examples">{p["skip"]}</a>
{HEADER}
<main id="top">
  <section class="opening" aria-label="{escape(p["byline"])}">
    <div class="pinned">
      <div class="film-frame">
        <div class="screen" aria-hidden="true">
          <picture><source media="(max-aspect-ratio:4/5)" srcset="{film}/tall.webp"><img src="{film}/wide.webp" alt="" fetchpriority="high"></picture>
          <video class="movie" id="reel" playsinline muted loop disablepictureinpicture preload="none"></video>
        </div>
        <div class="veil"></div>
        <div class="headline">
          <div class="byline"><div aria-hidden="true">{avatars}</div>{p["byline"]}</div>
          <h1 class="title">{t1}<br><span class="cloud-line">{t2} {cloud(word)}</span></h1>
        </div>
        <div class="hero-base">
          <div>
            <p>{p["hero"]}</p>
            <div class="hero-actions"><a href="#examples">{p["see"]}</a><a class="start" href="https://app.kompi.app/signup">Create your Card</a></div>
          </div>
        </div>
        <button type="button" class="pause" aria-label="Pause motion" title="Pause motion"><i data-i="pause"></i></button>
      </div>
    </div>
    <section id="examples" aria-labelledby="sample-title">
      <div class="deck">
        <h2 id="sample-title">{p["deck"][0]}</h2>
        <p>{p["deck"][1]}</p>
        <div class="choose" role="group" aria-label="Choose a sample Card">{choose}</div>
        <div class="cases{" six" if len(cards) > 3 else ""}">
{chr(10).join(card(c, c["id"] == middle) for c in cards)}
        </div>
        <a href="https://app.kompi.app/signup" class="btn">Make your Card for free</a>
      </div>
    </section>
  </section>
  <section id="campaign" aria-labelledby="campaign-heading">
    <div class="feature shell">
      <div class="visual" data-channel="{p["channels"][0][0]}">
        <div class="billboard" data-art="poster">
          <div class="poster{" light" if poster.get("light") else ""}" style="--poster-img:url({src(poster["img"])})">
            <div class="topprint">{poster["top"]} <span>{poster["tag"]}</span></div>
            <div class="record-title{" long" if poster.get("long") else ""}">{poster["title"]}</div>
            <div class="print-bottom"><span>{poster["bottom"]}</span><div id="code" role="img" aria-label="Example QR code linking to this page"></div></div>
          </div>
        </div>
        <div class="story" data-art="story" style="--story-img:url({src(story["img"])})" hidden>
          <div class="storyline"></div><div class="handle"><img src="{src(story["avatar"])}" alt="">{story["name"]}</div>
          <span>{story["text"]}</span><b><i data-i="link"></i> {story["button"]}</b>
        </div>
        <div class="promo" data-art="partner" hidden>
          <div class="promolead">{promo["lead"]} <span>{promo["tag"]}</span></div>
          <img src="{src(promo["img"])}" alt="{escape(promo["alt"])}">
          <span>{promo["caption"]}</span><h3>{promo["name"]}</h3>
          <div class="fakelink"><i data-i="{promo.get("icon", "link")}"></i>{promo["link"]}</div>
        </div>
      </div>
      <div class="featurecopy">
        <h2 id="campaign-heading">{p["campaign"][0]}</h2>
        <p>{p["campaign"][1]}</p>
        <div class="choices" role="group" aria-label="Example promotion">{channels}</div>
        <div class="usecase" aria-live="polite">
          <h3 id="use-title">{first[0]}</h3>
          <p id="use-copy">{first[1]}</p>
          <a id="use-link" href="{first[3]}">{first[2]}</a>
        </div>
      </div>
    </div>
  </section>
  <section id="analytics" aria-labelledby="analytics-heading">
    <div class="report shell">
      <div>
        <h2 id="analytics-heading">{p["report_title"]}</h2>
        <p id="insight">{p["report"]["week"]["insight"]}</p>
        <a href="https://app.kompi.app/signup?callbackUrl=%2Fanalytics" class="btn">Explore analytics</a>
      </div>
      <div class="chart">
        <div class="charthead"><strong>{p["chart"]}</strong><span>Example data</span></div>
        <div class="switches" role="group" aria-label="Choose a reporting period"><button data-period="week" aria-pressed="true">7 days</button><button data-period="month" aria-pressed="false">30 days</button></div>
        <div id="numbers" aria-live="polite"></div>
        <div class="chartnote">Visits through each channel’s link</div>
      </div>
    </div>
  </section>
{guide_html(g["guide"])}
  <section id="faq" aria-labelledby="faq-title">
    <div class="questions shell">
      <div><h2 id="faq-title">{p["faq_title"]}</h2><a href="https://kompi.app/support">Get support</a></div>
      <div class="answers">
{faq}
      </div>
    </div>
  </section>
  <section class="finale">
    <h2>{f1}<br><span class="cloud-line">{f2} {cloud(fword)}</span></h2>
    <a class="btn" href="https://app.kompi.app/signup">Create your free Card</a>
  </section>
</main>
{FOOTER}  </body>
</html>
'''
    (OUT / f"{slug}.html").write_text(html)
    print("built", slug)


for p in PAGES:
    page(p)
