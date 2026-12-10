/* WJR rates: used by admin.html (Rates and prices) to read and write the price files
   and to keep every price written on the website pages in step with them.

   The prices live in two files that the website reads:
     js/fares.js    taxi fares, taxi charges and tour prices
     js/rentals.js  rental rates (daily and weekly) for each car
   Prices written in the page text (FAQ answers, tour price boxes, car cards, page titles,
   search descriptions and the airport fare table) are found by the sentences around them
   and updated when Wayne publishes. If a sentence has been reworded in the editor so it
   no longer matches, that sentence is left as it is. */
(function (root) {
  var HEADER = '/* WJR Taxi Tours & Auto Rentals: taxi fares, charges and tour prices.\n\n' +
    '   Wayne changes these on the admin page (admin.html > Rates and prices), which\n' +
    '   rewrites this file and the prices written on the website pages.\n\n' +
    '   fees     airport            EC$ added when a taxi trip starts at MBIA airport\n' +
    '            extraPassenger     EC$ for each passenger above passengersIncluded\n' +
    '            stop               EC$ for each stop on the way\n' +
    '   tours    half / full        half day (4 hours) and whole day (7 hours), for 1 to 2 people\n' +
    '            extra              each additional person\n' +
    '   origins  the six pickup areas, in column order\n' +
    '   rows     [destination, parish, fares], one fare per pickup area:\n' +
    '              [EC$, US$]  the fare for 1 to 2 passengers\n' +
    '              0           destination is in that same area\n' +
    '              null        no rate listed (shown as "Ask for the rate")\n' +
    '   Keep the format (double quotes, no comments inside the braces): the admin page reads it. */\n';

  var DEFAULTS = { fees: { airport: 10, extraPassenger: 10, passengersIncluded: 2, stop: 20 },
    tours: { half: { ec: 370, us: 140 }, full: { ec: 650, us: 245 }, extra: { ec: 26, us: 10 } } };

  // US$ for an EC$ amount, as on WJR's rate list: EC$60 = US$25, otherwise 40%
  function usFor(ec) { return ec === 60 ? 25 : Math.round(ec * 0.4); }

  // Run a price file with a stand-in window and return what it sets.
  function run(src, name) {
    var w = {}; new Function('window', src)(w);
    if (!w[name]) throw new Error('Could not read ' + name);
    return w[name];
  }
  function readFares(src) {
    var f = run(src, 'WJR_FARES');
    return { updated: f.updated || '', fees: Object.assign({}, DEFAULTS.fees, f.fees || {}),
      tours: JSON.parse(JSON.stringify(f.tours || DEFAULTS.tours)), origins: f.origins.slice(), rows: JSON.parse(JSON.stringify(f.rows)) };
  }
  function readRentals(src) { return run(src, 'WJR_RENTALS'); }

  function faresFile(d) {
    var J = JSON.stringify;
    return HEADER + 'window.WJR_FARES = {\n' +
      '  "updated": ' + J(d.updated) + ',\n' +
      '  "fees": ' + J(d.fees) + ',\n' +
      '  "tours": ' + J(d.tours) + ',\n' +
      '  "origins": ' + J(d.origins) + ',\n' +
      '  "rows": [\n' + d.rows.map(function (r) { return '    ' + J(r); }).join(',\n') + '\n  ]\n};\n';
  }

  // Change only the daily and weekly numbers of each car line in js/rentals.js.
  function patchRentals(src, cars) {
    cars.forEach(function (c) {
      var re = new RegExp('(\\{\\s*id:\\s*"' + c.id + '"[^}]*?daily:\\s*)\\d+(\\s*,\\s*weekly:\\s*)\\d+');
      if (!re.test(src)) throw new Error('Could not find the ' + c.name + ' in the rentals file.');
      src = src.replace(re, '$1' + c.daily + '$2' + c.weekly);
    });
    return src;
  }

  function rowOf(d, name) { for (var i = 0; i < d.rows.length; i++) if (d.rows[i][0] === name) return d.rows[i]; return null; }
  function fromAirport(d, name) {            // fare from MBIA airport, with the airport pickup charge
    var r = rowOf(d, name), f = r && r[2][4];
    if (!f || !f[0]) return null;
    var ec = f[0] + d.fees.airport; return { ec: ec, us: d.fees.airport ? usFor(ec) : f[1] };
  }
  function attr(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }
  function escH(s) { return String(s).replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  // The airport fare table on grenada-airport-taxi/: one row per destination, grouped by parish.
  function airportTable(d) {
    var h = '', parish = null;
    d.rows.forEach(function (r) {
      if (r[1] !== parish) { parish = r[1]; h += '<tr class="parish"><th colspan="3" scope="colgroup">' + escH(parish) + '</th></tr>'; }
      var q = fromAirport(d, r[0]);
      h += '<tr><th scope="row">' + escH(r[0]) + '</th>' + (q ? '<td class="num">EC$' + q.ec + '</td><td class="num">US$' + q.us + '</td>' : '<td class="num ask" colspan="2">Ask for the rate</td>') + '</tr>';
    });
    return h;
  }

  // Lowest and highest prices, for the "priceRange" search-engine line.
  function range(d, cars) {
    var lo = Infinity, hi = 0;
    d.rows.forEach(function (r) { r[2].forEach(function (f) { if (f && f[0]) { lo = Math.min(lo, f[0]); hi = Math.max(hi, f[0]); } }); });
    hi = Math.max(hi, d.tours.half.ec, d.tours.full.ec);
    cars.forEach(function (c) { lo = Math.min(lo, c.weekly, c.daily); hi = Math.max(hi, c.daily); });
    return [lo, hi];
  }

  var APOS = "(?:'|&#x27;|&#39;)";
  // Put the current prices into a page's HTML. Returns the new HTML.
  // renames: { old destination name: new name }, so buttons and cards that open the booking bar
  // with a destination (data-dest, data-taxi-to) follow a renamed destination.
  function syncPage(src, d, cars, renames) {
    var T = d.tours, fee = d.fees, minDaily = Math.min.apply(null, cars.map(function (c) { return c.daily; }));
    var anse = fromAirport(d, 'Umbrellas'), town = fromAirport(d, "St. George's"), pr = range(d, cars);
    function two(re, p) { if (p) src = src.replace(re, function (m, a, b) { return a + p.ec + b + p.us; }); }
    function one(re, v) { if (v !== null && v !== undefined) src = src.replace(re, function (m, a, b) { return a + v + (typeof b === 'string' ? b : ''); }); }

    // Tours
    two(/(half-day tour \(4 hours\) is EC\$)\d+( \/ US\$)\d+/gi, T.half);
    two(/(whole-day tour \(7 hours\) is EC\$)\d+( \/ US\$)\d+/gi, T.full);
    two(/(Half day EC\$)\d+( \/ US\$)\d+/g, T.half);
    two(/(Half day \(4 hours\): EC\$)\d+( \/ US\$)\d+/g, T.half);
    two(/(Whole day \(7 hours\): EC\$)\d+( \/ US\$)\d+/g, T.full);
    two(/(<b>Half day<\/b><span>4 hours<\/span><strong>EC\$)\d+( <em>\/ US\$)\d+/g, T.half);
    two(/(<b>Whole day<\/b><span>7 hours<\/span><strong>EC\$)\d+( <em>\/ US\$)\d+/g, T.full);
    two(/(Each additional person(?: is|:) EC\$)\d+( \/ US\$)\d+/g, T.extra);

    // Car rentals
    cars.forEach(function (c) {
      var opt = c.option.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), nm = c.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // Home page car card: the two rate boxes, then the "See availability" button for this car
      src = src.replace(new RegExp('(<div class="rates"><div><b>EC\\$)\\d+(</b><span>per day</span><small>1 to 6 days</small></div><div><b>EC\\$)\\d+(</b>(?:(?!<div class="rates">)[\\s\\S]){0,400}?data-cal="' + opt + '")', 'g'),
        function (m, a, b, z) { return a + c.daily + b + c.weekly + z; });
      // Car rental page: the car's heading, then its two rate lines
      src = src.replace(new RegExp('(' + nm + '(?:(?!per day for 1 to 6 days)[\\s\\S]){0,900}?EC\\$)\\d+( per day for 1 to 6 days(?:(?!EC\\$)[\\s\\S]){0,120}EC\\$)\\d+( per day for 7 days or more)', 'g'),
        function (m, a, b, z) { return a + c.daily + b + c.weekly + z; });
    });
    one(/((?:[Ff]rom|start at) EC\$)\d+/g, minDaily);

    // Taxi
    two(/(Siesta and the Umbrellas area, the fare is EC\$)\d+( \/ US\$)\d+/g, anse);
    if (anse) one(/(EC\$)\d+( to Grand Anse)/g, anse.ec);
    two(new RegExp('(From MBIA to St\\. George' + APOS + 's the fare is EC\\$)\\d+( \\/ US\\$)\\d+', 'g'), town);
    one(/(Each extra passenger is EC\$)\d+/g, fee.extraPassenger);
    one(/(Each passenger after the first two is EC\$)\d+/g, fee.extraPassenger);
    one(/(The fare is EC\$)\d+( less, because the airport pickup)/g, fee.airport);
    src = src.replace(/("priceRange": "EC\$)\d+( to EC\$)\d+/g, function (m, a, b) { return a + pr[0] + b + pr[1]; });
    src = src.replace(/(<table class="rate-table">[\s\S]*?<tbody>)[\s\S]*?(<\/tbody>)/, function (m, a, b) { return a + airportTable(d) + b; });

    // Destinations: how many have a set rate, and links to renamed ones
    var count = d.rows.filter(function (r) { return r[2].some(function (f) { return f && f[0]; }); }).length;
    one(/(<b id="destCount">)\d+(<\/b>)/g, count);
    one(/(to )\d+( destinations across Grenada)/g, count);
    Object.keys(renames || {}).forEach(function (old) {
      var to = attr(renames[old]);
      [old, attr(old), escH(old)].forEach(function (n) {
        src = src.split('data-dest="' + n + '"').join('data-dest="' + to + '"').split('data-taxi-to="' + n + '"').join('data-taxi-to="' + to + '"');
      });
    });
    return src;
  }

  root.WJRRates = { usFor: usFor, readFares: readFares, readRentals: readRentals, faresFile: faresFile, patchRentals: patchRentals, syncPage: syncPage, airportTable: airportTable };
})(typeof window !== 'undefined' ? window : globalThis);
