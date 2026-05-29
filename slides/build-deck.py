"""
Build the Session 4 deck (Google Slides-friendly .pptx).

Run once:
    pip install python-pptx

Run any time you want to regenerate:
    python slides/build-deck.py

Output:
    slides/Session4-bh-sf-test-framework.pptx

Then upload the .pptx to Google Drive (Drive auto-converts to native Slides).
"""

from pathlib import Path

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN

OUT_PATH = Path(__file__).parent / "Session4-bh-sf-test-framework.pptx"

# Brand-ish palette
NAVY = RGBColor(0x10, 0x2A, 0x43)
TEAL = RGBColor(0x1F, 0x7A, 0x8C)
SAND = RGBColor(0xF4, 0xF1, 0xEC)
GREY = RGBColor(0x55, 0x5B, 0x6E)
INK = RGBColor(0x1B, 0x1F, 0x2A)
GREEN = RGBColor(0x2E, 0x8B, 0x57)


def add_title_slide(prs, title, subtitle, footer):
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # blank

    # Background bar at top
    bar = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, Inches(2.6)
    )
    bar.line.fill.background()
    bar.fill.solid()
    bar.fill.fore_color.rgb = NAVY

    # Title text box overlaid on the bar
    title_box = slide.shapes.add_textbox(
        Inches(0.6), Inches(0.8), prs.slide_width - Inches(1.2), Inches(1.4)
    )
    p = title_box.text_frame.paragraphs[0]
    p.text = title
    p.font.size = Pt(38)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    # Subtitle below the bar
    sub_box = slide.shapes.add_textbox(
        Inches(0.6), Inches(2.9), prs.slide_width - Inches(1.2), Inches(1.6)
    )
    p = sub_box.text_frame.paragraphs[0]
    p.text = subtitle
    p.font.size = Pt(22)
    p.font.color.rgb = INK

    # Footer (presenter / date / format)
    foot_box = slide.shapes.add_textbox(
        Inches(0.6), prs.slide_height - Inches(0.9),
        prs.slide_width - Inches(1.2), Inches(0.6)
    )
    p = foot_box.text_frame.paragraphs[0]
    p.text = footer
    p.font.size = Pt(14)
    p.font.color.rgb = GREY
    p.font.italic = True


def add_content_slide(prs, title, bullets, footer=""):
    """A standard content slide: title bar, bullets, optional footer."""
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # blank

    # Title bar
    bar = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, Inches(1.0)
    )
    bar.line.fill.background()
    bar.fill.solid()
    bar.fill.fore_color.rgb = NAVY

    title_box = slide.shapes.add_textbox(
        Inches(0.5), Inches(0.2), prs.slide_width - Inches(1.0), Inches(0.7)
    )
    p = title_box.text_frame.paragraphs[0]
    p.text = title
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    # Body — bullets
    body = slide.shapes.add_textbox(
        Inches(0.6), Inches(1.4), prs.slide_width - Inches(1.2), Inches(5.5)
    )
    tf = body.text_frame
    tf.word_wrap = True

    for i, item in enumerate(bullets):
        # Each item can be a string OR (heading, sub) tuple.
        if isinstance(item, tuple):
            heading, sub = item
            para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            para.text = heading
            para.font.size = Pt(20)
            para.font.bold = True
            para.font.color.rgb = TEAL
            para.space_after = Pt(2)

            sub_para = tf.add_paragraph()
            sub_para.text = sub
            sub_para.font.size = Pt(16)
            sub_para.font.color.rgb = INK
            sub_para.level = 1
            sub_para.space_after = Pt(10)
        else:
            para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            para.text = item
            para.font.size = Pt(18)
            para.font.color.rgb = INK
            para.space_after = Pt(8)

    # Footer
    if footer:
        foot_box = slide.shapes.add_textbox(
            Inches(0.5), prs.slide_height - Inches(0.5),
            prs.slide_width - Inches(1.0), Inches(0.4)
        )
        fp = foot_box.text_frame.paragraphs[0]
        fp.text = footer
        fp.font.size = Pt(11)
        fp.font.color.rgb = GREY
        fp.font.italic = True
        fp.alignment = PP_ALIGN.RIGHT


def add_diagram_slide(prs, title, boxes, footer=""):
    """A slide with horizontal boxes linked by arrows."""
    slide = prs.slides.add_slide(prs.slide_layouts[6])

    bar = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, Inches(1.0)
    )
    bar.line.fill.background()
    bar.fill.solid()
    bar.fill.fore_color.rgb = NAVY

    title_box = slide.shapes.add_textbox(
        Inches(0.5), Inches(0.2), prs.slide_width - Inches(1.0), Inches(0.7)
    )
    p = title_box.text_frame.paragraphs[0]
    p.text = title
    p.font.size = Pt(28)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

    # Draw boxes
    box_w = Inches(2.0)
    box_h = Inches(1.2)
    gap = Inches(0.4)
    total_w = box_w * len(boxes) + gap * (len(boxes) - 1)
    start_x = (prs.slide_width - total_w) // 2
    y = Inches(3.2)

    for i, (label, colour, greyed) in enumerate(boxes):
        x = start_x + i * (box_w + gap)
        shp = slide.shapes.add_shape(
            MSO_SHAPE.ROUNDED_RECTANGLE, x, y, box_w, box_h
        )
        shp.fill.solid()
        shp.fill.fore_color.rgb = colour
        shp.line.color.rgb = NAVY
        tf = shp.text_frame
        tf.word_wrap = True
        para = tf.paragraphs[0]
        para.alignment = PP_ALIGN.CENTER
        para.text = label
        para.font.size = Pt(14)
        para.font.bold = True
        para.font.color.rgb = (
            RGBColor(0xFF, 0xFF, 0xFF) if not greyed else RGBColor(0x99, 0x99, 0x99)
        )

        # Arrow to next box
        if i < len(boxes) - 1:
            arrow = slide.shapes.add_shape(
                MSO_SHAPE.RIGHT_ARROW,
                x + box_w + Inches(0.05),
                y + Inches(0.45),
                gap - Inches(0.1),
                Inches(0.3)
            )
            arrow.fill.solid()
            arrow.fill.fore_color.rgb = GREY
            arrow.line.fill.background()

    if footer:
        foot_box = slide.shapes.add_textbox(
            Inches(0.5), prs.slide_height - Inches(0.5),
            prs.slide_width - Inches(1.0), Inches(0.4)
        )
        fp = foot_box.text_frame.paragraphs[0]
        fp.text = footer
        fp.font.size = Pt(11)
        fp.font.color.rgb = GREY
        fp.font.italic = True
        fp.alignment = PP_ALIGN.RIGHT


def build_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    # Slide 1 — Title
    add_title_slide(
        prs,
        title="Session 4 — How to use bh-sf-test-framework",
        subtitle="Salesforce CRUD for E2E tests, without the boilerplate.",
        footer="Getting started with UTAM Automation  ·  0.5 – 1 hr  ·  Slides → guided coding",
    )

    # Slide 2 — Session motive
    add_content_slide(
        prs,
        title="Why we are here",
        bullets=[
            "By the end of this hour you can write a Jasmine spec that:",
            ("Creates Salesforce records", "via the framework — not raw jsforce, not the SFDX CLI"),
            ("Queries them back",          "with typed conditions, no SOQL strings"),
            ("Cleans up after itself",     "no leftover data in your scratch org"),
            ("And you can read existing TR specs without copy-pasting blindly.", ""),
        ],
        footer="Confluence agenda · Session 4",
    )

    # Slide 3 — The problem
    add_content_slide(
        prs,
        title="The problem we're solving",
        bullets=[
            "Every E2E test needs fresh, isolated Salesforce data.",
            "Doing this against a scratch org by hand is painful:",
            ("Raw jsforce",          "verbose, untyped, easy to mistype field names"),
            ("sfdx data CLI calls",  "shell out per record, hard to compose, slow"),
            ("Manual cleanup",       "tests that pass once then leave junk behind"),
            "We need a TYPED, TRACKED, AUTO-CLEANUP layer on top.",
        ],
    )

    # Slide 4 — Block diagram: what the framework is
    add_diagram_slide(
        prs,
        title="What bh-sf-test-framework is",
        boxes=[
            ("Your spec\n(Jasmine)", TEAL, False),
            ("bh-sf-test-\nframework", NAVY, False),
            ("jsforce", GREY, False),
            ("Salesforce\n(scratch / sandbox)", GREEN, False),
        ],
        footer="A thin, typed TypeScript wrapper over jsforce.",
    )

    # Slide 5 — The 4 things it gives you
    add_content_slide(
        prs,
        title="What it gives you (the 4 things)",
        bullets=[
            ("Connector",     "log in once, know which org and user you're talking to"),
            ("DataContext",   "insert / query / update records — and forget about cleanup"),
            ("Query builder", "filter records with $like / $in / $gt — no SOQL strings"),
            ("Date helpers",  "SFDate / SFTime / SFDateTime — Salesforce-shaped, no timezone bugs"),
        ],
        footer="We will touch each one in the demo project.",
    )

    # Slide 6 — Auto cleanup pattern
    add_content_slide(
        prs,
        title="The big win — automatic cleanup",
        bullets=[
            "Two contexts, one parent + one child per test:",
            ("suiteData  (beforeAll)",  "creates fixtures shared across the whole spec file"),
            ("testData  (beforeEach)",  "= suiteData.newChildContext() — per-test records"),
            ("afterEach → testData.destroyAll()",  "wipes only this test's records"),
            ("afterAll  → suiteData.destroyAll()", "wipes the shared fixtures at the end"),
            "Tests stay isolated. The scratch org stays clean. Zero manual delete code.",
        ],
        footer="See specs/05-suite-vs-test-context.spec.ts in the demo.",
    )

    # Slide 7 — Where it fits
    add_diagram_slide(
        prs,
        title="Where it fits in the bigger training",
        boxes=[
            ("Today:\nData layer", NAVY, False),
            ("Later:\nWDIO / UI", GREY, True),
            ("Later:\nUTAM POs", GREY, True),
            ("Later:\nJira / Xray", GREY, True),
        ],
        footer="Today: NO UI, NO UTAM. Just typed CRUD against Salesforce.",
    )

    # Slide 8 — Now let's code
    add_content_slide(
        prs,
        title="Now let's code — hands-on",
        bullets=[
            "Open the demo project: bh-sf-training-demo/",
            ("specs/01-hello-connector",      "connect, print user info"),
            ("specs/02-data-context-crud",    "insert / retrieve / update / destroy"),
            ("specs/03-query-builder",        "$like / $in / orderBy / limit"),
            ("specs/04-date-helpers",         "SFDate, SFTime — runs offline"),
            ("specs/05-suite-vs-test-context","the cleanup pattern from real TR specs"),
            "Exercise: write a 6th spec — 3 contacts under one account, query them back ordered by LastName, assert length === 3, then clean up.",
        ],
        footer="Resources: README.md · bh-sf-test-automation README · Confluence agenda",
    )

    prs.save(str(OUT_PATH))
    print(f"Wrote {OUT_PATH}  ({len(prs.slides)} slides)")


if __name__ == "__main__":
    build_deck()
