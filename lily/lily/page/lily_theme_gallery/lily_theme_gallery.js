
frappe.pages["lily-theme-gallery"].on_page_load = function(wrapper) {
    const page = frappe.ui.make_app_page({
        parent: wrapper,
        title: "Lily Theme Gallery",
        single_column: true
    });

    const main = $(page.main);

    main.html(`
        <div style="max-width:1200px;margin:20px auto;padding:16px">
            <div style="display:flex;align-items:center;
                        justify-content:space-between;
                        gap:16px;flex-wrap:wrap;margin-bottom:24px">
                <div>
                    <h2>Professional Themes</h2>
                    <div class="text-muted">
                        Ten complete light and dark themes.
                        Select a theme or customize individual colors.
                    </div>
                    <div class="text-muted lily-current"
                         style="margin-top:8px"></div>
                </div>
                <div>
                    <button class="btn btn-default btn-sm lily-home">
                        Lily Home
                    </button>
                    <button class="btn btn-primary btn-sm lily-advanced">
                        Advanced Settings
                    </button>
                </div>
            </div>

            <div class="lily-gallery-grid"
                 style="display:grid;
                        grid-template-columns:repeat(
                            auto-fit,minmax(240px,1fr)
                        );gap:18px">
            </div>
        </div>
    `);

    main.find(".lily-home").on("click", () => {
        window.location.assign("/desk/lily/lily-home");
    });

    main.find(".lily-advanced").on("click", () => {
        frappe.set_route("Form", "Lily Theme Settings");
    });

    function preview(colors, mode) {
        const c = key => colors[mode + "_" + key];

        return $(`
            <div style="background:${c("page")};
                        border:1px solid ${c("table_border")};
                        border-radius:7px;overflow:hidden;
                        min-width:0">
                <div style="height:14px;
                            background:${c("topbar")}"></div>

                <div style="display:flex;height:115px">
                    <div style="width:24%;
                                background:${c("sidebar")};
                                padding:5px">
                        ${[1,2,3,4].map(() => `
                            <div style="height:5px;
                                        margin:8px 0;
                                        border-radius:2px;
                                        background:${c("table_border")}">
                            </div>
                        `).join("")}
                    </div>

                    <div style="flex:1;padding:6px">
                        <div style="font-size:9px;
                                    font-weight:600;
                                    color:${c("heading")}">
                            Sales Order
                        </div>

                        <div style="background:${c("section")};
                                    padding:5px;margin-top:5px;
                                    border-radius:3px">
                            <div style="height:10px;
                                        background:${c("field")};
                                        border-radius:2px"></div>
                            <div style="height:10px;margin-top:4px;
                                        background:${c("field")};
                                        border:1px solid #dc4545;
                                        border-radius:2px"></div>
                        </div>

                        <div style="margin-top:5px;
                                    background:${c("table_row")};
                                    border:1px solid ${c("table_border")}">
                            <div style="height:10px;
                                        background:${c("table_header")}">
                            </div>
                            ${[1,2].map(() => `
                                <div style="height:7px;
                                            border-bottom:1px solid
                                            ${c("table_border")}"></div>
                            `).join("")}
                        </div>

                        <div style="margin-top:4px;
                                    width:24px;height:8px;
                                    border-radius:2px;
                                    background:${c("primary")}"></div>
                    </div>
                </div>
            </div>
        `);
    }

    wrapper.lily_load_gallery = function() {
        frappe.call({
            method: "lily.presets.get_presets",
            callback(r) {
                if (!r.message) return;

                const data = r.message;
                const grid = main.find(".lily-gallery-grid");
                grid.empty();

                const current = data.presets[data.current];

                main.find(".lily-current").text(
                    "Current palette: " +
                    (current ? current.title : "Custom") +
                    (data.enabled ? "" : " (Theme disabled)")
                );

                Object.entries(data.presets).forEach(([key, preset]) => {
                    const card = $(`
                        <div style="padding:16px;
                                    background:var(--card-bg);
                                    border:1px solid var(--border-color);
                                    border-radius:10px">
                            <h4 class="theme-title"></h4>

                            <div class="previews"
                                 style="display:grid;
                                        grid-template-columns:1fr 1fr;
                                        gap:8px"></div>

                            <div style="display:flex;
                                        justify-content:space-between;
                                        margin:6px 0 14px">
                                <small>Light Mode</small>
                                <small>Dark Mode</small>
                            </div>

                            <button class="btn btn-default btn-sm
                                           apply-theme"
                                    style="width:100%">
                                Apply Theme
                            </button>
                        </div>
                    `);

                    card.find(".theme-title").text(preset.title);

                    card.find(".previews").append(
                        preview(preset.colors, "light"),
                        preview(preset.colors, "dark")
                    );

                    const button = card.find(".apply-theme");

                    if (key === data.current && data.enabled) {
                        button.text("Active Theme").prop("disabled", true);
                    } else {
                        button.on("click", () => {
                            frappe.confirm(
                                "Apply " + preset.title +
                                "? This replaces the saved color palette.",
                                () => frappe.call({
                                    method: "lily.presets.apply_preset",
                                    type: "POST",
                                    args: {preset: key},
                                    freeze: true,
                                    callback(r) {
                                        if (r.message) {
                                            window.location.reload();
                                        }
                                    }
                                })
                            );
                        });
                    }

                    grid.append(card);
                });
            }
        });
    };
};

frappe.pages["lily-theme-gallery"].on_page_show = function(wrapper) {
    if (wrapper.lily_load_gallery) {
        wrapper.lily_load_gallery();
    }
};
