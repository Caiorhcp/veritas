# Location pages

## Which pages to create

| Business shape | Pages |
|---|---|
| One storefront, one city | Home targets "service + city"; a contact/location section with full NAP, map link and hours. No extra city pages unless the business really serves those cities. |
| Several storefronts | One page per storefront (`/locations/<city>-<neighborhood>`), plus a locations index linking to all. |
| Service-area business (goes to the customer) | One page per real service area the business covers, each with facts only true there (response times, coverage limits, local jobs done, local regulations). No street address shown if the GBP hides it. |
| Storefront that also serves customers at their address (hybrid: e.g. home sample collection) | One page per storefront (address shown) that names the areas it serves; a separate area page only where it passes the unique-content test below. In GBP: address visible plus service areas. |
| Storefronts + services that differ by location | Location page lists only the services that location offers and links to each service page; service pages list the locations that offer them. |

## The unique-content test

Before you create or keep a location/city page, it must pass all three:

1. **Real presence**: the business has a location there or actually serves customers there.
2. **Specific facts**: at least four facts on the page are true only for this place. Examples: address and how to get there (parking, public transport, landmarks), hours that differ, staff or practitioners at that location, services or equipment available only there, local photos of the actual premises, coverage map or neighborhoods served, local phone/WhatsApp, local FAQs ("Do you collect samples at home in <city>?"), accessibility details.
3. **Swap test**: replace the city name with another city. If the page still reads as true, it fails; it is a template with a variable, which Google's spam policies describe as doorway abuse ([spam policies](https://developers.google.com/search/docs/essentials/spam-policies)).

A city/area page that fails: merge it into a parent page (301), or keep it out of the sitemap with `noindex` until real content exists, and report it to the human. A real storefront's page is never noindexed for being thin; it stays indexable while the human supplies the facts. Never generate filler to pass the test.

## Page anatomy (top to bottom)

1. **H1**: service + place, in the words people search (`Clinical laboratory in Campinas — Cambuí`).
2. **Intro (2–3 sentences)**: what this location offers and who it serves. First sentence answers the query.
3. **NAP block**: name, full address, `tel:` link, hours (with holiday notes), "Get directions" link to the GBP/Maps URL for this location.
4. **Services at this location**: list with links to service pages.
5. **Local specifics**: the facts from the unique-content test.
6. **Photos** of the actual location with descriptive alt text.
7. **Local FAQ**: 3–6 real questions (from staff, call logs, GBP Q&A). Treat it as content for people: Google stopped showing FAQ rich results in May 2026 (see the [Search Central changelog](https://developers.google.com/search/updates)), so FAQPage markup is not a ranking or display tactic.
8. **Nearby locations**: links to the two or three closest other locations.
9. **JSON-LD** for this location only (template in `templates/structured-data.md`).

## Medical and regulated businesses

- Use the most specific **LocalBusiness** subtype on schema.org: `MedicalClinic`, `Dentist`, `Pharmacy`, `Physician`, or `MedicalBusiness` when nothing narrower fits (a clinical lab usually lands here). Some medical types, such as `DiagnosticLab`, are `MedicalOrganization` subtypes, not LocalBusiness. Google accepts an array of types; add a non-LocalBusiness type only as a second element (`["MedicalBusiness", "DiagnosticLab"]`), and only after the Rich Results Test still detects the local business on a deployed URL. Otherwise ship the single LocalBusiness subtype.
- Do not publish health claims you cannot source. Preparation instructions for exams, if any, come from the business, verbatim.
- Individual practitioners may have their own GBP under Google's rules for practitioners; their pages on the site link to the location where they attend.

## Internal linking pattern

```
Home ─┬─ Locations index ─┬─ Location A ─┬─ Service 1
      │                   │              └─ Service 2
      │                   └─ Location B ── Service 1
      └─ Service 1 ─┬─ Location A
                    └─ Location B
```

Anchors describe the destination: "Lab in Cambuí, Campinas", not "see more".
