    <section class="view" id="words" data-view="words" hidden>
      <div class="page-intro">
        <p class="eyebrow">THE COURSE LIBRARY</p><h1>The course <em>glossary.</em></h1>

      </div>
      <div class="glossary-tools">
        <label for="glossary-search">Find a term</label>
        <input id="glossary-search" type="search" inputmode="search" autocomplete="off" placeholder="Search a term or definition">
        <div class="glossary-filters" id="glossary-filters" aria-label="Filter glossary terms">
          <button type="button" aria-pressed="true" data-glossary-filter="all">ALL TERMS</button>
          <button type="button" aria-pressed="false" data-glossary-filter="gov-0">COURSE BASICS</button>
          <button type="button" aria-pressed="false" data-glossary-filter="gov-1">UNIT 1</button>
          <button type="button" aria-pressed="false" data-glossary-filter="gov-2">UNIT 2</button>
          <button type="button" aria-pressed="false" data-glossary-filter="gov-3">UNIT 3</button>
          <button type="button" aria-pressed="false" data-glossary-filter="gov-4">UNIT 4</button>
          <button type="button" aria-pressed="false" data-glossary-filter="gov-5">UNIT 5</button>
        </div>
        <div class="glossary-branch-filters" id="glossary-branch-filters" aria-label="Filter Unit 2 glossary by branch" hidden>
          <span>UNIT 2 BY BRANCH</span>
          <button type="button" aria-pressed="true" data-glossary-branch-filter="all">ALL UNIT 2</button>
          <button type="button" aria-pressed="false" data-glossary-branch-filter="congress">CONGRESS</button>
          <button type="button" aria-pressed="false" data-glossary-branch-filter="presidency">PRESIDENCY</button>
          <button type="button" aria-pressed="false" data-glossary-branch-filter="bureaucracy">BUREAUCRACY</button>
          <button type="button" aria-pressed="false" data-glossary-branch-filter="courts">FEDERAL COURTS</button>
          <button type="button" aria-pressed="false" data-glossary-branch-filter="interbranch">ACROSS BRANCHES</button>
        </div>
        <p id="glossary-status" class="glossary-status" role="status"></p>
      </div>
      <div class="word-grid" id="word-grid"></div>
    </section>
