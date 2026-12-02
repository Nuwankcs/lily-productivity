
frappe.ui.form.on("Lily Direct Payment", {
    setup(frm) {
        frm.set_query("payment_account", () => ({
            filters: {
                company: frm.doc.company,
                is_group: 0,
                disabled: 0,
                account_type:
                    frm.doc.payment_method === "Cash"
                    ? "Cash" : "Bank"
            }
        }));

        frm.set_query(
            "expense_account", "expenses", () => ({
                filters: {
                    company: frm.doc.company,
                    is_group: 0,
                    disabled: 0,
                    root_type: "Expense"
                }
            })
        );

        frm.set_query(
            "cost_center", "expenses", () => ({
                filters: {
                    company: frm.doc.company,
                    is_group: 0
                }
            })
        );

        frm.set_query(
            "project", "expenses", () => ({
                filters: {
                    company: frm.doc.company
                }
            })
        );
    },

    onload(frm) {
        if (frm.is_new() && !frm.doc.company) {
            frm.set_value(
                "company",
                frappe.defaults.get_user_default("Company")
            );
        }
    },

    refresh(frm) {
        lily_setup_payee_autocomplete(frm);

        if (frm.doc.journal_entry) {
            frm.add_custom_button(
                __("Journal Entry"),
                () => frappe.set_route(
                    "Form", "Journal Entry",
                    frm.doc.journal_entry
                ),
                __("View")
            );
        }
    },

    payment_method(frm) {
        frm.set_value("payment_account", null);

        if (frm.doc.payment_method === "Cash") {
            frm.set_value("reference_no", null);
            frm.set_value("reference_date", null);
        }
    },

    validate(frm) {
        calculate_total(frm);
    }
});

function calculate_total(frm) {
    const total = (frm.doc.expenses || []).reduce(
        (sum, row) => sum + flt(row.amount), 0
    );
    frm.set_value("total_amount", total);
}

frappe.ui.form.on("Lily Payment Expense", {
    amount(frm) {
        calculate_total(frm);
    },

    expenses_remove(frm) {
        calculate_total(frm);
    }
});


function lily_setup_payee_autocomplete(frm) {
    const control = frm.fields_dict.paid_to;

    if (!control) return;

    // Allow names outside existing master records.
    control.df.ignore_validation = true;

    if (frm.doc.docstatus !== 0) return;

    const ac = control.awesomplete;

    if (!ac || typeof ac.item !== "function") {
        console.warn("Lily: Payee autocomplete unavailable");
        return;
    }

    // Render master-record names safely as plain text.
    ac.item = function(item) {
        const d = this.get_item(item.value) || item;

        const p = $("<p>").append(
            $("<strong>").text(d.label || d.value)
        );

        if (d.description) {
            p.append($("<br>"));
            p.append(
                $("<span>")
                    .addClass("small")
                    .text(d.description)
            );
        }

        return $("<li>")
            .data("item.autocomplete", d)
            .prop("aria-selected", "false")
            .append($("<a>").append(p))
            .get(0);
    };

    control.get_query = "lily.payee_search.search_payees";

    control.$input?.attr(
        "placeholder",
        __("Search or type any payee name")
    );
}
