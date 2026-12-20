"""Publish only navigation derived from the authenticated public catalogue.

The catalogue is a routing inventory, never an authorization or an SLO map.
Each added destination must already be present in the exact protected candidate.
"""
import html
import json
import posixpath
import re
from urllib.parse import urlsplit

CATALOGUE = "portal/learning-catalog.json"
DASHBOARD = "portal/index.html"
EXAM = "portal/exam-quick-access.html"
GUIDE = "student-guide.html"
SIMULATION = "portal/simulations.html"
FINDERS = ("portal/textbook-resource-finder.html", "portal/slo-study-finder.html",
           "portal/descriptive-answer-finder.html")
UNIT7_HUB = "portal/unit-07-numerical-laboratory.html"
UNIT8_HUB = "portal/unit-08-numerical-laboratory.html"
INPUT_PATHS = {CATALOGUE, DASHBOARD, EXAM, GUIDE, SIMULATION, UNIT7_HUB, UNIT8_HUB, *FINDERS}
IDENTITY = re.compile(r"numerical-lab-unit([1-9][0-9]?)\Z")

def once(text, old, new):
    if text.count(old) != 1:
        raise ValueError("Discoverability anchor absent or duplicated: " + old[:110])
    return text.replace(old, new, 1)

def replace_match(text, pattern, replacement, n):
    actual = list(re.finditer(pattern, text, flags=re.S))
    if len(actual) != n:
        raise ValueError("Unexpected retained discoverability markup: " + pattern[:100])
    return re.sub(pattern, lambda m: replacement(m) if callable(replacement) else replacement, text, flags=re.S)

def resolve_public(relative, from_path, public_paths):
    if not isinstance(relative, str) or not re.fullmatch(r"[./?=#\w-]+", relative, re.ASCII):
        raise ValueError("Malformed catalogue discovery href")
    u=urlsplit(relative)
    if u.scheme or u.netloc or u.fragment or u.path.startswith("/"):
        raise ValueError("Catalogue discovery path must be a local public unit entry")
    file=posixpath.normpath(posixpath.join(posixpath.dirname(from_path),u.path))
    if u.path.endswith("/"):
        file=posixpath.join(file,"index.html")
    if file not in public_paths:
        raise ValueError("Catalogue advertises a non-public file: "+file)
    if u.query and (file!="numerical-laboratory/interface/index.html" or not re.fullmatch(r"unit=[1-9][0-9]?",u.query)):
        raise ValueError("Unexpected catalogue discovery query")
    return file,u.query

def build_catalogue(raw, *, verified_destinations, final_paths):
    """Add exact public destinations, then verify resource/catalogue unit identity."""
    doc=json.loads(raw)
    grade=next(g for g in doc["grades"] if g["grade"]==11)
    resources=doc["resources"]
    units={u["unit"]:u for u in grade["units"]}
    if len(units)!=len(grade["units"]) or len(set(r["id"] for r in resources))!=len(resources):
        raise ValueError("Duplicate unit/resource identity")
    for unit,href in sorted(verified_destinations.items()):
        resolve_public(href,CATALOGUE,final_paths)
        rid=f"numerical-lab-unit{unit}"
        if unit not in units:
            raise ValueError("Catalogue does not define the approved Laboratory unit")
        existing=next((r for r in resources if r["id"]==rid),None)
        if existing is not None:
            if (existing.get("href")!=href or rid not in units[unit].get("resourceIds",[])
                    or existing.get("kind")!="numerical-laboratory"):
                raise ValueError("Previously entered Numerical Laboratory differs from reviewed destination")
            continue
        resources.append(dict(id=rid,title=f"Unit {unit} Numerical Laboratory",category="EXPLORE",
            kind="numerical-laboratory",href=href,public=True,external=False,access="public-link",
            description="Independently authored, ungraded Learn and Explore practice. Not an exact textbook answer or assessed activity."))
        units[unit]["resourceIds"].append(rid)
    # Use only exact Grade XI resources explicitly attached to their correct unit.
    by_id={r["id"]:r for r in resources if r.get("kind")=="numerical-laboratory"}
    labs={}
    for number,unit in sorted(units.items()):
        choices=[by_id[k] for k in unit.get("resourceIds",[]) if k in by_id]
        if not choices:
            continue
        if len(choices)!=1:
            raise ValueError("Duplicate or ambiguous unit laboratory link")
        record=choices[0]; rid=IDENTITY.fullmatch(record["id"])
        if (rid is None or int(rid[1])!=number or record.get("access")!="public-link"
                or record.get("public") is not True or record.get("external") is not False
                or record.get("category")!="EXPLORE"):
            raise ValueError("Wrong catalogue scope for a student discovery record")
        href=record["href"]
        file,query=resolve_public(href,CATALOGUE,final_paths)
        if file=="numerical-laboratory/interface/index.html":
            if query not in (("","unit=1") if number==1 else (f"unit={number}",)):
                raise ValueError("Lab link selects the wrong unit")
        elif file!=f"portal/unit-{number:02d}-numerical-laboratory.html" or query:
            raise ValueError("Lab destination belongs to another unit")
        labs[number]=href
    if len(labs)!=len(by_id):
        raise ValueError("An orphaned Numerical Laboratory discovery record exists")
    return (json.dumps(doc,ensure_ascii=False,indent=2)+"\n").encode(), labs,units

def relative(from_path,href):
    url=urlsplit(href)
    raw=posixpath.normpath(posixpath.join("portal",url.path))
    target=posixpath.relpath(raw,posixpath.dirname(from_path) or ".")
    if url.path.endswith("/"):
        target+="/"
    if url.query: target+="?"+url.query
    return html.escape(target,quote=True)

def anchor(page,unit,href,*,text=None,attrs=""):
    return f'<a data-psn-lab-unit="{unit}"{attrs} href="{relative(page,href)}">{html.escape(text or f"Unit {unit} Numerical Laboratory")}</a>'

def grid(page,labs,title,*,scope="overview",attrs="",note=None):
    entries="".join("<li>"+anchor(page,u,url)+"</li>" for u,url in labs.items())
    return (f'<section data-psn-lab-discovery="{scope}"{attrs}>'
       f'<h2>{html.escape(title)}</h2>'
       "<p>"+html.escape(note or "Public, ungraded Learn and Explore practice.")+"</p>"
       '<ul style="display:flex;flex-wrap:wrap;gap:.35rem 1.2rem;list-style:none;padding:0">'
       + entries+'</ul></section>')

def update_block(text,scope,rendered):
    shape=fr'<section data-psn-lab-discovery="{re.escape(scope)}"[^>]*>.*?</section>'
    return (replace_match(text,shape,rendered,1)
            if f'data-psn-lab-discovery="{scope}"' in text else None)


def derive_discovery(files, *, verified_destinations, final_paths, desk_pages,
                     discovery_units, historical_public_entry=False):
    """Output authenticated-path replacements only; no new publication paths."""
    if set(files)!=INPUT_PATHS:
        raise ValueError("Wrong protected discovery input paths")
    catalogue,labs,units=build_catalogue(files[CATALOGUE],verified_destinations=verified_destinations,
                                         final_paths=final_paths)
    if set(labs)!=set(discovery_units) or set(desk_pages)!=set(labs):
        raise ValueError("Published Laboratory discovery does not cover exactly the current units")
    # Existing Learning Desks and worked resource files retain their exact links.
    # Verify each registered destination is valid, not a hidden or unrelated activity route.
    for no,p in desk_pages.items():
        landing=units[no].get("landingHref")
        got,_=resolve_public(landing,CATALOGUE,final_paths)
        if got!=p:
            raise ValueError("Learning Desk catalogue path mismatch")
    out={CATALOGUE:catalogue}
    text=lambda p: files[p].decode("utf-8")
    signedout='<p class="privacy-inline-note"><a data-unit1-lab href="../numerical-laboratory/interface/">Unit 1 Numerical Laboratory</a> · Public Learn and Explore activities</p>'
    d0=text(DASHBOARD)
    if historical_public_entry:
        # Unit 9/10 signed predecessors remain reproducible. Final deployment
        # rejects this frozen historical layout; new navigation is enrolled-only.
        public=grid(DASHBOARD,labs,"Grade XI Numerical Laboratories",scope="public-dashboard")
        d=update_block(d0,"public-dashboard",public)
        if d is None:
            d=once(d0,signedout,public)
    else:
        d=update_block(d0,"public-dashboard","")
        if d is None:
            d=d0.replace(signedout,"")
    old=r'(?:<p class="hub-explanation" data-workspace-panel="overview"><a data-lab-unit="[2-5]" href="\.\./numerical-laboratory/interface/\?unit=[2-5]">Unit [2-5] Numerical Laboratory</a></p>){4}'
    student=grid(DASHBOARD,labs,"Numerical Laboratories by unit",scope="student-dashboard",
                   attrs=' data-workspace-panel="overview"')
    rendered=update_block(d,"student-dashboard",student)
    out[DASHBOARD]=(rendered if rendered is not None else replace_match(d,old,student,1)).encode()
    s=text(SIMULATION)
    sims=grid(SIMULATION,labs,"Numerical Laboratories by unit",scope="simulations",
              note="These are public, ungraded numerical activities, separate from the standalone simulation library below.")
    rendered=update_block(s,"simulations",sims)
    if rendered is None:
        s=replace_match(s,r'<p><a data-lab-unit="[2-5]" href="\.\./numerical-laboratory/interface/\?unit=[2-5]">Unit [2-5] Numerical Laboratory</a> · Interactive worked numericals</p>',"",4)
        rendered=once(s,"<h1>Interactive Physics Simulations</h1>","<h1>Interactive Physics Simulations</h1>"+sims)
    out[SIMULATION]=rendered.encode()
    exam=text(EXAM)
    parts=re.split(r'(<details class="unit" data-unit="([0-9]+)"[^>]*>)',exam)
    seen=set()
    for i in range(1,len(parts),3):
        u=int(parts[i+1])
        if u not in labs:
            continue
        seen.add(u)
        # Present a Lab destination exactly once per unit under the same
        # Labs filter, retaining the target of every earlier shortcut.
        if u<=5:
            attr="data-unit1-lab" if u==1 else f'data-lab-unit="{u}"'
            legacy=fr"<li><a {attr} [^<]+</a></li>"
            if 'data-psn-lab-discovery="exam-unit"' not in parts[i+2]:
                parts[i+2]=replace_match(parts[i+2],legacy,"",1)
        block='<section class="resource-group" data-kind="labs" data-psn-lab-discovery="exam-unit"><h3>Ungraded Numerical Laboratory</h3><ul><li>'+anchor(EXAM,u,labs[u])+'</li></ul></section>'
        marker=r'<section class="resource-group" data-kind="labs" data-psn-lab-discovery="exam-unit">.*?</section>'
        if 'data-psn-lab-discovery="exam-unit"' in parts[i+2]:
            parts[i+2]=replace_match(parts[i+2],marker,block,1)
        else:
            parts[i+2]=once(parts[i+2],'<div class="unit-body">','<div class="unit-body">'+block)
    if seen!=set(labs):
        raise ValueError("Exam unit structure does not cover released laboratories")
    exam="".join(v for i,v in enumerate(parts) if i%3!=2)
    label='<option value="labs">Simulations and Numerical Laboratories</option>'
    out[EXAM]=(exam if label in exam else once(exam,'<option value="labs">Simulations</option>',label)).encode()
    guide0=text(GUIDE)
    guide_block=grid(GUIDE,labs,"Explore Grade XI Numerical Laboratories",scope="student-guide",
             note="Open your unit’s public Learn and Explore activities. These are not graded test-builder results.")
    guide=update_block(guide0,"student-guide",guide_block)
    if guide is None:
        guide=once(guide0,'<section class="section" aria-labelledby="common-title">',
            guide_block+'<section class="section" aria-labelledby="common-title">')
    for u in sorted(set(labs)&set(range(2,9))):
        pattern=fr'(<article class="unit" data-unit="{u}">(?:(?!</article>).)*?)(</article>)'
        def set_guide_card(m):
            base=re.sub(fr'<p><a data-psn-lab-unit="{u}" href="[^"]+">[^<]+</a></p>','',m.group(1))
            return base+"<p>"+anchor(GUIDE,u,labs[u])+"</p>"+m.group(2)
        guide=replace_match(guide,pattern,set_guide_card,1)
    out[GUIDE]=guide.encode()
    for p in FINDERS:
        scope=p.split("/")[-1].removesuffix(".html")
        rendered=grid(p,labs,"Related ungraded Numerical Laboratory practice",scope=scope,
                 note="Browse a unit by topic. These links are separate from finder search results and do not identify an exact textbook answer, assessed item or SLO match.")
        existing=update_block(text(p),scope,rendered)
        out[p]=(existing if existing is not None else replace_match(text(p),r'(<h1>[^<]+</h1>)',
            lambda m:m.group(1)+rendered,1)).encode()
    nav7='<nav aria-label="Unit 7 Laboratory navigation"><a href="unit-07-learning-desk-v320.html">Back to Unit 7 Learning Desk</a> · <a href="../numerical-laboratory/interface/">All Numerical Laboratory activities</a></nav>'
    s7=text(UNIT7_HUB)
    out[UNIT7_HUB]=(s7 if s7.count(nav7)==1 else once(s7,"<main>","<main>"+nav7)).encode()
    old8='href="../numerical-laboratory/interface/?unit=8">All Numerical Laboratory activities'
    new8='href="../numerical-laboratory/interface/">All Numerical Laboratory activities'
    s8=text(UNIT8_HUB)
    out[UNIT8_HUB]=(s8 if s8.count(new8)==1 and old8 not in s8 else once(s8,old8,new8)).encode()
    if set(out)!=INPUT_PATHS or not set(out)<=final_paths:
        raise ValueError("Discovery generation escaped exact public paths")
    return out
