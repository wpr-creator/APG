    <section class="view" id="foundations" data-view="foundations" hidden>
      <div class="page-intro foundations-intro">

        <h1>The civic <em>library.</em></h1>
        <p>The texts and decisions behind the course. Choose a collection, then open the reading you need.</p>
      </div>
      <div class="foundation-tabs" role="tablist" aria-label="Library collections">
        <button type="button" role="tab" aria-selected="true" aria-controls="foundation-documents" data-foundation-tab="documents">DOCUMENTS</button>
        <button type="button" role="tab" aria-selected="false" aria-controls="foundation-cases" data-foundation-tab="cases">REQUIRED CASES</button>
        <button type="button" role="tab" aria-selected="false" aria-controls="foundation-amendments" data-foundation-tab="amendments">AMENDMENTS</button>
      </div>

      <section class="foundation-panel" id="foundation-documents" role="tabpanel">
        <div class="tool-heading"><div><h2>Foundational documents</h2></div></div>
        <div class="document-grid" id="document-grid"></div>
      </section>

      <section class="foundation-panel" id="foundation-cases" role="tabpanel" hidden>
        <div class="tool-heading"><div><h2>Required Supreme Court cases</h2></div></div>
        <div class="case-foundation-grid" id="foundation-case-grid"></div>
      </section>

      <section class="foundation-panel" id="foundation-amendments" role="tabpanel" hidden>
        <div class="tool-heading"><div><h2>Constitutional amendments</h2></div></div>

        <div class="amendment-filters" id="amendment-filters" aria-label="Filter amendments"></div>
        <p id="amendment-status" role="status"></p>
        <div class="amendment-grid" id="amendment-grid"></div>
      </section>
    </section>
