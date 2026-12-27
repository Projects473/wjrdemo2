# WJR Taxi Tours & Auto Rentals

Website for WJR Taxi Tours & Auto Rentals, Mardigras, St. George, Grenada. Designed and built by [Savvy Tech](https://ghosten22.github.io/savvy-tech/).

Live at: https://projects473.github.io/wjrdemo2/

## Files

- `index.html`: the page
- `css/styles.css`: all styling. Brand colours are set at the top: Peach `#FFD3AC`, Sky `#97CCF6` and Charcoal `#1E2328`. The hero animation (photo slideshow, rising GRENADA lettering and the Toyota Noah with the WJR logo driving past palm trees by day, and under the moon, stars and street lamps with its headlights on in the charcoal version) is in the Hero section and switches off for visitors who turn on reduced motion. Fonts: Bebas Neue (headings), Kaushan Script (small labels) and Plus Jakarta Sans (text), loaded from Google Fonts.
- `js/fares.js`: WJR's taxi rates (118 destinations from 6 pickup areas), the taxi charges (airport pickup, extra passenger, stops) and the tour prices. Wayne changes these on `admin.html` (Rates and prices).
- `js/rates-admin.js`: used by `admin.html` to save new prices and update every price written on the pages
- `js/visits.js`: the visitor counter in the footer and on `admin.html`
- `js/rentals.js`: rental rates (daily and weekly, changed on `admin.html`) and where the bookings file lives on GitHub
- `admin.html`: Wayne's private bookings page (access key and password, not listed on Google)
- `data/bookings.json`: the rental bookings Wayne manages on `admin.html` (customer details are encrypted)
- `SETUP-BOOKINGS.md`: how to connect the bookings page
- `SETUP-EMAIL.md`: how to turn on automatic confirmation emails to customers (EmailJS)
- `js/main.js`: booking tabs, taxi price rules, rental totals, the availability calendar, destination cards (their rates are read from `fares.js`), WhatsApp booking messages, the photo strip and mobile menu
- `assets/`: WJR logo, favicon and phone home-screen icon
- `files/WJR-Rental-Agreement.pdf`: the rental agreement linked from the rental terms
- `robots.txt`, `sitemap.xml`: help Google find and index the site
- `.nojekyll`: tells GitHub Pages to serve the files as they are

## White and charcoal versions

The site opens in the white version, where the main brand colour is Peach (Primary Colour 1): the menu bar, buttons and highlights. The round button in the menu bar switches to the charcoal version, where the main colour is Sky (Primary Colour 2). A visitor's choice is remembered on their device. To open the charcoal version directly, add `?theme=dark` to the address. To make charcoal the default, remove `data-theme="light"` from the `<html>` tag in `index.html`. The white version's colours are in the section of `css/styles.css` headed "Light version".

## Publish or update on GitHub Pages

1. Open the `wjrdemo2` repository in the `projects473` account.
2. Upload everything in this folder to the root of the repository, replacing the old files. Include the hidden `.nojekyll` file.
3. If Pages is not on yet: **Settings > Pages**, Source **Deploy from a branch**, `main`, `/ (root)`, Save.
4. Changes go live at https://projects473.github.io/wjrdemo2/ within a few minutes.

## Updating rates

Wayne changes every price himself on `admin.html`, in **Rates and prices**:

- **Taxi fares:** choose a pickup area, find the destination and type the EC$ price. The US$ price fills in by itself (EC$60 = US$25, otherwise 40%) and can be changed. Empty both boxes to show "Ask for the rate". Fares are for 1 to 2 passengers.
- **Taxi destinations:** **+ Add a destination** adds a new place (name, parish and the fare from each of the six pickup areas). **Edit** on any destination changes its name or parish, shows all six fares together, and has **Remove destination**. A pickup area left empty shows "Ask for the rate", and guests are asked to request a quote for that trip. New and moved destinations are placed A to Z in their parish. Destinations that are also pickup areas in the booking bar (the airport, Royalton, St. George's, Secret Harbour, Mahogany Run, Calliste / Lavo Lanes, Umbrellas, Siesta Hotel, Real Value IGA) keep their name and cannot be removed, because `js/main.js` uses those names. Destinations that a card or button on the website links to (`data-dest`, `data-taxi-to`) cannot be removed; if renamed, those links are updated when prices are published. The "destinations" counts on the pages are updated too.
- **Taxi charges:** airport pickup (added when the trip starts at MBIA airport; trips to the airport and pickups at Royalton use the listed rate), each extra passenger after 2, and each stop on the way. When a charge is added, the US$ price is worked out from the new EC$ price the same way as the list.
- **Tours:** half day (4 hours), whole day (7 hours) and each additional person, in EC$ and US$.
- **Car rentals:** the per-day rate for 1 to 6 days and for 7 days or more, for each car.

**Publish prices** saves `js/fares.js` and `js/rentals.js` on GitHub and updates the prices written on the pages: the tour price boxes, the car cards, the airport fare table, the FAQ answers, page titles, search descriptions and structured data. Prices in the page text are found by the sentence around them; a sentence that has been reworded in the editor so it no longer matches is left as it is. The licence fee (EC$60) and late return fee (EC$40) are ordinary text, changed in **Edit the website**.

`js/fares.js` can still be edited by hand. Keep its format (double quotes, nothing inside the braces but data), because the admin page reads it. Each line is one destination, for example:

    ["Grand Etang","St. George",[[90,36],[100,40],[90,36],[100,40],[110,44],[70,28]]]

The six pairs are `[EC$, US$]` from each pickup area, in this order: Umbrellas / IGA / Wall St. / Coyaba / Siesta, Secret Harbour, Mahogany Run / BBC Beach, Lavo Lanes / Calliste, MBIA airport / Royalton, St. George's. Use `0` when the destination is in that same area and `null` when there is no fare yet.

## Visitor counter

The footer of every page shows how many visitors the site has had, and `admin.html` shows **Website visitors**: today, this month, all time and the last 14 days. Each phone or computer counts once a day (Grenada time), so moving between pages or reloading does not add to the number. Devices that have signed in to `admin.html` are not counted, and neither are pages opened in the website editor.

The numbers are kept by [Abacus](https://abacus.jasoncameron.dev), a free counting service with no account, under the name `wjrtransport.com` (counters `total`, `d-YYYY-MM-DD` and `m-YYYY-MM`). A counter that is not used for 6 months is removed by the service. The three are added in order (total, month, day), so the month cannot run ahead of the all-time total. If the service cannot be reached, the footer counter stays hidden and the site works as normal. The code is in `js/visits.js`.

## Rental rates and the availability calendar

Open `js/rentals.js`.

- `daily` is the price per day for rentals of less than 7 days; `weekly` is the price per day for 7 days or more. A rental's length is counted from the pick-up date to the return date (same-day returns count as 1 day).
- Booked dates are managed on `admin.html`. Wayne logs in, taps the dates, and the booking is saved to `data/bookings.json` in this repository. The calendar reads that file, so the dates show within about a minute. See `SETUP-BOOKINGS.md` to connect it.
- `data/bookings.json` starts with example bookings for the demo. Delete them on the bookings page before launch.
- Visitors choose dates and send the request on WhatsApp. WJR confirms on WhatsApp, then adds the booking on the bookings page with the customer's email (required). The customer gets a confirmation email (see `SETUP-EMAIL.md`).

## Tours

The six tours are in `index.html` (the Island tours section and the Tour list in the booking bar). Tour prices (half day, whole day and each additional person, for 1 to 2 people) are in `js/fares.js` and are changed on `admin.html` (Rates and prices). The post-tour feedback survey is linked under the tours.

## Before launch

- Vehicle photos show the same models and colours as WJR's cars. Swap in photos of WJR's own vehicles when available.
- Connect the bookings page (`SETUP-BOOKINGS.md`) and delete the example bookings.
- The map is pinned to WJR's Google Maps listing (12.051823, -61.7259606) and the "Open in Google Maps" button uses https://maps.app.goo.gl/k7Sct81pZx5L4zoy9.
- Add Google Search Console and submit `sitemap.xml`.

## Photo credits

Island photos are loaded from [Unsplash](https://unsplash.com) under the Unsplash License.

Rental car photos (Suzuki Ignis, Toyota Raize, Honda Vezel) are WJR Taxi Tours & Auto Rentals' own cars, stored in `assets/cars/`. Other photos from Wikimedia Commons need credit to the photographer; the credits are kept in each photo's tooltip (title attribute) and listed here:

- The Tower Estate (Garden of Eden tour): photo supplied by WJR Taxi Tours & Auto Rentals, stored in `assets/tower-estate.jpg`
- River tubing (About section): photo supplied by WJR Taxi Tours & Auto Rentals, stored in `assets/river-tubing.jpg`
- The Carenage, St. George's (St. George's tour): photo supplied by WJR Taxi Tours & Auto Rentals, stored in `assets/st-georges.jpg`
- Taxis (Toyota Noah and Toyota Alphard) and the About page photos: supplied by WJR Taxi Tours & Auto Rentals, stored in `assets/` and `assets/gallery/`
- Fort Frederick (Chocolate Rum tour): David Stanley, CC BY 2.0, via Wikimedia Commons
- Grand Etang Lake (Round de Island tour): Jerzy Bereszko, CC BY-SA 4.0, via Wikimedia Commons

## Search engine optimisation (SEO)

- **Pages:** the home page, an About page (`about/`, with Wayne's photo and video gallery) and three keyword pages: `grenada-airport-taxi/` (with the full airport fare table), `grenada-island-tours/` and `grenada-car-rental/`. Each has its own title, description, keywords, social-sharing tags, breadcrumb and structured data (business, tours, cars, FAQ).
- **Sitemap:** `sitemap.xml` lists all four pages and their photos. Submit it in Google Search Console and Bing Webmaster Tools.
- **robots.txt:** blocks `admin.html` and the bookings data. Note: on a `github.io/wjrdemo2/` address, search engines only read robots.txt at the top of the domain, so it starts working once the site has its own domain. `admin.html` also has its own "noindex" tag, so it stays out of Google either way.
- **Own domain later:** the site address is set in one place, `SITE` at the top of `seo.py` (Savvy Tech's build script). Change it and rebuild, and every canonical link, sitemap entry and structured-data URL updates.
- **Search Console verification:** paste Google's "HTML tag" code into `GSC_VERIFICATION` in `seo.py` and rebuild, or verify by uploading Google's HTML file to the repository.
