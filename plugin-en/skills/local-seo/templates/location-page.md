# Location page: content brief and skeleton

Fill the brief with real facts before writing markup. Anything you do not know stays as `TODO(human): ...` and goes into the report.

## Brief (one per location)

```
Location: <name> — <neighborhood>, <city>
URL: /locations/<slug>
Primary query: <from keyword map>        Secondary: <2–4>
NAP: <name> | <street, number, suite> | <postal code> | <city/region> | <phone>
Hours: <regular> | Holidays: <notes>
Services offered HERE: <list; link targets>
Local specifics (≥ 4, each true only here):
  1. <how to get there / parking / transit / landmark>
  2. <team or practitioners at this location>
  3. <service, equipment or hours unique to this location>
  4. <neighborhoods or towns served from here>
  5. <accessibility details>
Photos available: <exterior, interior, team> (real, with permission)
Local FAQ (from staff / calls / GBP questions): <3–6 questions with answers from the business>
Nearby locations to link: <2–3>
Swap test passed? <yes/no — if no, do not publish>
```

## Skeleton (semantic HTML; adapt to the project's components)

Translate headings and labels into the site's language, and convert to the project's syntax (in JSX, `<br />` and `className`).

```html
<main>
  <nav aria-label="Breadcrumb"><!-- Home › Locations › <City> --></nav>

  <h1><Service/category> in <Neighborhood>, <City></h1>
  <p><!-- 2–3 sentences: what this location offers and for whom; answers the primary query --></p>

  <section aria-labelledby="contact">
    <h2 id="contact">Address, hours and contact</h2>
    <address>
      <strong><Name></strong><br><Street, number, suite><br><Postal code> <City> – <Region>
    </address>
    <p><a href="tel:+55...">+55 ...</a></p>
    <table><!-- hours --></table>
    <a href="<Google Maps URL of this location>">Get directions</a>
  </section>

  <section aria-labelledby="services">
    <h2 id="services">Services at this location</h2>
    <ul><!-- links to service pages --></ul>
  </section>

  <section aria-labelledby="local">
    <h2 id="local">Getting here and what to expect</h2>
    <!-- the local specifics; photos with descriptive alt text -->
  </section>

  <section aria-labelledby="faq">
    <h2 id="faq">Questions about the <Neighborhood> location</h2>
    <!-- real Q&A -->
  </section>

  <section aria-labelledby="nearby">
    <h2 id="nearby">Other locations nearby</h2>
    <ul><!-- 2–3 links with descriptive anchors --></ul>
  </section>
</main>
```

The NAP text in `<address>` and the JSON-LD come from the same data object.
