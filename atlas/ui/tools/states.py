"""Independent evidence for all catalog state buttons, in their reading order.

Labels alone cannot pass. Check the form value, actual focus, geometry, ARIA
state or the rendered output corresponding to each advertised change.
"""

from playwright.sync_api import expect

# Keys mirror the catalog so a newly published state cannot silently pass.
PROBES = {
    "inline-validation": {
        "default": "!q('#email').value && !q('#email').disabled",
        "error": "q('#email').value==='umi' && q('#response').textContent.includes('@')",
        "valid": "q('#email').validity.valid && q('#email').value==='umi@example.com'",
        "disabled": "q('#email').disabled && q('.check').disabled",
    },
    "article-table-of-contents": {
        "default": "q('.reader').scrollTop<2 && w>560",
        "active": "q('.reader').scrollTop>0 && all('.toc a')[1].ariaCurrent==='location'",
        "compact": "w<=360 && q('.reader').scrollTop<2",
    },
    "readable-article": {
        "default": "shown('.running') && !q('.page').scrollTop",
        "quote": "q('.page').scrollTop>0 && within('blockquote','.page')",
        "large-text": "q('.press').dataset.mode==='large-text' && q('[data-mode=large-text][aria-pressed=true]')",
        "focus-reading": "!shown('.running')",
    },
    "native-faq": {
        "default": "all('details[open]').length===1",
        "all-open": "all('details[open]').length===4",
        "collapsed": "!q('details[open]')",
    },
    "pricing-comparison": {
        "default": "q('[value=month]').checked && q('.sum b').textContent==='¥980'",
        "annual": "q('[value=year]').checked && q('.sum b').textContent==='¥9,800'",
        "selected": "q('.card button[aria-pressed=true]') && q('.chosen').textContent.includes('24,800')",
    },
    "release-timeline": {
        "default": "!q('li[hidden]') && !q('details[open]')",
        "expanded": "shown('details[open] p')",
        "filtered": "q('input').checked && all('li:not([hidden])').length===2",
    },
    "metric-summary": {
        "default": "!shown('#formula') && !q('.stale').checked",
        "positive": "shown('#formula') && q('.compare').ariaExpanded==='true'",
        "loading": "q('dd b').textContent==='—'",
        "stale": "q('.stale').checked && q('dd b').textContent!=='—'",
    },
    "breadcrumb-trail": {
        "default": "q('[aria-current]').textContent==='二枚貝'",
        "deep": "all('li').length>=5 && !q('.ellipsis')",
        "compact": "w<=360 && shown('.ellipsis')",
    },
    "empty-state": {
        "default": "shown('.zero')",
        "filtered": "!shown('.zero') && q('input').value",
        "tips-open": "shown('.zero') && q('details').open",
    },
    "responsive-data-table": {
        "default": "q('.scroll').scrollLeft===0 && w>360",
        "scrolled": "q('.scroll').scrollLeft>50",
        "compact": "w<=360 && q('.scroll').scrollWidth>w",
    },
    "command-palette": {
        "open": "shown('#palette') && all('#choices li:not([hidden])').length===30",
        "filtered": "q('.query input').value==='文字' && q('li[aria-selected=true]')",
        "empty": "shown('.empty') && !q('li[aria-selected=true]')",
        "executed": "!shown('#palette') && q('.paper h2').textContent!=='操作の索引' && active===q('.invoke')",
    },
    "modal-dialog-drawer": {
        **{
            s: f"q('dialog:modal')?.dataset.format==='{s}' && q('dialog').contains(active)"
            for s in ("modal", "drawer", "mobile-sheet")
        },
        "closed": "!q('dialog').open",
    },
    "toast-notifications": {
        **{
            s: f"shown('.toast') && q('.toast').dataset.type==='{s}'"
            for s in ("success", "warning", "error")
        },
        "paused": "shown('.toast') && q('.pause').ariaPressed==='true'",
    },
    "ai-chat-interface": {
        "idle": "q('.words').textContent && !shown('.stop')",
        "streaming": "q('.writing') && shown('.stop')",
        "error": "shown('.failed') && shown('.retry')",
        "empty": "!q('.words') && shown('.welcome')",
    },
    "tabs-segmented-control": {
        "tab-1": "shown('#pool-0') && !shown('#pool-1')",
        "tab-2": "shown('#pool-1') && !shown('#pool-0')",
        "segmented": "all('input')[1].checked && q('#pool-1 strong').textContent==='27'",
    },
    "filter-chips": {
        "multi": "all('.list button:not([hidden])').length===3 && all('.tools [aria-pressed=true]').length===2",
        "all": "all('.list button:not([hidden])').length===6",
        "empty": "!q('.list button:not([hidden])') && shown('.none')",
    },
    "before-after-slider": {
        s: f"q('.slider').valueAsNumber==={n} && q('.slider').getAttribute('aria-valuetext').includes('補正前 {n}%')"
        for s, n in (("split", 50), ("before", 80), ("after", 20))
    },
    "scroll-progress-reveal": {
        **{
            s: f"q('[role=progressbar]').ariaValueNow==='{n}'"
            for s, n in (("start", 0), ("mid", 55), ("end", 100))
        },
        "reduced": "reduced && all('[data-lift]').every(node=>node.dataset.lift==='0')",
    },
    "aurora-gradient": {
        "active": "!q('.pause').checked && q('canvas').width>1",
        "paused": "q('.pause').checked && !q('.pause').disabled",
        "reduced": "reduced && q('.pause').disabled",
        "contrast": "q('.contrast').checked && parseFloat(q('.ratio b').textContent)>=4.5",
    },
    "kinetic-typography": {
        "playing": "q('.play').textContent==='一時停止'",
        "paused": "q('.play').textContent==='再生'",
        "reduced": "reduced && q('.play').disabled",
        "long-text": "q('.long').checked && q('h2').ariaLabel.length>18",
    },
    "responsive-bento-grid": {
        **{
            s: f"getComputedStyle(q('.grid')).gridTemplateColumns.split(' ').length==={n}"
            for s, n in (("desktop", 3), ("tablet", 2), ("mobile", 1))
        },
        "long-copy": "q('input').checked && q('details:last-child .title').textContent.includes('MorningSurvey')",
    },
    "file-upload-dropzone": {
        "idle": "!shown('img') && !q('.error').textContent",
        "dragover": "q('.slot.drag')",
        "selected": "shown('img') && q('img').naturalWidth>0 && q('img').src.startsWith('blob:')",
        "error": "q('.error').textContent.includes('形式')",
    },
    "elastic-button": {
        "default": "!q('.key').disabled && !q('.key').hasAttribute('data-down')",
        "hover": "dy('.cap') < -.5",
        "active": "q('.key').hasAttribute('data-down') && dy('.cap')>.5",
        "disabled": "q('.lock').checked && q('.key').disabled",
    },
    "smart-skeleton": {
        "loading": "q('.lab.loading:not(.paused)') && q('figure').ariaHidden==='true'",
        "paused": "q('.lab.loading.paused') && q('.pause').textContent==='再開'",
        "reduced": "reduced && q('.lab.loading') && !q('.lab.paused')",
        "loaded": "q('figure').ariaHidden==='false' && !q('.lab.loading') && shown('.photo img')",
    },
    "glass-tilt": {
        "idle": "!q('.freeze').checked && !q('.angle').disabled",
        "tilted": "Math.abs(parseFloat(q('.deg').textContent))>1",
        "paused": "q('.freeze').checked && !q('.angle').disabled",
        "reduced": "reduced && q('.angle').disabled && parseFloat(q('.deg').textContent)===0",
    },
    "fluid-toggle": {
        "off": "q('.switch').ariaChecked==='false'",
        "on": "q('.switch').ariaChecked==='true' && q('.readout').textContent.includes('点灯')",
        "disabled": "q('.switch').disabled",
    },
    "glitch-text": {
        "active": "!q('.pause').checked && shown('.type span')",
        "paused": "q('.pause').checked && shown('.type span')",
        "reduced": "reduced && !shown('.type span') && shown('.type h2')",
    },
    "morph-fab": {
        "closed": "q('.tray').inert && q('.add').ariaExpanded==='false'",
        "open": "!q('.tray').inert && q('.tray').contains(active) && q('.add').ariaExpanded==='true'",
        "disabled": "q('.add').disabled && q('.tray').inert",
    },
    "warm-neo-brutalist-editorial": {
        "default": "w>360 && shown('.sheet')",
        "compact": "w<=360 && parseFloat(getComputedStyle(q('.sheet')).paddingLeft)<18",
    },
    "editorial-split-layout": {
        "desktop": "w>640 && q('.rail').offsetTop===q('.body').offsetTop",
        "stacked": "w<=360 && q('.rail').offsetTop<q('.body').offsetTop",
        "long-text": "q('.citation').textContent.includes('DrifterPosition') && q('.citation').scrollWidth<=q('.citation').clientWidth+1",
    },
}
FOCUS = {
    "inline-validation": "#email",
    "article-table-of-contents": ".toc a",
    "native-faq": "summary",
    "pricing-comparison": ".card button",
    "release-timeline": "summary",
    "breadcrumb-trail": "ol a",
    "empty-state": "input",
    "responsive-data-table": ".scroll",
    "tabs-segmented-control": "[role=tab]",
    "filter-chips": ".tools button",
    "before-after-slider": ".slider",
    "elastic-button": ".key",
    "fluid-toggle": ".switch",
    "glitch-text": ".pause",
    "morph-fab": ".add",
    "warm-neo-brutalist-editorial": "summary",
}


def verify(p, item):
    slug = item["id"]
    probes = PROBES[slug].copy()
    if slug in FOCUS:
        probes["focus"] = (
            f"active?.matches('{FOCUS[slug]}') && getComputedStyle(active).outlineStyle!=='none' && parseFloat(getComputedStyle(active).outlineWidth)>=2"
        )
    keys = [s["id"] for s in item["states"]]
    assert set(keys) == set(probes)
    assert (
        p.locator("[data-pick]").evaluate_all("list=>list.map(b=>b.dataset.pick)")
        == keys
    )
    for s in item["states"]:
        if p.locator("ui-work dialog[open]").count():
            p.keyboard.press("Escape")
            expect(p.locator("ui-work dialog")).to_be_hidden()
        key = s["id"]
        button = p.locator(f'[data-pick="{key}"]')
        expect(button).to_have_text(s["label"])
        button.click()
        evidence = probes[key]
        try:
            p.wait_for_function(
                """([key,label])=>{
               const host=document.querySelector('ui-work'),r=host.shadowRoot,active=r.activeElement;
               const q=s=>r.querySelector(s), all=s=>[...r.querySelectorAll(s)];
               const shown=s=>q(s)?.getClientRects().length>0 && getComputedStyle(q(s)).visibility!=='hidden';
               const reduced=q('.work').hasAttribute('data-reduced'),w=q('.work').clientWidth;
               const within=(a,b)=>q(a).getBoundingClientRect().top>=q(b).getBoundingClientRect().top && q(a).getBoundingClientRect().top<q(b).getBoundingClientRect().bottom;
               const dy=s=>new DOMMatrix(getComputedStyle(q(s)).transform).m42;
               return host.dataset.state===key &&
                 document.querySelector('[data-state-name]').textContent===label &&
                 document.querySelector('[data-pick][aria-pressed=true]')?.dataset.pick===key &&
                 !!("""
                + evidence
                + """);
            }""",
                arg=[key, s["label"]],
                timeout=2650,
            )
        except Exception as exc:
            actual = p.locator("ui-work").get_attribute("data-state")
            raise AssertionError(
                f"{slug} {key} expected {evidence}, got {actual}"
            ) from exc
    return len(keys)
