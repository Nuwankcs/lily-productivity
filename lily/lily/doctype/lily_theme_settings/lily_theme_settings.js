
frappe.ui.form.on("Lily Theme Settings", {
    refresh(frm) {
        frm.add_custom_button(__("Theme Gallery"), () => {
            window.location.assign(
                "/desk/lily/lily-theme-gallery"
            );
        });

        frm.add_custom_button(__("Lily Home"), () => {
            window.location.assign("/desk/lily/lily-home");
        });

        frm.add_custom_button(__("Restore Defaults"), () => {
            const values = {};
            frm.meta.fields.forEach(df => {
                if (df.fieldtype === "Color") {
                    values[df.fieldname] = df.default;
                }
            });
            frm.set_value(values);
        });
    },
    after_save(frm) {
        frappe.show_alert({
            message: __("Refresh your browser to apply the theme."),
            indicator: "green"
        });
    }
});
