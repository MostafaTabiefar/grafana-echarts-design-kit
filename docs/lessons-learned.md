# Lessons learned from a live dashboard

These lessons come from a production dashboard built with the same panel stack as this kit: Business Text, Apache ECharts and native tables, fed by a JSON API that returns presentation-ready rows. It had eleven tabs, refreshed every 10 seconds to 1 minute, ran on Grafana 12 and 13, and was watched on wall screens and laptops through a peak sales event.

Each lesson gives what went wrong and the rule that fixed it. Read this file before you build a dashboard that refreshes on its own, compares today with a reference day, or is watched rather than explored. `AGENTS.md` and `docs/techniques.md` already apply the rules that the kit's components need; the rest are for the dashboard you build around them.

## Grafana and plugin behaviour

1. **Filter buttons worked once, then stopped.** Grafana 13 re-renders Business Text HTML after `afterRender` has run, which drops click handlers bound to the buttons themselves. Install one capturing `click` / `change` listener on `document`, once per page (`if (!window.__x)`), and re-mark the active button after every redraw with a `MutationObserver` batched through `requestAnimationFrame`. `theme/filters.js` does this.
2. **Fixed-size panels showed their own scrollbars.** Business Text pads every panel 8 px at the top and bottom, so a header, hero, card row or tile row that fits exactly ends up a few pixels too tall. Fixed-size blocks drop the plugin padding (`section:has(.x) .dt-row { padding: 0 }`) and use `overflow: hidden`. Lists and long tables still scroll. Size each table panel to its row count, and measure at 1366, 1440, 1600 and 1920 px wide.
3. **Panels with no query showed a data-source error.** Grafana 13 sent an empty query for a panel that had a target with no URL or SQL, and the panel showed a 404. Give a panel that needs no data no targets at all (and `defaultContent` = `content`), or inline static data.
4. **One panel showed its own JavaScript as text.** Two components defined the same global name, and the second overwrote the first. Name every global after its component (`window.__gxPulse`, not `window.PULSE`), and keep each component's state in its own object.
5. **A chart broke when its top categories changed.** Its query declared the top six category labels as columns, so the declared columns went stale as soon as the ranking changed. Return long rows with fixed columns (`time, label, value`) and pivot in `getOption`: labels are values, never column selectors.
6. **Renaming a dashboard broke nothing because its uid stayed.** Change the title and the tab label, and keep the uid, so links, bookmarks and the home dashboard keep working.
7. **Deleted folders came back.** A deploy script that sets each folder's title, and creates a missing folder, brought back folders that had been deleted by hand. The folder list in the code is the source of truth: delete a folder there, not only in Grafana. A deploy should remove the dashboards it no longer builds, but only from its own folder.
8. **The page title was cut when the Grafana menu opened.** Keep the page bar on one line. The tab strip scrolls sideways when the bar is narrow (`overflow-x: auto`, hidden scrollbar), and the title never wraps.
9. **Chart text fell back to a serif font.** ECharts used the browser default when the first font was missing. End every font stack with system fonts and `sans-serif`.

## Time and freshness

10. **The dashboard said "live" while its source had stopped.** A source table stalled for hours while the dashboard kept refreshing, so the freshness pill showed the clock time and today was compared with last year up to the clock. Cut today and the reference day at the **newest row of the source**, and give the pill three states: `LIVE · Data to hh:mm`; `DELAYED · Last update <time>` when the source is behind by more than a set number of minutes; `NOT UPDATING` when the dashboard's own fetch is old. The last state measures the age of the fetch, not the age of the data.
11. **Each source has its own edge.** When one tab reads a source that lags 40 minutes behind the others, that tab's header shows its own cut ("Funnel to 14:40"), with a tooltip that explains the lag.
12. **Compare the same minutes.** When one input lags another (payments 20 to 60 minutes behind orders), cut the reference day where today's slower input stops, so a rate never compares more minutes on one side than on the other.
13. **"Now" sat one bucket behind "Data to".** A running total holds everything up to the **end** of its bucket. Plot each point at the bucket's end, and start the line at 0 at midnight.
14. **The running bucket always looked like a drop.** A half-filled hour or 5-minute bucket reads as a fall in sparklines, stacked areas and pulse charts. Leave it out of those, or draw it apart: in hour-by-hour bars, draw the running hour against the whole hour's target in a neutral "still filling" colour, judge it only once it is complete, and draw the hours to come as empty frames.
15. **Just after midnight a sparkline was one slanted line.** Two points make a misleading trend. Ask for at least three complete buckets before you draw a sparkline, and until then show a bar against the reference day's full total. Draw today and the reference day on one shared scale.
16. **Every axis tick read "00".** An hour-only time format repeats after midnight on short windows. Label short time axes with `HH:mm`.
17. **Midnight and restarts blanked the panels.** At 00:00 every feed was replaced by an empty new-day result, and a restart emptied every feed until it was computed again. Keep serving the last day until the new day has data, never replace a result that has data with an empty result for the same day, and store the last good result so that a restart can serve it at once. The same rule covers a source table that is emptied while it reloads: keep the last numbers, say so, and retry.
18. **A lost load looked like a collapse.** When a bucket holds less than about 30 % of its neighbours' mean, fill it with that mean and draw it hatched, so an estimate never looks like a real number.
19. **Clock skew moved the edge.** A few events with a device clock hours ahead pushed "the newest event" into the future, and an "active now" count froze. Compute the edge only from events whose time is no later than a few minutes after their own ingestion time. Those events still count; they just don't move the edge.

## Numbers and formatting

20. **Counts showed ".00".** Decide per column: when every value in a column is a whole number (orders, items, customers, rank), show it with thousands separators, no decimals and no K/M scaling. Amounts, shares, growth and percentage points keep the same number of decimals everywhere. Record the decision with the column, so a rebuild keeps it.
21. **0.8 of an item showed as 0 next to its revenue.** Round, never truncate.
22. **99.8 % shown as "100 %" was coloured amber.** The status colour must follow the number as it is written. Compute the class from the rounded value.
23. **An ID read as "46.0 K".** Declare ID and code columns as strings so no unit or scaling is applied to them.
24. **Every refresh made all the numbers jump.** Count each number from the value on screen to the new one. On a dashboard that redraws every few seconds, glide at the pace the number really changes (the time between its last two changes, held between 1.5 and 60 seconds, linear), and never past the last real value. Keep the state on `window`, keyed by panel and position, so a redraw resumes a glide instead of restarting it. `theme/countup.js` is the simple 900 ms version.
25. **Stages 100 times apart were slivers.** When the first stage of a funnel is 100 times the last, use log-scale bar heights or widths, keep the exact numbers in the labels, and write "heights on a log scale" in the panel. Another option is to draw an oversized first bar cut, with a break mark.
26. **A few bars turned into wide blocks.** Give bar series a `barMaxWidth`.
27. **Empty states need words.** Write "None rising" instead of "—", and put "Unknown" and "Other" last in every list.

## Cards and wording

28. **Every card had its own layout.** Use one card layout everywhere: the name and its window ("today so far", "to 14:35", "last 30 min"), the number, then up to two labelled comparison rows. **TARGET** gives attainment to now, the target to now and the gap, on a 0 to 125 % bar with a 100 % mark. **LAST YEAR** (or your reference) gives the change and the reference value at the same minute. Then the trend and a few facts. Drop any row that repeats a labelled row.
29. **Ellipses hid what the cards meant.** Shortening names with "…" plus a tooltip was rejected. Let a long name wrap, let the chip drop to the next line when both don't fit, and use slightly smaller type on narrow cards (container query).
30. **Readers didn't know what the numbers covered.** Put a scope pill in the header ("Online B2C · without offline"), with a tooltip that gives the exact rule. Leave it out of pages where it does not apply.
31. **Stage names didn't say what they counted.** Name each stage or metric after what it counts, use the same name in every panel, and show its definition when the mouse is over the name (a dotted underline marks it).
32. **Write titles in business language.** Keep internal system, table and team names out of titles, labels and descriptions.
33. **Too many info icons.** On a wall-screen dashboard, the (i) description icon on every panel was clutter, and it was removed. Put definitions where the reader looks: hover on names, and the footer. If you keep descriptions, keep them to one sentence.
34. **Order a page for watching.** Put what people watch at the top (now, the pulse, the main breakdown), the detail below, and check the layout at every width people really use.

## Build and release

35. **A rebuild changed the dashboards.** The builder read the API's current columns, so a rebuild on a different day produced different JSON. Record the columns once (a columns file) and build from that file by default.
36. **Hide a page without deleting it.** Keep a set of hidden pages in the build: they are not built and not linked from the tab bar, and the deploy removes them from Grafana. Their code stays, ready to come back.
37. **Deploys emptied the dashboards for a minute.** Roll the backend out start-first (the new instance starts before the old one stops), and let a new instance take the last good results from the old one or from storage before it serves.

## Later additions

From the same stack on more dashboards: a sales comparison, an outage-impact estimate and job-monitoring pages.

38. **A chart filtered the dashboard several times per click.** `getOption` runs on every refresh, and each run added another click handler. Call `chart.off('click')` before `chart.on('click', …)`.
39. **Reloads showed empty panels for seconds.** Grafana 13 mounts a panel only when its first query returns. Keep each panel's last result and a snapshot of it per view and per day, lay the snapshot over the empty panel from the fastest panel, and remove it when the panel draws (`docs/techniques.md`, "Keeping the last numbers").
40. **The cache served the wrong filter right after a load.** Grafana rewrites the URL after the dashboard loads, so a cache key built from the URL missed. Build it from `replaceVariables` (the values the queries really use), plus the date.
41. **A list panel kept redrawing itself.** Its script wrote into the template, and an observer that repainted the template fired on that write. Keep tab and search state outside the content (a `<section>` attribute, a `<style>` in `<head>`).
42. **A `<select>` filter was squeezed to a sliver on first load.** The filter panel rendered before the header had injected the theme. Give the select its size inline.
