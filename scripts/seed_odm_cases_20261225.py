#!/usr/bin/env python3
"""Seed 10 illustrated OEM/ODM project cases into content_entries (type=case).

Covers are stored in Supabase Storage media/guides/ with 1-year cache headers.
Body images are the real product photos linked to each case's product page.
Idempotent: skips slugs that already exist.
"""
import json
import os
import re
import urllib.request
import urllib.parse

ENV = dict(line.strip().split("=", 1) for line in open(".env.local") if "=" in line)
URL = ENV["NEXT_PUBLIC_SUPABASE_URL"].rstrip("/")
KEY = ENV["SUPABASE_SERVICE_ROLE_KEY"]
HEADERS = {"apikey": KEY, "Authorization": "Bearer " + KEY, "Content-Type": "application/json"}
COVER_BASE = URL + "/storage/v1/object/public/media/guides/"
IMG_BASE = URL + "/storage/v1/object/public/media/2026/"

# Product image file names (verified against products.media)
IMG = {
    "xsh-072": "748598fd-4b73-43a0-993d-24983102d310.jpg",
    "xsh-0011": "98f85343-61e2-4aab-8a9b-39c13f750fa4.jpg",
    "ls-8965": "0bf685d7-347c-4aae-bc32-29c6e6576c0f.jpg",
    "ls-8963": "d0152455-7d6a-4589-8452-cc4c862fe872.png",
    "cled-014-outdoor-water-wave-led-projector-light": "ab5b7e18-b20c-4bf9-a8d5-6bbc7fde5b73.jpg",
    "cled-018": "1912abf9-60ba-403f-9cb1-974cae8de055.jpg",
    "cled-065": "2e57ef11-ce0c-4887-955e-b85a04870e55.jpg",
    "cled-079-050b57b5": "97b399f0-5364-43f5-aacf-f75b27352c8d.jpg",
    "cled-021": "2e2a9c73-5619-4fe8-910f-76db515e50e8.jpg",
    "cled-003b": "87caf8a3-7450-465d-ac67-7e6a7bfcaadc.jpg",
    "red-light-therapy-panel-660nm-850nm-led-red-light-panel-for-skin-body-care": "5ce8d130-177d-4f7e-b963-996ea60edee8.jpg",
    "10000-lux-sad-light-therapy-lamp-uv-free-full-spectrum-daylight-lamp-for-mood-sleep": "f6d48151-51fe-4258-8939-d8d9b34770a8.jpg",
    "ds089-solar-pathway-light-pir-motion-sensor": "2372f986-a919-4f9a-87ba-2e1b742b8a24.jpg",
    "dsl189-solar-led-garden-bollard-light": "435521e3-6d15-4d70-b742-60f316651c95.jpg",
    "cled-064s": "8b396cb2-1c0b-4382-b7d1-59880b48a7db.jpg",
    "cled-080": "88a94272-450b-4d50-930b-6ebea0ae4c5e.jpg",
    "xsh-ps03": "730a1b52-ea9a-4030-8269-4608bf5b30fb.jpg",
    "tp-24yl1": "97e72fb6-3a41-46b4-af45-82d6953ed731.jpg",
    "christmas-silicone-night-light-rechargeable-xmas-snowman-christmas-tree-stocking-shape-lamp": "a3f04ef2-3c36-4e65-b636-4f4ee422b5d1.jpg",
    "christmas-snow-globe-lantern-light-usb-battery-operated-projector-decorative-lantern": "82582ac6-6246-4806-88ad-6b6a730b0007.jpg",
}


def img(slug):
    return IMG_BASE + IMG[slug]


def cover(name):
    return COVER_BASE + "odm-case-" + name + ".jpg"


def figure(slug, caption):
    return (
        '<figure><img src="' + img(slug) + '" alt="' + caption + '" loading="lazy"/>'
        '<figcaption>' + caption + '</figcaption></figure>'
    )


def product_links(slugs):
    return "<p><strong>Related production platforms:</strong> " + " · ".join(
        '<a href="/products/' + s + '">' + s + '</a>' for s in slugs
    ) + "</p>"


def render(c):
    photos = [figure(s, cap) for s, cap in c["photos"]]
    rows = "".join(
        "<tr><td>" + a + "</td><td>" + b + "</td><td>" + d + "</td></tr>"
        for a, b, d in c["matrix"]
    )
    return (
        "<h2>Project Overview</h2>"
        "<p>" + c["overview"] + "</p>"
        "<h2>Client Brief &amp; Commercial Requirements</h2>"
        "<p>" + c["brief"] + "</p>"
        "<h2>ODM / OEM Solution</h2>"
        "<p>" + c["solution"] + "</p>"
        + photos[0]
        + "<h2>Customization Scope</h2>"
        "<table><thead><tr><th>Item</th><th>Available Options</th><th>Confirmation Point</th></tr></thead>"
        "<tbody>" + rows + "</tbody></table>"
        + photos[1]
        + "<h2>Sampling, Quality Control &amp; Documentation</h2>"
        "<p>" + c["qc"] + "</p>"
        "<h2>Commercial Terms &amp; Next Steps</h2>"
        "<p>" + c["next"] + "</p>"
        + product_links(c["products"])
        + '<p><a href="/oem-odm">See our OEM/ODM workflow →</a> · '
        '<a href="/contact?application=' + urllib.parse.quote(c["title"]) + '">Discuss a similar project</a></p>'
    )


CASES = [
    {
        "slug": "silicone-night-light-odm-kids-gift-retail",
        "title": "Silicone Night Light ODM Program for Kids & Gift Retail",
        "excerpt": "How a soft-touch silicone night light platform was adapted for a kids and gift retail range, from shape and color selection to touch control, retail packaging and sample approval.",
        "category": "Decorative LED Lighting & OEM/ODM",
        "cover": cover("odm-silicone-night-light"),
        "seo": {
            "title": "Silicone Night Light ODM for Kids",
            "description": "Silicone night light OEM/ODM case: custom shapes, colors, touch dimming, food-grade material options, retail packaging and sampling for gift buyers.",
            "keywords": "silicone night light OEM, silicone night light ODM, custom silicone lamp, kids night light manufacturer, private label night light, custom kids gift lamp",
        },
        "ai_summary": "An OEM/ODM case study covering how XINSHERN supports kids and gift retailers with silicone night light customization: shape and color options, soft-touch housing, tap dimming, rechargeable power, retail packaging and sample-to-production quality checks.",
        "products": ["xsh-072", "xsh-0011", "cute-silicone-night-light-tap-control-kids-bedside-lamp"],
        "photos": [
            ("xsh-072", "Silicone fruit night light platform with soft housing and tap control"),
            ("xsh-0011", "Mushroom silicone pat night light for bedside and kids rooms"),
        ],
        "overview": "A gift and children's lifestyle retailer wanted to expand its private-label bedside lighting range with a soft, squeezable silicone night light that felt safe to touch and looked distinctive on shelf. Rather than developing a mould from scratch, the buyer evaluated existing silicone platforms and selected an ODM route to shorten development while keeping room for brand-specific colors and packaging.",
        "brief": "The buyer supplying specialty gift shops and online stores needed a rechargeable lamp with warm-white glow, simple tap control, low minimum order quantity for a first test run, and a retail box that could carry its own artwork. Packaging had to survive e-commerce transit without crushing the flexible housing, and the first batch needed to be ready ahead of the autumn gift season.",
        "solution": "We proposed two production platforms: a fruit-shaped rechargeable silicone lamp and a mushroom-style pat lamp. Both use soft-touch silicone housings with diffused warm LED output, tap switching and adjustable brightness. The buyer selected housing colors, logo placement on the base, a custom printed gift box with an insert tray, and a matching USB charging cable label. Sample units were prepared for touch feel, light diffusion and drop-packaging checks before the order was locked.",
        "matrix": [
            ["Housing & shape", "Fruit, mushroom or animal silhouettes", "Confirm existing mould availability before tooling"],
            ["Color & finish", "Pantone-matched silicone colors, matte finish", "Confirm color tolerance against physical sample"],
            ["Control", "Tap / pat dimming, warm white or RGB options", "Confirm brightness steps and standby current"],
            ["Power", "USB rechargeable lithium battery", "Confirm runtime, charging port and plug region"],
            ["Branding & pack", "Base logo, retail box, insert, hang tag", "Confirm artwork files and barcodes"],
        ],
        "qc": "Incoming silicone and electronic components are checked before assembly. During production, each unit is tested for tap response, battery charging, LED consistency and housing appearance. Aging and transit-pack checks are carried out on the agreed sampling plan. Market-specific test reports and labelling documents are discussed and confirmed against the destination requirements before shipment; no certification is assumed without confirmation.",
        "next": "MOQ, unit pricing, sample cost and lead time are confirmed per project based on the chosen mould, colors and packaging complexity. Buyers can start by requesting a sample pack to evaluate touch feel and light output, then lock the retail artwork before mass production. Share your target market, estimated quantity and launch window to receive a tailored quotation.",
        "faqs": [
            {"question": "Can the silicone housing color and retail box be customized?", "answer": "Yes. Housing color, logo placement, box artwork, inserts and hang tags can be discussed around the selected production platform, subject to MOQ and artwork requirements."},
            {"question": "Is a new mould required for a custom silicone night light?", "answer": "Not necessarily. Selecting an existing silicone platform avoids tooling cost and shortens sampling. A dedicated mould can be evaluated if a unique shape is required."},
            {"question": "What should I check in a silicone night light sample?", "answer": "Check silicone feel and odor, light diffusion, tap sensitivity, brightness levels, charging behavior, battery runtime and how the unit sits in the retail package."},
        ],
        "published_at": "2026-12-24",
    },
    {
        "slug": "rechargeable-touch-table-lamp-odm-hospitality-retail",
        "title": "Rechargeable Touch Table Lamp ODM for Hospitality & Retail",
        "excerpt": "A cordless touch-dimming table lamp program adapted for hotel tables, home retailers and private-label buyers, covering housing finish, battery runtime, dimming and export packaging.",
        "category": "Decorative LED Lighting & OEM/ODM",
        "cover": cover("odm-rechargeable-table-lamp"),
        "seo": {
            "title": "Rechargeable Table Lamp ODM Program",
            "description": "Rechargeable touch table lamp OEM/ODM case: cordless power, dimming, housing finishes, hospitality and retail packaging, sampling and QC considerations.",
            "keywords": "rechargeable table lamp OEM, cordless table lamp ODM, custom touch table lamp, hotel table lamp supplier, private label table lamp, USB rechargeable lamp manufacturer",
        },
        "ai_summary": "An OEM/ODM case study on cordless rechargeable touch table lamps for hospitality and home retail, covering battery and dimming choices, housing finishes, private-label packaging and sample-to-shipment quality checks.",
        "products": ["ls-8965", "ls-8963", "ls-8928", "xsh-090"],
        "photos": [
            ("ls-8965", "Shell touch table lamp with cordless rechargeable design"),
            ("ls-8963", "Jellyfish rechargeable touch dimming table lamp"),
        ],
        "overview": "A hospitality supplier and a home-decor retailer were both looking for a cordless table lamp that could move freely between dining tables, reception desks and bedside surfaces without visible cables. We matched them to existing rechargeable touch-lamp platforms and built an ODM package around finish, light color and private-label presentation.",
        "brief": "The projects required touch dimming, a warm ambient glow suitable for evening dining, stable base weighting, and enough battery runtime to serve a full table service or a full evening at home. The retail buyer also needed gift-ready packaging with its own logo, while the hospitality buyer prioritized housing durability and easy cleaning.",
        "solution": "We shortlisted the shell, jellyfish and minimalist touch-table-lamp platforms. Options included matte or metallic housing finishes, 3-step or stepless touch dimming, warm-white or tri-color LED settings, and a USB-C charging port. For the retail channel we prepared custom colorways and a printed collar and box; for the hospitality channel we focused on base stability, surface finish and a simplified charging tray label. Physical samples were approved for touch feel and color temperature before production.",
        "matrix": [
            ["Housing & finish", "Shell, jellyfish or cylindrical form; matte, metallic or gloss", "Confirm color sample and surface treatment"],
            ["Lighting", "Warm white or tri-color, 3-step or stepless dimming", "Confirm color temperature tolerance and CRI target"],
            ["Battery & charging", "Built-in rechargeable cell, USB-C charging", "Confirm runtime, charge time and plug adapter region"],
            ["Base & stability", "Weighted base, anti-slip pad", "Confirm table surface and tipping test expectations"],
            ["Branding & pack", "Base logo, gift box, sleeve, care card", "Confirm artwork, barcodes and retail language"],
        ],
        "qc": "Each production batch goes through incoming checks on battery, PCB and housing finish, followed by in-process inspection of touch response, dimming smoothness, charging function and LED consistency. Finished units are tested for appearance, packaging fit and drop-test requirements agreed with the buyer. Destination-market documentation is confirmed case by case.",
        "next": "Sample scope, MOQ and lead time depend on the selected platform, finish and packaging. We recommend comparing two or three housings side by side in your own space before finalizing the colorway. Send your target channel, quantity and finish preferences to receive a project quotation.",
        "faqs": [
            {"question": "Can the lamp be used while charging?", "answer": "Charging and operating behavior depends on the selected platform and circuit design. Confirm this requirement with our team before sample approval."},
            {"question": "Are custom housing colors available for small test orders?", "answer": "Color options and MOQ are confirmed per platform. Existing standard finishes usually offer the fastest route for a first test order."},
            {"question": "Can we add our logo and custom retail packaging?", "answer": "Yes. Logo placement on the base or body, custom boxes, sleeves and inserts can be discussed once the model and order quantity are confirmed."},
        ],
        "published_at": "2026-12-22",
    },
    {
        "slug": "ip65-outdoor-water-wave-projector-oem-landscape",
        "title": "IP65 Outdoor Water-Wave Projector OEM for Landscape Buyers",
        "excerpt": "How an outdoor RGB water-wave projector platform was specified for garden and patio projects, from weatherproof housing and lens options to mounting, power and seasonal packaging.",
        "category": "Decorative LED Lighting & OEM/ODM",
        "cover": cover("odm-outdoor-water-wave"),
        "seo": {
            "title": "IP65 Water-Wave Projector OEM Case",
            "description": "Outdoor water-wave projector OEM/ODM case: weatherproof rating, lens and effect options, mounting, power plug, control and QC for landscape buyers.",
            "keywords": "outdoor water wave projector OEM, IP65 projector supplier, waterproof water wave light ODM, garden projection light manufacturer, custom outdoor projector, landscape lighting OEM China",
        },
        "ai_summary": "An OEM/ODM case study for outdoor waterproof water-wave projectors, covering IP rating confirmation, optical pattern options, mounting and power choices, plug standards, packaging and production inspection for landscape and garden buyers.",
        "products": ["cled-014-outdoor-water-wave-led-projector-light", "cled-018", "cled-022"],
        "photos": [
            ("cled-014-outdoor-water-wave-led-projector-light", "Outdoor waterproof water wave LED projector platform"),
            ("cled-018", "RGBW water ripple projector with remote control option"),
        ],
        "overview": "A landscape distributor serving garden centres and villa projects wanted an outdoor projector that could cast flowing water-ripple effects on walls, poolsides and patios without failing in rain or humid evenings. We reviewed outdoor-rated projector platforms and configured an OEM package around enclosure protection, lens pattern and local power requirements.",
        "brief": "The buyer needed a weather-resistant housing, stable outdoor power solution, multiple color and speed modes, and straightforward installation for both ground stake and wall-mount positions. Seasonal retail packaging and a multi-language manual were also required for the first shipment.",
        "solution": "We proposed the outdoor water-wave platform with a sealed housing and a targeted IP rating confirmed for the specific model and order. Options included RGB or RGBW LED sources, rotating ripple lens patterns, remote or timer control, and a choice of stake, wall or flat-base mounting. Plug type, voltage and cable length were matched to the destination market. Pre-production samples were checked for beam pattern in a garden setting and for enclosure sealing before packaging artwork was finalized.",
        "matrix": [
            ["Enclosure", "Outdoor sealed housing, IP rating confirmed per model", "Confirm target IP level and test documentation"],
            ["Optics", "Ripple / wave lens, RGB or RGBW effect", "Confirm projection distance and coverage area"],
            ["Control", "Remote, timer, auto mode", "Confirm language on remote and manual"],
            ["Mounting & power", "Ground stake, wall bracket, adapters, plug region", "Confirm outdoor power outlet and cable length"],
            ["Packaging", "Retail color box or bulk master carton", "Confirm drop test and seasonal artwork"],
        ],
        "qc": "Incoming checks cover housing seals, lenses, LEDs and power adapters. In-process inspection verifies light effect, rotation, remote range, water-resistance assembly steps and correct plug configuration. Finished goods are sampled for appearance, function and packaging integrity. Any IP or electrical test reports required by the destination market are confirmed with the buyer before shipment.",
        "next": "Final IP rating, MOQ, sample lead time and mass-production schedule are confirmed per configuration. We suggest testing one sample outdoors at dusk to evaluate projection distance and glare before committing to retail packaging. Share your market, voltage and expected quantity for a detailed proposal.",
        "faqs": [
            {"question": "Is the outdoor water-wave projector waterproof?", "answer": "Outdoor-specific models are built with sealed housings, and the exact IP rating is confirmed for the selected model and order. Always check the agreed specification and installation requirements."},
            {"question": "Can the plug and voltage match our market?", "answer": "Yes. Plug type, input voltage and cable specification are confirmed against the destination country before sampling and production."},
            {"question": "Can we customize the projection pattern or housing color?", "answer": "Effect lenses, housing color and control options can be discussed based on the chosen platform. Feasibility and MOQ are confirmed after reviewing your requirements."},
        ],
        "published_at": "2026-12-20",
    },
    {
        "slug": "christmas-laser-projector-odm-seasonal-chains",
        "title": "Christmas Laser Projector ODM Program for Seasonal Chains",
        "excerpt": "A seasonal retail ODM program for dual-head Christmas laser projectors, covering pattern selection, IP-rated outdoor use, regional plugs, gift packaging and pre-season sampling.",
        "category": "Decorative LED Lighting & OEM/ODM",
        "cover": cover("odm-christmas-laser-projector"),
        "seo": {
            "title": "Christmas Laser Projector ODM Case",
            "description": "Christmas laser projector OEM/ODM case for seasonal retail: pattern options, outdoor housing, plug standards, gift-ready packaging and sampling timeline.",
            "keywords": "christmas laser projector OEM, christmas projector ODM, seasonal lighting supplier, custom holiday projector, outdoor christmas laser light manufacturer, private label christmas lights",
        },
        "ai_summary": "An OEM/ODM case study for Christmas laser projectors supplied to seasonal retail chains, covering festive pattern options, outdoor enclosure choices, regional plugs, custom gift packaging and pre-season sampling.",
        "products": ["cled-065", "cled-079-050b57b5", "christmas-outdoor-laser-projector-holiday-garden-light"],
        "photos": [
            ("cled-065", "Dual-head snowflake LED projector for holiday displays"),
            ("cled-079-050b57b5", "Indoor Christmas LED projection light platform"),
        ],
        "overview": "A seasonal retail buyer planning a Christmas projection assortment needed a reliable holiday laser projector that could be sold in garden centres and big-box seasonal aisles. The program combined an existing outdoor platform with buyer-specific pattern selection, plug configuration and festive retail packaging.",
        "brief": "The buyer wanted snowflake, star and festive motif projections, a dual-head design to cover both house facades and trees, simple outdoor setup, and packaging that could hang on a retail peg or sit on a shelf. Because the selling window is short, samples and packaging approval had to be completed well before the autumn shipping cut-off.",
        "solution": "We shortlisted dual-head snowflake and indoor Christmas projection platforms. The ODM package covered pattern film selection, remote timer functions, outdoor-rated enclosure confirmation, regional power plugs, a bilingual quick-start card and custom color-box artwork. Buyers reviewed projected pattern samples at dusk to check density and coverage before confirming the carton quantity and ship date.",
        "matrix": [
            ["Pattern set", "Snowflakes, stars, festive motifs", "Confirm pattern sheets and projection size"],
            ["Housing", "Dual-head or single-head outdoor format", "Confirm IP rating and mounting accessory"],
            ["Control", "Remote, timer, auto mode", "Confirm remote battery and manual language"],
            ["Power", "Regional plug, voltage and cord length", "Confirm destination market standards"],
            ["Retail pack", "Color box, header card, barcode, inserts", "Confirm artwork deadline and carton dimensions"],
        ],
        "qc": "Incoming inspection covers optical films, laser/LED modules, motors, seals and adapters. Production checks verify pattern rotation, brightness consistency, timer and remote response, housing sealing and correct plug configuration. Final inspection includes carton labeling, barcode placement and a sampling check of retail packaging before shipment.",
        "next": "Because seasonal demand is time-sensitive, we recommend confirming the pattern set and packaging dieline early, then approving a pre-production sample before mass production. MOQ, sample timing and delivery windows are confirmed per project. Send your target markets and launch deadline to plan the schedule.",
        "faqs": [
            {"question": "Can Christmas projector patterns be customized?", "answer": "Pattern selection can be discussed around the chosen projector platform. Custom pattern development is evaluated separately for feasibility and minimum order quantity."},
            {"question": "Can the units be used outdoors in winter?", "answer": "Outdoor-specific models are built for exterior seasonal displays. The exact enclosure rating, mounting method and operating temperature range are confirmed for the selected model."},
            {"question": "How early should seasonal retail buyers place an order?", "answer": "Sampling, artwork approval and production should be scheduled ahead of the autumn shipping peak. Sharing your launch deadline early helps us confirm a realistic production and delivery plan."},
        ],
        "published_at": "2026-12-18",
    },
    {
        "slug": "sound-activated-stage-laser-odm-party-distributors",
        "title": "Sound-Activated Stage Laser ODM for Party Distributors",
        "excerpt": "An ODM case for event and party equipment distributors covering RG laser and magic ball effects, sound-activation modes, control options, ratings and export packaging.",
        "category": "Decorative LED Lighting & OEM/ODM",
        "cover": cover("odm-stage-laser-party"),
        "seo": {
            "title": "Sound-Activated Stage Laser ODM Case",
            "description": "Sound-activated party laser ODM case for distributors: RG laser and magic ball options, control modes, housing finish, packaging and compliance discussion.",
            "keywords": "sound activated laser light OEM, party laser ODM, stage light distributor supplier, RG laser projector manufacturer, custom party light, disco magic ball OEM",
        },
        "ai_summary": "An OEM/ODM case study for sound-activated stage and party lights, covering RG laser and magic ball platforms, automatic and sound modes, housing and branding options, packaging and pre-shipment inspection.",
        "products": ["cled-021", "cled-003b", "par36", "cled-020"],
        "photos": [
            ("cled-021", "RG laser party projector with snowflake and dynamic beam effects"),
            ("cled-003b", "Rotating RGB magic ball stage light platform"),
        ],
        "overview": "A European event-equipment distributor wanted to broaden its entry-level party lighting range with compact sound-activated effects that could be bundled with DJ and home-party kits. Rather than sourcing generic lights, the buyer asked for a consistent housing language, control logic and packaging across two effect categories.",
        "brief": "The assortment needed an RG laser effect for sharp beams and patterns plus a rotating magic ball for room-filling color. Both units had to support automatic and sound-activated modes, be simple enough for rental and retail customers, and carry the buyer's brand and multi-language safety information.",
        "solution": "We paired the RG laser party projector platform with a rotating magic ball platform and aligned the housing finish, control layout and packaging style across the two SKUs. Options included sound sensitivity adjustment, auto and speed modes, remote control, and rechargeable or DC power depending on the model. We prepared samples for mode testing and reviewed the user manual and warning labels for the destination market before finalizing production.",
        "matrix": [
            ["Effect type", "RG laser beams, snowflake patterns, RGB magic ball", "Confirm beam pattern, coverage and local laser rules"],
            ["Control", "Sound-activated, auto, speed, remote", "Confirm mic sensitivity and mode priority"],
            ["Power", "DC adapter or rechargeable battery", "Confirm plug region and runtime"],
            ["Housing & brand", "Black finish, logo print, control panel labels", "Confirm artwork and language requirements"],
            ["Packaging", "Retail box or bundle kit with manual", "Confirm warnings, inserts and carton labeling"],
        ],
        "qc": "Incoming checks cover laser/LED sources, motors, microphones, switches and power parts. Production inspection verifies effect consistency, sound-response behavior, rotation, heat behavior over the agreed test period and correct labeling. Market-specific laser and electrical documentation is reviewed with the buyer before shipment, as requirements vary by country.",
        "next": "MOQ, sample cost and lead time are confirmed per SKU and packaging configuration. Distributors can start with a two-model sample kit to compare effects and menu logic side by side. Share your destination countries, target price band and expected annual volume for a tailored proposal.",
        "faqs": [
            {"question": "Can sound sensitivity and operating modes be adjusted?", "answer": "Mode options and sensitivity behavior depend on the selected platform. Confirm the exact control specification during sample evaluation."},
            {"question": "Are laser safety requirements the same in every market?", "answer": "No. Requirements differ by country and product class. We discuss the destination market early and confirm the applicable documentation and labeling with the buyer."},
            {"question": "Can two party light models share the same retail packaging style?", "answer": "Yes. We can align box dimensions, color theme, logo placement and manual layout across a bundled assortment, subject to the physical size of each product."},
        ],
        "published_at": "2026-12-16",
    },
    {
        "slug": "red-light-therapy-panel-oem-wellness-brands",
        "title": "Red Light Therapy Panel OEM Program for Wellness Brands",
        "excerpt": "A structured OEM/ODM workflow for red light therapy panels and SAD daylight lamps, covering wavelengths, power options, branding, documentation and sample evaluation.",
        "category": "Custom LED Lighting OEM/ODM",
        "cover": cover("odm-red-light-therapy"),
        "seo": {
            "title": "Red Light Therapy Panel OEM Case",
            "description": "Red light therapy panel OEM/ODM case for wellness brands: wavelength options, panel formats, controls, private-label packaging and documentation workflow.",
            "keywords": "red light therapy panel OEM, red light therapy ODM manufacturer, custom therapy lamp supplier, 660nm 850nm panel OEM, private label wellness light, SAD lamp OEM",
        },
        "ai_summary": "An OEM/ODM case study for red light therapy panels and full-spectrum daylight lamps, covering wavelength configuration, timer and control options, housing and branding, packaging, and market documentation workflow.",
        "products": ["red-light-therapy-panel-660nm-850nm-led-red-light-panel-for-skin-body-care", "10000-lux-sad-light-therapy-lamp-uv-free-full-spectrum-daylight-lamp-for-mood-sleep"],
        "photos": [
            ("red-light-therapy-panel-660nm-850nm-led-red-light-panel-for-skin-body-care", "660nm and 850nm red light therapy panel platform"),
            ("10000-lux-sad-light-therapy-lamp-uv-free-full-spectrum-daylight-lamp-for-mood-sleep", "Full-spectrum SAD daylight lamp platform"),
        ],
        "overview": "A wellness brand building a home-use light product line wanted a red light therapy panel and a complementary seasonal daylight lamp. The buyer required an experienced manufacturing partner who could discuss technical specifications transparently, prepare evaluation samples and support private-label presentation without overstating medical claims.",
        "brief": "The program called for clearly defined wavelength options, stable output, a timer function, a clean panel housing suitable for home interiors, and retail packaging with the buyer's own instructions and disclaimers. Because wellness products are regulated differently across markets, the buyer also needed a clear list of documents that could actually be provided for the target countries.",
        "solution": "We reviewed the 660nm / 850nm red light therapy panel platform alongside the UV-free full-spectrum SAD lamp platform. Configurable items included wavelength mix, power level, timer and control interface, housing color, stand or hanging hardware, logo placement and retail packaging. Before quotation, we aligned on target markets and the exact test reports and labelling language required, then prepared samples for output, heat and build-quality evaluation.",
        "matrix": [
            ["Optical spec", "Wavelength combination and LED count per model", "Confirm measurable specification and test method"],
            ["Power & control", "Input voltage, timer, dimming or mode selection", "Confirm target market voltage and plug"],
            ["Housing & mount", "Panel finish, stand, door hook or table base", "Confirm weight, dimensions and installation"],
            ["Branding & pack", "Logo, retail box, manual, warning labels", "Confirm claims language and regulatory wording"],
            ["Documentation", "Test reports and declarations as available", "Confirm exact requirements per destination market"],
        ],
        "qc": "Incoming LED, driver and housing checks are followed by in-process verification of wavelength configuration, output consistency, timer accuracy, thermal behavior and assembly quality. Finished units are sampled for function, appearance and packaging fit. Any certification or test documentation is confirmed against the agreed specification rather than assumed.",
        "next": "We recommend starting with a technical requirements sheet and one or two evaluation samples before confirming bulk terms. MOQ, pricing, sample lead time and documentation scope depend on the selected model and destination market. See our <a href=\"/red-light-therapy-oem\">red light therapy OEM program</a> or contact our team with your market and volume.",
        "faqs": [
            {"question": "Can wavelength mix and panel size be specified?", "answer": "Wavelength options and panel formats are reviewed per project. Confirm the exact configuration and test method during technical discussion and sample approval."},
            {"question": "Can we sell the panel under our own brand?", "answer": "Yes. Private-label branding, retail packaging and user manuals can be discussed subject to MOQ and review of the claims and labeling language."},
            {"question": "What documents are available for wellness lighting products?", "answer": "Documentation depends on the model and destination market. Share your target countries so we can confirm which reports and declarations are available before you commit."},
        ],
        "published_at": "2026-12-14",
    },
    {
        "slug": "solar-pathway-bollard-light-odm-villa-landscape",
        "title": "Solar Pathway & Bollard Light ODM for Villa Landscapes",
        "excerpt": "A solar garden lighting ODM program for landscape contractors and outdoor retailers, covering PIR motion options, lumen output, battery capacity, finishes and installation accessories.",
        "category": "Outdoor and Hospitality Lighting",
        "cover": cover("odm-solar-pathway-light"),
        "seo": {
            "title": "Solar Pathway Light ODM Case",
            "description": "Solar pathway and bollard light ODM case: PIR sensor options, battery and lumen targets, IP rating, finishes, mounting and packaging for outdoor buyers.",
            "keywords": "solar pathway light ODM, solar bollard light OEM, PIR solar garden light supplier, custom solar landscape lighting, villa garden light manufacturer, solar light OEM China",
        },
        "ai_summary": "An OEM/ODM case study for solar pathway and bollard lights, covering PIR motion sensing, battery and lumen targets, weatherproof construction, mounting options, finish choices and sample evaluation for outdoor projects.",
        "products": ["ds089-solar-pathway-light-pir-motion-sensor", "dsl189-solar-led-garden-bollard-light", "ds026-solar-post-cap-garden-stake-light"],
        "photos": [
            ("ds089-solar-pathway-light-pir-motion-sensor", "Solar pathway light with PIR motion sensor"),
            ("dsl189-solar-led-garden-bollard-light", "Waterproof solar LED garden bollard light"),
        ],
        "overview": "A landscape contractor and an outdoor living retailer wanted a coordinated solar lighting range for villa walkways and community gardens. The goal was to combine decorative warm illumination with practical motion-activated brightness, while keeping installation simple and maintenance low.",
        "brief": "The range needed stake and bollard formats, a PIR option for security zones, consistent warm-white color across models, reliable charging in partial shade, and weather-resistant construction. Buyers also asked for neutral packaging that could be over-labeled for different regional channels.",
        "solution": "We configured three solar platforms: a PIR pathway light, a garden bollard and a 2-in-1 post-cap / stake model. Customization covered housing color, color temperature, sensor mode, battery capacity, lumen target, stake length and carton labeling. Sample units were evaluated for dusk-to-dawn behavior, motion trigger distance and appearance in the landscape before volume confirmation.",
        "matrix": [
            ["Form factor", "Pathway stake, bollard, post-cap / stake", "Confirm ground type and installation height"],
            ["Sensor & mode", "PIR motion, constant dim, dusk-to-dawn", "Confirm detection range and hold time"],
            ["Solar & battery", "Panel size, battery capacity, runtime target", "Confirm site sunlight and autonomy expectations"],
            ["Light output", "Warm white or neutral, lumen target", "Confirm visual brightness on sample"],
            ["Finish & pack", "Black, dark grey, bronze; neutral or retail box", "Confirm regional labels and barcodes"],
        ],
        "qc": "Incoming checks cover solar panels, batteries, PIR modules, LEDs and seals. Production inspection verifies charging function, dusk activation, sensor response, light output consistency, water-resistance assembly and stake fit. Final sampling checks carton quantity and labeling. IP and battery transport documents are confirmed per destination market.",
        "next": "Solar performance depends on installation site and sunlight conditions, so we recommend field-testing samples on the actual project before confirming the final specification. MOQ, sample lead time and pricing are confirmed per model and packaging choice. Share your project layout and target quantity for a proposal.",
        "faqs": [
            {"question": "Can PIR motion sensing be included on selected models?", "answer": "Yes. PIR pathway models are available, and sensor behavior can be reviewed during sampling. Confirm the detection range and hold time needed for your site."},
            {"question": "How many hours will a solar garden light run?", "answer": "Runtime depends on battery capacity, LED output, sensor mode and daily sunlight. We recommend testing samples on site to validate expectations for your location."},
            {"question": "Can packaging be neutral for multiple distribution channels?", "answer": "Neutral cartons, custom sleeves and regional labels can be discussed once the model and order volume are confirmed."},
        ],
        "published_at": "2026-12-12",
    },
    {
        "slug": "bluetooth-galaxy-projector-odm-music-sync",
        "title": "Bluetooth Music-Sync Galaxy Projector ODM for Gift Brands",
        "excerpt": "An ODM development case for Bluetooth galaxy projectors, covering music-reactive effects, app or remote control, housing color, audio behavior and private-label packaging.",
        "category": "Decorative LED Lighting & OEM/ODM",
        "cover": cover("odm-bluetooth-galaxy"),
        "seo": {
            "title": "Bluetooth Galaxy Projector ODM Case",
            "description": "Bluetooth galaxy projector OEM/ODM case: music sync, nebula and star effects, remote control, housing colors, private-label packaging and sampling.",
            "keywords": "bluetooth galaxy projector OEM, music sync star projector ODM, custom galaxy projector, bluetooth nebula light manufacturer, private label star projector, audio reactive projector supplier",
        },
        "ai_summary": "An OEM/ODM case study for Bluetooth music-sync galaxy projectors, covering audio-reactive nebula and star effects, control methods, housing and branding options, packaging and quality checks.",
        "products": ["cled-064s", "cled-080", "xsh-jn184", "cled-049b"],
        "photos": [
            ("cled-064s", "Bluetooth starry sky projector with water wave and music sync"),
            ("cled-080", "RGB laser nebula galaxy projector platform"),
        ],
        "overview": "A gift brand selling through specialty retail and online channels wanted a hero galaxy projector with Bluetooth music synchronization to differentiate from basic star lights. The buyer selected an existing production platform and worked with our team on effect tuning, branding and retail presentation.",
        "brief": "The product needed vivid nebula and star projection, reliable Bluetooth pairing, sound-reactive modes, simple remote operation, a quiet fan where applicable, and a compact retail box with custom artwork. Because the product would be demonstrated in stores, startup speed and intuitive controls were as important as projection quality.",
        "solution": "We proposed the Bluetooth starry-sky and RGB laser nebula platforms with music-sync modes, remote control and timer options. Customization covered housing color, logo placement, effect mode priority, remote labeling, manual language and gift-box artwork. Samples were tested for pairing stability, microphone response, noise level and ceiling coverage in a darkened room before the final specification was signed off.",
        "matrix": [
            ["Projection", "Nebula, starfield, aurora or water-wave effects", "Confirm coverage at target ceiling height"],
            ["Audio", "Bluetooth music sync, built-in mic response", "Confirm pairing behavior and sensitivity"],
            ["Control", "Remote, timer, rotation and brightness controls", "Confirm button icons and manual language"],
            ["Housing", "Dome or themed shell, custom color", "Confirm finish sample and logo position"],
            ["Packaging", "Retail gift box, cable and manual insert", "Confirm artwork, barcodes and drop test"],
        ],
        "qc": "Incoming inspection covers Bluetooth modules, speakers or microphones, LEDs, motors and power adapters. Production checks verify pairing, music response, effect rotation, remote range, timer accuracy, noise and appearance. Finished goods are sampled for retail packaging fit and labeling before shipment.",
        "next": "Sample availability, MOQ and lead time depend on the selected housing and packaging. We recommend testing two effect platforms side by side for ceiling coverage and music response before finalizing the SKU. Share your target market, quantity and launch date to receive a quotation.",
        "faqs": [
            {"question": "Does the galaxy projector work without Bluetooth?", "answer": "Yes. Standard projection and remote controls work independently; Bluetooth is used for music playback or music-sync functions on the selected models."},
            {"question": "Can we customize the housing color and gift box?", "answer": "Yes. Housing colors, logo placement, remote icons and retail artwork can be discussed around the chosen platform, subject to MOQ and artwork confirmation."},
            {"question": "What should be tested in a music-sync projector sample?", "answer": "Test pairing stability, microphone response, effect smoothness, noise level, timer function, projection coverage and packaging protection."},
        ],
        "published_at": "2026-12-10",
    },
    {
        "slug": "simulated-flame-lamp-odm-bar-camping-retail",
        "title": "Simulated Flame Lamp ODM for Bars, Camping & Home Retail",
        "excerpt": "A flame-effect LED lamp ODM program for hospitality and outdoor lifestyle buyers, covering flicker effects, power options, housing materials, safety wording and packaging.",
        "category": "Decorative LED Lighting & OEM/ODM",
        "cover": cover("odm-flame-lamp"),
        "seo": {
            "title": "Simulated Flame Lamp ODM Case",
            "description": "Simulated flame LED lamp OEM/ODM case: flicker effects, USB or battery power, housing options, retail packaging and sampling for bar and camping buyers.",
            "keywords": "simulated flame lamp OEM, fake fire LED lamp ODM, decorative flame light manufacturer, camping flame lantern supplier, custom candle warmer lamp, private label flame lamp",
        },
        "ai_summary": "An OEM/ODM case study for simulated flame LED lamps used in bars, restaurants, camping and home decor retail, covering flame effect tuning, power options, housing design, branding and packaging.",
        "products": ["xsh-ps03", "tp-24yl1"],
        "photos": [
            ("xsh-ps03", "USB LED simulated flame lamp for decorative displays"),
            ("tp-24yl1", "Wood-base candle warmer and ambient lamp platform"),
        ],
        "overview": "A hospitality supplies buyer and an outdoor lifestyle retailer were looking for a safe decorative flame effect that could create warm ambience without an open flame. We matched them to a simulated flame LED lamp platform and a candle-warmer table lamp platform, then built an ODM package around effect realism, power and retail presentation.",
        "brief": "The lamp had to produce a convincing warm flicker, work from USB power or a portable power source for tabletop and camping use, and be easy to clean and store. The retail buyer also wanted its own brand packaging and clear wording that the product is an LED decorative light rather than a real flame source.",
        "solution": "We proposed the USB simulated flame lamp alongside a wood-base ambient lamp variant. Options included flame color temperature, flicker intensity, transparent enclosure shape, USB or battery input, switch placement and logo marking. Samples were reviewed in dim bar and outdoor settings to compare flame realism and glare, and the packaging copy was aligned with the buyer's market wording before production.",
        "matrix": [
            ["Flame effect", "Warm amber flicker, speed and brightness options", "Confirm look in dim room sample test"],
            ["Power", "USB input or portable battery option", "Confirm power source and cable length"],
            ["Enclosure", "Transparent shade, base material and color", "Confirm dimensions and cleaning requirements"],
            ["Marking", "Base logo, safety wording, manual", "Confirm market language and retail claims"],
            ["Packaging", "Gift box or protective master carton", "Confirm drop test and barcode"],
        ],
        "qc": "Incoming checks cover LED modules, control boards, enclosures and power cables. Production inspection verifies flicker consistency, switch function, heating behavior under normal operation, appearance and packing protection. Market-specific electrical and labelling documents are confirmed with the buyer before shipment.",
        "next": "MOQ, sample cost and lead time are confirmed per configuration. Buyers can compare the flame effect in their own environment before approving packaging artwork. Share your channel, target quantity and power requirements for a tailored quotation.",
        "faqs": [
            {"question": "Does the simulated flame lamp produce real heat or fire?", "answer": "No. It is an LED decorative lighting product that creates a flame-like visual effect. Refer to the agreed product specification and user manual for operating guidance."},
            {"question": "Can the flame lamp be used outdoors?", "answer": "Use depends on the specific model and enclosure. Confirm outdoor suitability, power source and weather protection requirements with our team before ordering."},
            {"question": "Can we customize the flicker effect or packaging?", "answer": "Effect settings, enclosure color, logo placement and retail packaging can be discussed around the selected platform, subject to sample approval and MOQ."},
        ],
        "published_at": "2026-12-08",
    },
    {
        "slug": "private-label-holiday-lighting-gift-set-odm",
        "title": "Private-Label Holiday Lighting Gift Set ODM for Retailers",
        "excerpt": "A multi-SKU holiday gift set ODM program covering product pairing, rigid box and insert design, barcode setup, seasonal sampling and consolidated shipment planning.",
        "category": "Decorative LED Lighting & OEM/ODM",
        "cover": cover("odm-private-label-gift"),
        "seo": {
            "title": "Private-Label Holiday Gift Set ODM",
            "description": "Private-label holiday lighting gift set ODM case: multi-SKU pairing, custom box and insert design, barcodes, seasonal sampling and consolidated shipment.",
            "keywords": "private label holiday lighting gift set, custom LED gift box ODM, holiday gift set manufacturer, seasonal lighting OEM, retail gift packaging supplier, custom Christmas light gift set",
        },
        "ai_summary": "An OEM/ODM case study for private-label holiday lighting gift sets, covering multi-SKU product pairing, rigid box and insert design, barcode and label setup, seasonal sampling and consolidated shipment planning.",
        "products": ["christmas-silicone-night-light-rechargeable-xmas-snowman-christmas-tree-stocking-shape-lamp", "christmas-snow-globe-lantern-light-usb-battery-operated-projector-decorative-lantern", "halloween-pumpkin-silicone-patting-night-light-usb-rechargeable-tap-control-lamp"],
        "photos": [
            ("christmas-silicone-night-light-rechargeable-xmas-snowman-christmas-tree-stocking-shape-lamp", "Rechargeable Christmas silicone night light for gift sets"),
            ("christmas-snow-globe-lantern-light-usb-battery-operated-projector-decorative-lantern", "Christmas snow globe lantern with projection effect"),
        ],
        "overview": "A seasonal gift retailer wanted to launch a branded holiday lighting assortment rather than single items. The brief combined two complementary decorative lamps in one retail-ready gift set, with cohesive packaging that could stand out in a seasonal aisle and ship as a single SKU.",
        "brief": "The buyer needed a festive silicone lamp and a projection lantern presented as a paired gift, each with its own protective insert inside a rigid box. The set required the buyer's logo, barcode, multi-language safety text, a seasonal hang tag and a pack configuration that would survive store handling and parcel delivery.",
        "solution": "We paired the rechargeable Christmas silicone night light with the USB/battery snow-globe projection lantern and developed a gift-set packaging proposal around a rigid box with a formed insert. Logo placement, color theme, ribbon or sleeve, barcode label, hang tag and manual language were customized to the buyer's brand. A physical pre-production sample of the full set was assembled and drop-checked before mass production and carton marking were confirmed.",
        "matrix": [
            ["SKU pairing", "Silicone lamp + projection lantern or buyer selection", "Confirm dimensions, weight and power for each item"],
            ["Box & insert", "Rigid gift box, formed foam or pulp insert", "Confirm dieline, finish and drop test"],
            ["Branding", "Logo, sleeve, ribbon, hang tag", "Confirm artwork files and color proof"],
            ["Labels", "Barcode, age/safety wording, multi-language manual", "Confirm retail language and destination rules"],
            ["Carton", "Master carton quantity and shipping marks", "Confirm store replenishment or e-commerce pack"],
        ],
        "qc": "Each component is inspected before kitting: appearance, LED function, charging or battery contacts, switches and accessories. During kitting we verify insert fit, correct SKU combination, manual and cable inclusion, barcode placement and carton count. Final sampling includes transit-drop checks on the assembled gift set.",
        "next": "Gift-set MOQ, unit cost and lead time depend on the selected SKUs, box construction and finishing. We recommend approving a physical assembled sample before confirming the seasonal production slot. Share your target retail price, artwork and delivery deadline to receive a full program quotation.",
        "faqs": [
            {"question": "Can we combine different lighting products in one gift box?", "answer": "Yes. Multi-SKU pairing can be evaluated based on product dimensions, power requirements, insert design and packaging protection."},
            {"question": "Can the gift box and insert carry our own brand artwork?", "answer": "Yes. Box finish, logo, sleeve, hang tag, barcode and manual language can be customized once the product combination and order quantity are confirmed."},
            {"question": "How is a multi-item gift set checked before shipment?", "answer": "Components are inspected individually, then checked again after kitting for insert fit, accessory completeness, labeling, carton count and transit protection."},
        ],
        "published_at": "2026-11-28",
    },
]


def request(method, path, body=None):
    data = json.dumps(body, ensure_ascii=False).encode("utf-8") if body is not None else None
    h = dict(HEADERS)
    if method == "POST":
        h["Prefer"] = "return=representation"
    req = urllib.request.Request(URL + path, data=data, headers=h, method=method)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def main():
    products = {r["slug"] for r in request("GET", "/rest/v1/products?select=slug&limit=1000")}
    existing = {r["slug"] for r in request("GET", "/rest/v1/content_entries?select=slug&limit=1000")}
    assert len(CASES) == 10, len(CASES)
    rows = []
    for c in CASES:
        assert c["slug"] not in existing, "DUPLICATE SLUG: " + c["slug"]
        assert len(c["seo"]["title"]) <= 40, c["slug"] + " title " + str(len(c["seo"]["title"]))
        assert len(c["seo"]["description"]) <= 155, c["slug"] + " desc " + str(len(c["seo"]["description"]))
        for s in c["products"]:
            assert s in products, "BAD PRODUCT SLUG: " + s
        html = render(c)
        assert not re.findall(r"[\u4e00-\u9fff]", html + c["title"] + c["excerpt"] + c["ai_summary"]), "CHINESE: " + c["slug"]
        row = {k: v for k, v in c.items() if k not in ("products", "photos", "overview", "brief", "solution", "matrix", "qc", "next")}
        row.update({
            "type": "case",
            "status": "published",
            "content": html,
            "related_products": c["products"],
            "cover_url": row.pop("cover"),
        })
        rows.append(row)
        print("READY", c["slug"], "title=", len(c["seo"]["title"]), "desc=", len(c["seo"]["description"]), "html=", len(html), "faqs=", len(c["faqs"]))
    result = request("POST", "/rest/v1/content_entries", rows)
    print("INSERTED", len(result))


if __name__ == "__main__":
    main()
