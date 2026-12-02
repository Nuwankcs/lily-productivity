
(() => {
    function loadTheme() {
        if (!window.frappe || !frappe.call) return;

        frappe.call({
            method: "lily.theme.get_settings",
            callback(r) {
                const data = r.message;
                if (!data) return;

                const root = document.documentElement;
                root.dataset.lilyFullWidthHeadings =
                    data.full_width_headings
                    ? "enabled" : "disabled";

                root.dataset.lilyToolbar =
                    data.toolbar_enabled ? "enabled" : "disabled";


                if (!data.enabled) {
                    delete root.dataset.lilyTheme;
                    return;
                }

                Object.entries(data).forEach(([key, value]) => {
                    if (/^(light|dark)_[a-z_]+$/.test(key)
                        && /^#[0-9a-f]{6}$/i.test(value)) {
                        root.style.setProperty(
                            "--lily-" + key.replaceAll("_", "-"),
                            value
                        );
                    }
                });

                root.dataset.lilyTheme = "enabled";
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded", loadTheme, {once: true}
        );
    } else {
        loadTheme();
    }
})();
