"""Assemble the design-kit assets into an importable Grafana dashboard that runs on SYNTHETIC data
(TestData data source, CSV content). No database needed.

    python build/build_demo.py            -> examples/demo-dashboard.json

Import it in Grafana (Dashboards > New > Import), pick a TestData data source for the `ds` variable.
Plugins required: marcusolsson-dynamictext-panel (Business Text), volkovlabs-echarts-panel (Apache ECharts).

For a real dashboard keep the same bt_panel()/ec_panel() factories and replace the csv targets with
SQL targets; point helper panels at a heavy query with the -- Dashboard -- data source.
"""
import json
import math
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
read = lambda rel: (ROOT / rel).read_text(encoding="utf-8")

DS = {"type": "grafana-testdata-datasource", "uid": "${ds}"}
DASH_DS = {"type": "datasource", "uid": "-- Dashboard --"}
WAIT = "<div class='gx'><div class='gx-empty'>Waiting for data…</div></div>"


def csv_target(text, ref="A"):
    return {"refId": ref, "datasource": DS, "scenarioId": "csv_content", "csvContent": text.strip()}


def bt_panel(pid, title, grid, content, after="", targets=None, ds=None, desc="", empty_is_content=False):
    """Business Text panel. Handlebars in `content`, JavaScript in `after` (afterRender)."""
    return {
        "id": pid, "type": "marcusolsson-dynamictext-panel", "title": title, "description": desc, "gridPos": grid,
        "datasource": ds, "targets": targets or [], "fieldConfig": {"defaults": {}, "overrides": []},
        "options": {"afterRender": after, "content": content, "contentPartials": [],
                    "defaultContent": content if empty_is_content else WAIT,
                    "editor": {"format": "none", "language": "html"}, "editors": [], "externalStyles": [], "helpers": "",
                    "renderMode": "allRows", "status": "", "styles": "", "wrap": False},
    }


def ec_panel(pid, title, grid, code, targets, ds, desc=""):
    """Apache ECharts panel. `code` is the body of getOption(context) and must `return` an option."""
    return {
        "id": pid, "type": "volkovlabs-echarts-panel", "title": title, "description": desc, "gridPos": grid,
        "datasource": ds, "targets": targets,
        "options": {"editorMode": "code", "getOption": code, "map": "none", "renderer": "canvas",
                    "editor": {"format": "none"}, "themeEditor": {"config": "{}", "name": "default"}},
    }


def chart(file, cfg=None):
    code = read("panels/echarts/prelude.js") + "\n" + read(f"panels/echarts/{file}")
    return code.replace("__CFG__", json.dumps(cfg or {}, ensure_ascii=False))


def grid(x, y, w, h):
    return {"x": x, "y": y, "w": w, "h": h}


# ------------------------------------------------------------------ synthetic data
CUT = 14                                          # "now" = 14:00: hours 0..13 are complete
shape = [0.5, 0.3, 0.2, 0.15, 0.15, 0.2, 0.4, 0.8, 1.2, 1.6, 1.9, 2.0, 2.1, 2.0, 1.9, 1.8, 1.8, 1.9, 2.1, 2.4, 2.6, 2.5, 1.8, 1.0]
rows = ["Hour,Actual,Target,Revenue,Revenue Target,Ach Label"]
for h, s in enumerate(shape):
    t, rt = round(60 * s), round(60 * s * 41.5)
    a = round(t * (0.92 + 0.12 * math.sin(h))) if h < CUT else ""
    ra = round(rt * (0.9 + 0.1 * math.cos(h))) if h < CUT else ""
    rows.append(f"{h},{a},{t},{ra},{rt},{'until %02d:00' % CUT if h == 0 else ''}")
TREND = "\n".join(rows)

HEADER = "filter,period,channel,live_cls,live_txt,data_to,tip\nToday,Jan 15,All,,LIVE,13:58,data lag 2 min"
KPI = ("orders,disc_orders,items_per_order,revenue,net_share,rev_per_item,items,returned,aov,aov_lw,aov_delta,discount,disc_share,disc_avg\n"
       "\"1,184\",412,2.31,\"49.2\",91.4%,18.0,\"2,735\",37,41.6,39.8,+4.5%,\"4.1\",7.7%,3.5")
STATUS = "Status,Orders\ndelivered,812\nprocessing,221\npending,96\ncancelled,55"
CHANNEL = "Channel,Orders\nApp,640\nWeb,402\nPartner,88\nMarketplace,54"
CATEGORY = "Category,Orders\nElectronics,301\nHome,244\nFashion,198\nBeauty,160\nBooks,92\nToys,71\nSports,66\nGarden,52"

# ------------------------------------------------------------------ panels
css = read("theme/theme.css")
panels = [
    bt_panel(1, "", grid(0, 0, 24, 2), read("panels/business-text/header.html"),
             read("theme/inject-theme.js").replace("__CSS__", json.dumps(css)), [csv_target(HEADER)], DS),
    bt_panel(2, "", grid(0, 2, 24, 1), read("panels/business-text/filters.html"), read("theme/filters.js"), empty_is_content=True),
    bt_panel(3, "", grid(0, 3, 24, 4), read("panels/business-text/kpi-cards.html"), read("theme/countup.js"), [csv_target(KPI)], DS),
    ec_panel(4, "Orders · running total vs target", grid(0, 7, 8, 7), chart("trend-vs-target.js", {"a": "Actual", "t": "Target", "sc": 1, "u": ""}),
             [csv_target(TREND)], DS, "Cumulative orders vs the cumulative hourly target. Run rate projects the end of day."),
    ec_panel(5, "Net revenue · running total vs target ($)", grid(8, 7, 8, 7), chart("trend-vs-target.js", {"a": "Revenue", "t": "Revenue Target", "sc": 1, "u": "$"}),
             [{"refId": "A", "datasource": DASH_DS, "panelId": 4}], DASH_DS),
    bt_panel(6, "Target attainment", grid(16, 7, 8, 7), "<div class='gx gx-bare-marker'><div class='gx-tg'></div></div>",
             read("panels/business-text/target-bullets.js").replace("__CFG__", json.dumps({
                 "metrics": [{"nm": "Orders", "a": "Actual", "t": "Target"}, {"nm": "Net revenue", "a": "Revenue", "t": "Revenue Target"}],
                 "good": 90, "ok": 70})) + "\n" + read("theme/countup.js"),
             [{"refId": "A", "datasource": DASH_DS, "panelId": 4}], DASH_DS),
    ec_panel(7, "Order status", grid(0, 14, 8, 7), chart("donut.js", {
        "name": "Status", "value": "Orders", "hero": "delivered", "heroLabel": "delivered", "unit": "orders",
        "map": {"delivered": ["Delivered", "#4ade80", 1], "processing": ["Processing", "#38bdf8", 2],
                "pending": ["Pending", "#c7c7cc", 3], "cancelled": ["Cancelled", "#f87171", 4]}}), [csv_target(STATUS)], DS),
    ec_panel(8, "Orders by channel", grid(8, 14, 8, 7), chart("ranked-bars.js", {
        "name": "Channel", "count": "Orders", "share": None, "unit": "orders", "colors": [["^app", "today"], ["^web", "accent"]]}),
        [csv_target(CHANNEL)], DS),
    ec_panel(9, "Orders by category", grid(16, 14, 8, 7), chart("ranked-bars.js", {
        "name": "Category", "count": "Orders", "share": None, "unit": "orders", "colors": [[".", "gray2"]]}),
        [csv_target(CATEGORY)], DS),
    bt_panel(10, "", grid(0, 21, 24, 2), read("panels/business-text/footer.html"), empty_is_content=True),
]


def hidden_custom(name, options, current):
    return {"name": name, "type": "custom", "hide": 2, "query": ",".join(options), "includeAll": name == "channel",
            "multi": False, "current": {"text": current, "value": current}, "options": []}


dashboard = {
    "title": "gx design kit · demo", "uid": "gx-design-kit-demo", "editable": True, "graphTooltip": 1,
    "schemaVersion": 39, "time": {"from": "now/d", "to": "now"}, "refresh": "", "tags": ["design-kit", "demo"],
    "templating": {"list": [
        {"name": "ds", "label": "TestData", "type": "datasource", "query": "grafana-testdata-datasource", "hide": 0},
        hidden_custom("period", ["today", "yesterday", "month"], "today"),
        hidden_custom("channel", ["web", "app"], "$__all"),
    ]},
    "panels": panels,
}

out = ROOT / "examples" / "demo-dashboard.json"
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps(dashboard, ensure_ascii=False, indent=1), encoding="utf-8")
print("wrote", out.relative_to(ROOT), f"({len(panels)} panels)")
