
frappe.pages["lily-home"].on_page_load = function(wrapper) {
    const page = frappe.ui.make_app_page({
        parent: wrapper,
        title: "Lily Home",
        single_column: true
    });

    $(page.main).html(`
        <div style="max-width:1000px;margin:20px auto">
            <div class="frappe-card"
                 style="padding:24px;margin-bottom:20px;
                        display:flex;align-items:center;gap:20px">
                <img src="/assets/lily/images/lily_flower.png"
                     alt="Lily" style="width:76px;height:76px;
                     object-fit:contain">
                <div>
                    <h2 style="margin:0">Lily</h2>
                    <div class="text-muted">
                        ERPNext Enhancement Suite
                    </div>
                    <small>Liliyan Solutions</small>
                </div>
            </div>

            <div class="frappe-card" style="padding:24px">
                <h4>Feature Controls</h4>
                <div id="lily-feature-controls"></div>
            </div>

            <div class="text-muted"
                 style="padding:24px;text-align:center">
                Developed by Liliyan Solutions<br>
                info@liliyansolutions.com<br>
                liliyansolutions.com
            </div>
        </div>
    `);

    const features = [
        {
            field: "enabled",
            title: "Theme Manager",
            description: "Customize light and dark interface colors.",
            button: "Theme Gallery",
            action: () => window.location.assign(
                "/desk/lily/lily-theme-gallery"
            )
        },
        {
            field: "toolbar_enabled",
            title: "Universal Toolbar",
            description: "Quick access to native ERPNext functions.",
            button: "Open ERPNext",
            action: () => window.location.assign("/desk/home")
        },
        {
            field: "payment_voucher_enabled",
            title: "Direct Payment Voucher",
            description: "Record cash, bank and cheque expense payments.",
            button: "Open Vouchers",
            action: () => frappe.set_route(
                "List", "Lily Direct Payment", "List"
            )
        }
    ];

    const controls = {};
    let loaded = false;
    let saving = false;

    features.forEach(feature => {
        const row = $(`
            <div style="padding:24px 0;
                        border-bottom:1px solid var(--border-color)">
                <div style="display:flex;justify-content:space-between;
                            align-items:center;gap:20px">
                    <div>
                        <h4></h4>
                        <div class="text-muted description"></div>
                    </div>
                    <div class="feature-check"></div>
                </div>
                <button class="btn btn-default btn-sm"
                        style="margin-top:16px"></button>
            </div>
        `);

        row.find("h4").text(feature.title);
        row.find(".description").text(feature.description);
        row.find("button").text(feature.button)
            .on("click", feature.action);

        row.appendTo($(page.main).find("#lily-feature-controls"));

        controls[feature.field] = frappe.ui.form.make_control({
            parent: row.find(".feature-check"),
            df: {
                fieldtype: "Check",
                fieldname: feature.field,
                label: "Enabled"
            },
            render_input: true
        });
    });

    wrapper.lily_load_controls = function() {
        loaded = false;
        return frappe.call({
            method: "lily.home.get_controls",
            callback: function(r) {
                if (!r.message) return;

                Object.keys(controls).forEach(field => {
                    controls[field].set_value(r.message[field]);
                });

                loaded = true;
            }
        });
    };

    page.set_primary_action("Save Settings", function() {
        if (!loaded || saving) return;

        const values = {};

        Object.keys(controls).forEach(field => {
            values[field] = controls[field].get_value() ? 1 : 0;
        });

        saving = true;

        frappe.call({
            method: "lily.home.save_controls",
            args: {values: JSON.stringify(values)},
            freeze: true,
            callback: function(r) {
                if (r.message) {
                    window.location.reload();
                }
            },
            always: function() {
                saving = false;
            }
        });
    });
};

frappe.pages["lily-home"].on_page_show = function(wrapper) {
    if (wrapper.lily_load_controls) {
        wrapper.lily_load_controls();
    }
};
