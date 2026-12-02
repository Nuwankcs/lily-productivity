
(() => {
    "use strict";

    if (window.__lilyToolbarLoaded) return;
    window.__lilyToolbarLoaded = true;


    const actions = [
        ["Home", "home", "HOME", ["Lily Desktop"]],
        ["Back", "arrow-left", "BACK", ["Back"]],
        ["Previous Document", "chevron-left", "PREV",
            ["Previous Document"]],
        ["Next Document", "chevron-right", "NEXT",
            ["Next Document"]],
        ["Find / Document List", "search", "FIND",
            ["Lily Document List"]],
        ["Global Search", "search", "GS",
            ["Lily Global Search"]],
        ["New", "plus", "NEW", ["New"]],

        null,

        ["Save", "save", "SAVE", ["Save", "Update"]],
        ["Submit", "check", "POST", ["Submit"]],
        ["Duplicate", "copy", "COPY", ["Duplicate"]],
        ["Undo", "undo", "UND", ["Lily Undo"]],
        ["Redo", "redo", "RED", ["Lily Redo"]],
        ["Cancel", "x-circle", "×", ["Cancel"]],
        ["Amend", "edit", "AMD", ["Amend"]],
        ["Refresh", "refresh-cw", "REF",
            ["Reload", "Refresh", "Reload Report", "Reload List"]],

        null,

        ["Print", "printer", "PRT", ["Print"]],
        ["PDF", "file-text", "PDF", ["PDF", "Download PDF"]],
        ["Excel / Export", "download", "XLS",
            ["Export", "Export Data", "Export to Excel",
             "Download Excel"]],
        ["Email", "mail", "MAIL", ["Email"]],

        null,

        ["Filters", "filter", "FLT",
            ["Lily Filters", "Filter", "Filters"]],
        ["Clear Filters", "filter-x", "CLR",
            ["Lily Clear Filters"]],
        ["Sort", "arrow-up-down", "SORT",
            ["Lily Sort"]],
        ["Columns", "columns-3", "COL",
            ["Columns", "Select Columns", "Pick Columns",
             "Add Column", "Edit Columns", "Column Settings"]],
        ["Form Settings", "settings", "SET",
            ["Form Settings", "Customize Form",
             "Lily Form Settings"]],
        ["Jump to Field", "search", "JUMP", ["Jump to field"]],
        ["Attachments", "paperclip", "ATT",
            ["Attachments", "Attach File", "Add Attachment"]],
        ["Comments", "message-square", "COM",
            ["Add Comment", "Comment", "Comments"]],
        ["History", "history", "HIST",
            ["Version History", "View History", "View Audit Trail"]],

        null,

        ["Source Documents", "file-text", "SRC",
            ["Source Documents"]],
        ["Linked Documents", "link", "LINK",
            ["Show Links", "Linked Documents"]],

        ["Journal Entry", "book", "JE",
            ["Journal Entry", "View Journal Entry"]],
        ["General Ledger", "book-open", "GL",
            ["Accounting Ledger", "General Ledger", "GL Entries", "Lily GL"]],
        ["Payments", "wallet", "PAY",
            ["Payments", "Payment Entries"]],
        ["Payment Ledger", "book-open", "PL",
            ["Payment Ledger"]],
        ["Reconciliation", "check-circle", "REC",
            ["Payment Reconciliation", "Bank Reconciliation"]],
        ["Stock Ledger", "package", "STK", ["Stock Ledger", "View Stock Ledger"]],
        ["Stock Balance", "layers", "BAL", ["Stock Balance", "View Stock Balance"]]
    ];

    let bar = null;
    let buttons = [];
    let activePage = null;

    function visible(el) {
        if (!el || !el.isConnected ||
            !el.getClientRects().length) return false;

        const style = getComputedStyle(el);

        return style.visibility !== "hidden" &&
               style.display !== "none";
    }

    function available(el) {
        return el && !el.closest(
            '[disabled], .disabled, [aria-disabled="true"],' +
            '[aria-busy="true"], .hide, [hidden]'
        );
    }

    function translated(value) {
        return typeof window.__ === "function"
            ? __(value)
            : value;
    }

    function normalize(value) {
        let text = String(value || "");
        try {
            text = decodeURIComponent(text);
        } catch (_) {}
        return text.trim().toLowerCase();
    }

    function matches(label, names) {
        const normalized = normalize(label);
        return names.some(name =>
            normalized === normalize(name) ||
            normalized === normalize(translated(name))
        );
    }

    function pageContext() {
        const wrapper = frappe.container?.page;
        const el = wrapper?.jquery ? wrapper[0] : wrapper;

        if (!(el instanceof Element) || !visible(el)) {
            return null;
        }

        const page = el.page || wrapper.page;
        const head = el.querySelector(".page-head");

        if (!head || !page || !visible(head)) return null;

        return {el, page, head};
    }


    function flattenMenu(items, result = []) {
        if (!Array.isArray(items)) return result;

        for (const item of items) {
            if (!item || item.disabled || item.hidden) continue;

            if (matches(item.label, [
                "Create", "Get Items From"
            ])) continue;

            if (Array.isArray(item.options)) {
                flattenMenu(item.options, result);
            } else if (Array.isArray(item.submenu)) {
                flattenMenu(item.submenu, result);
            } else if (
                item.label &&
                typeof item.onclick === "function"
            ) {
                result.push(item);
            }
        }

        return result;
    }

    function collectActions(context) {
        const result = [];
        const page = context.page;

        const frm = window.cur_frm?.page === page
            ? window.cur_frm : null;

        const route = frappe.get_route?.() || [];

        const currentList =
            window.cur_list?.page === page
                ? window.cur_list
                : route[0] === "List"
                    ? frappe.get_list_view?.(route[1])
                    : null;

        const list = currentList?.page === page
            ? currentList : null;

        const report = frappe.query_report?.page === page
            ? frappe.query_report : null;

        const doctype = frm?.doctype || list?.doctype ||
            (route[0] === "List" ? route[1] : null);

        function add(labels, run) {
            result.push({labels, run});
        }

        function addNativeItem(labels, run, node = null) {
            const names = [...labels];

            if (
                list &&
                names.some(label =>
                    matches(label, ["List Settings"])
                )
            ) {
                names.push("Columns");
            }

            if (
                frm?.doctype === "Payment Entry" &&
                names.some(label => matches(label, ["Ledger"]))
            ) {
                names.push("Lily GL");
            }

            if (
                frm?.doctype === "Journal Entry" &&
                names.some(label => matches(label, ["Ledger"]))
            ) {
                names.push("Lily GL");
            }

            if (frm && matches(labels[0], [
                "Settings", "Customize"
            ])) {
                names.push("Lily Form Settings");
            }

            if (doctype && labels.some(label =>
                matches(label, [
                    "New " + doctype,
                    __("New {0}", [__(doctype)])
                ])
            )) {
                names.push("New");
            }


            const documentActions = [
                "Submit", "Cancel", "Amend"
            ];

            const nativeDocumentButton =
                node === page.btn_primary?.[0] ||
                node === page.btn_secondary?.[0];

            if (
                names.some(label =>
                    matches(label, documentActions)
                ) &&
                (!frm || !nativeDocumentButton)
            ) return;

            if (
                frm &&
                names.some(label =>
                    matches(label, ["Save", "Update"])
                ) &&
                !nativeDocumentButton
            ) return;

            if (
                frm &&
                frm.is_new() &&
                names.some(label =>
                    matches(label, [
                        "Reload", "Refresh"
                    ])
                )
            ) return;

            if (
                frm &&
                names.some(label =>
                    matches(label, [
                        "New", "Duplicate", "Reload",
                        "Refresh", "Previous Document",
                        "Next Document"
                    ])
                )
            ) {
                add(names, () => leaveDocument(run));
            } else {
                add(names, run);
            }

        }

        function leaveDocument(run) {
            if (frm?.is_dirty?.()) {
                frappe.confirm(
                    __("Leave this document without saving?"),
                    run
                );
            } else {
                run();
            }
        }


        // Universal Back navigation.

        function canGoBack() {
            try {
                const nav = window.navigation;
                if (!nav?.canGoBack) return false;

                const previous = nav.entries().find(
                    entry => entry.index ===
                        nav.currentEntry.index - 1
                );

                if (!previous?.url) return false;

                const url = new URL(previous.url);

                return url.origin === location.origin &&
                    /^\/desk(?:\/|$)/.test(url.pathname);
            } catch (_) {
                return false;
            }
        }

        if (canGoBack()) {
            add(["Back"], () => {
                leaveDocument(() => {
                    window.history.back();
                });
            });
        }

        add(["Lily Desktop"], () => leaveDocument(() => {
            window.location.assign("/desk");
        }));

        if (
            doctype &&
            !frm?.meta?.issingle &&
            typeof frappe.model?.can_read === "function" &&
            frappe.model.can_read(doctype)
        ) {
            add(["Lily Document List"], () =>
                leaveDocument(() =>
                    frappe.set_route("List", doctype, "List")
                )
            );
        }

        const scope = [
            context.head,
            page.icon_group?.[0],
            page.inner_toolbar?.[0],
            page.custom_actions?.[0],
            context.el.querySelector(".page-form")
        ].filter(Boolean);

        for (const parent of scope) {
            for (const el of parent.querySelectorAll(
                "button, a[data-label], [role=button][aria-label]"
            )) {
                if (el.closest(".lily-universal-toolbar")) {
                    continue;
                }

                if (!visible(el) || !available(el)) continue;

                const labels = [
                    el.getAttribute("data-label"),
                    el.getAttribute("title"),
                    el.getAttribute("data-original-title"),
                    el.getAttribute("aria-label"),
                    el.getAttribute("data-bs-original-title"),
                    el.getAttribute("data-tooltip"),
                    el.querySelector(".es-button__label")?.textContent,
                    el.textContent
                ].filter(Boolean);

                if (labels.length) {
                    addNativeItem(labels, () => el.click(), el);
                }
            }
        }

        const back = context.head.querySelector(
            ".page-back-button"
        );

        if (visible(back) && available(back)) {
            add(["Back"], () => back.click());
        }

        if (typeof page.build_dropdown_options === "function") {
            for (const [store, group] of [
                [page.menu, page.menu_btn_group],
                [page.actions, page.actions_btn_group]
            ]) {
                try {
                    if (!store?.length || !group?.length ||
                        !visible(group[0]) ||
                        !available(group[0])) continue;

                    const items = flattenMenu(
                        page.build_dropdown_options(store)
                    );

                    for (const item of items) {
                        addNativeItem(
                            [item.label],
                            () => item.onclick()
                        );
                    }
                } catch (error) {
                    console.debug("Lily native menu:", error);
                }
            }
        }

        if (typeof page.build_inner_group_options === "function") {
            const groups = context.el.querySelectorAll(
                ".inner-group-button"
            );

            for (const group of groups) {
                try {
                    if (!visible(group) || !available(group)) {
                        continue;
                    }

                    const name = group.getAttribute("data-label");

                    if (!matches(name, [
                        "View", "Ledger", "Reports"
                    ])) continue;

                    const store = window.jQuery(group)
                        .children(".dropdown-menu");

                    const items = flattenMenu(
                        page.build_inner_group_options(store)
                    );

                    for (const item of items) {
                        addNativeItem(
                            [item.label],
                            () => item.onclick()
                        );
                    }
                } catch (error) {
                    console.debug("Lily native group:", error);
                }
            }
        }

        const primary = page.btn_primary?.[0];

        if (
            (list || route[0] === "List") &&
            visible(primary) && available(primary)
        ) {
            const text = primary.textContent.trim();

            if (
                text.startsWith(translated("Add") + " ") ||
                text.startsWith(translated("New") + " ")
            ) {
                add(["New"], () => primary.click());
            }
        }


        // Native accounting records linked to Lily vouchers.

        if (
            frm?.doctype === "Lily Direct Payment" &&
            frm.doc.docstatus !== 0 &&
            frm.doc.journal_entry
        ) {
            const journal = frm.doc.journal_entry;

            if (frappe.model.can_read("Journal Entry")) {
                add(
                    ["Journal Entry", "View Journal Entry"],
                    () => frappe.set_route(
                        "Form", "Journal Entry", journal
                    )
                );
            }

            if (
                frm.doc.docstatus > 0 &&
                frappe.model.can_read("Journal Entry") &&
                frappe.model.can_read("GL Entry")
            ) {
                add(["General Ledger"], () => {
                    frappe.route_options = {
                        company: frm.doc.company,
                        voucher_no: journal,
                        from_date: frm.doc.posting_date,
                        to_date: frm.doc.docstatus === 2
                            ? [
                                frm.doc.posting_date,
                                String(frm.doc.modified || "").slice(0, 10),
                                frappe.datetime.get_today()
                              ].sort().pop()
                            : frm.doc.posting_date,
                        categorize_by: "",
                        show_cancelled_entries:
                            frm.doc.docstatus === 2
                    };

                    frappe.set_route(
                        "query-report", "General Ledger"
                    );
                });
            }
        }


        if (
            frm &&
            !frm.meta?.hide_toolbar &&
            typeof frm.toolbar?.show_jump_to_field_dialog
                === "function"
        ) {
            add(["Jump to field"], () =>
                frm.toolbar.show_jump_to_field_dialog()
            );
        }

        // Native permission-checked form actions.
        if (frm && !frm.meta?.issingle) {
            if (
                typeof frappe.model?.can_create === "function" &&
                frappe.model.can_create(frm.doctype) &&
                frm.perm?.[0]?.create &&
                !frm.meta.in_create &&
                typeof frappe.new_doc === "function"
            ) {
                add(["New"], () => leaveDocument(() =>
                    frappe.new_doc(frm.doctype, true)
                ));
            }

            if (
                typeof frm.is_new === "function" &&
                !frm.is_new() &&
                typeof frappe.model?.can_print_doc === "function" &&
                frappe.model.can_print_doc(frm) &&
                typeof frm.print_doc === "function"
            ) {
                add(["Print"], () => frm.print_doc());
            }
        }


        function addPreferred(labels, run) {
            result.unshift({labels, run});
        }

        function nativeControl(control, labels) {
            const el = control?.jquery ? control[0] : control;

            if (
                el instanceof Element &&
                visible(el) &&
                available(el)
            ) {
                addPreferred(labels, () => el.click());
            }
        }

        // Native Global Search.

        const search = [
            frappe.searchdialog?.search,
            frappe.searchdialog
        ].find(obj =>
            typeof obj?.open_global_search_dialog === "function"
        );

        if (
            typeof search?.open_global_search_dialog
                === "function"
        ) {
            addPreferred(
                ["Lily Global Search"],
                () => leaveDocument(() =>
                    search.open_global_search_dialog("")
                )
            );
        }

        // Native List View filter controls.

        if (list) {
            const filter = list.filter_area;

            nativeControl(
                filter?.filter_button,
                ["Lily Filters"]
            );

            nativeControl(
                filter?.filter_x_button,
                ["Lily Clear Filters"]
            );

            if (
                typeof list.sort_selector?.open_sheet
                    === "function"
            ) {
                addPreferred(["Lily Sort"], () =>
                    list.sort_selector.open_sheet()
                );
            }
        }

        // Report filters: focus the actual native input.

        if (report) {
            const controls = Object.values(
                report.filters || {}
            );

            const input = controls.map(field =>
                field.$input?.[0] || field.input
            ).find(el =>
                el instanceof Element &&
                visible(el) &&
                available(el) &&
                !el.readOnly
            );

            if (input) {
                addPreferred(["Lily Filters"], () => {
                    input.scrollIntoView({
                        block: "nearest"
                    });
                    input.focus();
                });
            }
        }

        // Native Undo / Redo.
        // Never use these on cancelled documents.

        if (
            frm &&
            frm.doc.docstatus === 0 &&
            frm.has_perm?.("write") &&
            !frm.save_disabled &&
            !frm.is_form_builder?.()
        ) {
            const undo = frm.undo_manager;

            if (
                undo?.undo_stack?.length &&
                typeof undo.undo === "function"
            ) {
                addPreferred(["Lily Undo"], () =>
                    undo.undo()
                );
            }

            if (
                undo?.redo_stack?.length &&
                typeof undo.redo === "function"
            ) {
                addPreferred(["Lily Redo"], () =>
                    undo.redo()
                );
            }
        }

        // Native attachment upload.
        // Reuse the real permission-controlled button.

        if (frm && !frm.is_new()) {
            nativeControl(
                frm.attachments?.add_attachment_wrapper
                    ?.find(".add-attachment-btn")
                    ?.get(0),
                ["Attachments", "Add Attachment"]
            );

            // Native comment editor.

            const comment = Array.from(
                context.el.querySelectorAll(
                    ".comment-box textarea, " +
                    ".comment-box [contenteditable=true]"
                )
            ).find(el =>
                visible(el) &&
                available(el) &&
                !el.readOnly
            );

            if (comment) {
                addPreferred(["Comments"], () => {
                    comment.scrollIntoView({
                        block: "center"
                    });
                    comment.focus();
                });
            }
        }

        // Existing native attachment and comment controls.
        const recordAreas = context.el.querySelectorAll(
            ".form-sidebar, .form-dashboard, .form-timeline"
        );

        for (const area of recordAreas) {
            for (const el of area.querySelectorAll(
                "button, a[data-label], [role=button][aria-label]"
            )) {
                if (!visible(el) || !available(el)) continue;

                const labels = [
                    el.getAttribute("data-label"),
                    el.getAttribute("title"),
                    el.getAttribute("aria-label"),
                    el.textContent
                ].filter(Boolean);

                if (labels.some(label => matches(label, [
                    "Attachments", "Attach File", "Add Attachment",
                    "Add Comment", "Comment", "Show Links"
                ]))) {
                    add(labels, () => el.click());
                }
            }
        }


        // Explicit references only.
        // Do not invent accounting or inventory relationships.

        if (frm && !frm.is_new()) {
            const references = new Map();

            function addReference(doctype, name) {
                if (
                    !doctype ||
                    !name ||
                    !frappe.model.can_read(doctype)
                ) return;

                if (
                    doctype === frm.doctype &&
                    name === frm.doc.name
                ) return;

                const label = doctype + " | " + name;

                references.set(label, {
                    doctype, name
                });
            }

            const fields = {
                sales_order: "Sales Order",
                against_sales_order: "Sales Order",
                delivery_note: "Delivery Note",
                purchase_order: "Purchase Order",
                purchase_receipt: "Purchase Receipt",
                material_request: "Material Request",
                supplier_quotation: "Supplier Quotation",
                quotation: "Quotation",
                sales_invoice: "Sales Invoice",
                purchase_invoice: "Purchase Invoice",
                journal_entry: "Journal Entry",
                payment_entry: "Payment Entry"
            };

            for (const row of [
                frm.doc,
                ...(frm.doc.items || [])
            ]) {
                Object.entries(fields).forEach(
                    ([field, doctype]) => {
                        addReference(doctype, row[field]);
                    }
                );
            }

            addReference(
                frm.doctype,
                frm.doc.amended_from
            );

            addReference(
                frm.doctype,
                frm.doc.return_against
            );

            const transactionTypes = [
                "Sales Order",
                "Purchase Order",
                "Sales Invoice",
                "Purchase Invoice",
                "Journal Entry",
                "Payment Entry",
                "Delivery Note",
                "Purchase Receipt"
            ];

            for (const row of frm.doc.references || []) {
                if (
                    transactionTypes.includes(
                        row.reference_doctype
                    )
                ) {
                    addReference(
                        row.reference_doctype,
                        row.reference_name
                    );
                }
            }

            for (const row of frm.doc.accounts || []) {
                if (
                    transactionTypes.includes(
                        row.reference_type
                    )
                ) {
                    addReference(
                        row.reference_type,
                        row.reference_name
                    );
                }
            }

            function openReferences(entries) {
                const open = record =>
                    leaveDocument(() =>
                        frappe.set_route(
                            "Form",
                            record.doctype,
                            record.name
                        )
                    );

                if (entries.length === 1) {
                    open(entries[0][1]);
                    return;
                }

                const options = new Map(entries);

                frappe.prompt(
                    [{
                        fieldname: "document",
                        label: __("Document"),
                        fieldtype: "Select",
                        options: Array.from(options.keys()),
                        reqd: 1
                    }],
                    values => {
                        const record =
                            options.get(values.document);

                        if (record) open(record);
                    },
                    __("Select Document"),
                    __("Open")
                );
            }

            const entries = Array.from(
                references.entries()
            );

            if (entries.length) {
                addPreferred(
                    ["Source Documents"],
                    () => openReferences(entries)
                );
            }

            for (const [doctype, labels] of [
                ["Journal Entry", ["Journal Entry"]],
                ["Payment Entry", ["Payments"]]
            ]) {
                const related = entries.filter(
                    ([label, record]) =>
                        record.doctype === doctype
                );

                if (related.length) {
                    addPreferred(
                        labels,
                        () => openReferences(related)
                    );
                }
            }
        }


        // ----------------------------------
        // Native comment editor and activity
        // ----------------------------------

        if (frm && !frm.is_new()) {
            const timeline =
                frm.timeline?.timeline_wrapper?.[0];

            if (
                timeline &&
                visible(timeline) &&
                !result.some(item =>
                    item.labels.some(label =>
                        matches(label, ["View Audit Trail"])
                    )
                )
            ) {
                addPreferred(["Version History"], () => {
                    timeline.scrollIntoView({
                        block: "start"
                    });
                });
            }
        }

        // ----------------------------------
        // Native PDF workflow
        // ----------------------------------

        if (frm || report) {
            const hasPDF = result.some(item =>
                item.labels.some(label =>
                    matches(label, ["PDF", "Download PDF"])
                )
            );

            const printAction = result.find(item =>
                item.labels.some(label =>
                    matches(label, ["Print"])
                )
            );

            if (!hasPDF && printAction) {
                add(["PDF"], () => printAction.run());
            }
        }

        // ----------------------------------
        // Report filter reset
        // ----------------------------------

        if (
            report &&
            !report.prepared_report_name &&
            !report._no_refresh &&
            report.filters?.length &&
            typeof report.refresh_report === "function"
        ) {
            addPreferred(["Lily Clear Filters"], () => {
                report.refresh_report({});
            });
        }

        // ----------------------------------
        // Accounting document context
        // ----------------------------------

        if (
            frm &&
            !frm.is_new() &&
            frm.doc.docstatus === 1 &&
            frm.doc.company
        ) {
            const doc = frm.doc;
            const dt = frm.doctype;
            const invoiceTypes = [
                "Sales Invoice", "Purchase Invoice"
            ];

            let partyType = null;
            let party = null;

            if (dt === "Sales Invoice") {
                partyType = "Customer";
                party = doc.customer;
            } else if (dt === "Purchase Invoice") {
                partyType = "Supplier";
                party = doc.supplier;
            } else if (dt === "Payment Entry") {
                partyType = doc.party_type;
                party = doc.party;
            } else if (dt === "Journal Entry") {
                const parties = new Map();

                for (const row of doc.accounts || []) {
                    if (
                        row.party &&
                        ["Customer", "Supplier"]
                            .includes(row.party_type)
                    ) {
                        parties.set(
                            row.party_type + "|" + row.party,
                            row
                        );
                    }
                }

                if (parties.size === 1) {
                    const row =
                        Array.from(parties.values())[0];

                    partyType = row.party_type;
                    party = row.party;
                }
            }

            // Existing Payment Entry references only.
            // No automatic creation or posting.

            const paymentReferenceTypes = [
                "Sales Invoice",
                "Purchase Invoice",
                "Sales Order",
                "Purchase Order",
                "Journal Entry"
            ];

            if (
                paymentReferenceTypes.includes(dt) &&
                frappe.model.can_read("Payment Entry") &&
                typeof frappe.xcall === "function"
            ) {
                addPreferred(["Payments"], () =>
                    leaveDocument(async () => {
                        try {
                            const rows = await frappe.xcall(
                                "frappe.client.get_list",
                                {
                                    doctype: "Payment Entry",
                                    fields: ["name"],
                                    filters: [
                                        [
                                            "Payment Entry",
                                            "company",
                                            "=",
                                            doc.company
                                        ],
                                        [
                                            "Payment Entry Reference",
                                            "reference_doctype",
                                            "=",
                                            dt
                                        ],
                                        [
                                            "Payment Entry Reference",
                                            "reference_name",
                                            "=",
                                            doc.name
                                        ]
                                    ],
                                    limit_page_length: 101
                                }
                            );

                            const names = Array.from(
                                new Set(
                                    (rows || []).map(r => r.name)
                                )
                            );

                            if (!names.length) {
                                frappe.msgprint(
                                    __("No accessible Payment Entries reference this document. Check Payment Ledger for allocations.")
                                );
                                return;
                            }

                            if (rows.length >= 101) {
                                frappe.msgprint(
                                    __("Many payment references found. Use native Linked Documents for the full list.")
                                );
                                return;
                            }

                            if (names.length === 1) {
                                frappe.set_route(
                                    "Form",
                                    "Payment Entry",
                                    names[0]
                                );
                            } else {
                                frappe.set_route(
                                    "List",
                                    "Payment Entry",
                                    {
                                        name: ["in", names]
                                    }
                                );
                            }
                        } catch (error) {
                            console.warn(
                                "Lily payment navigation:",
                                error
                            );

                            frappe.show_alert({
                                message: __("Unable to load linked payments. Use Linked Documents."),
                                indicator: "orange"
                            });
                        }
                    })
                );
            }

            // Payment Ledger: native report permissions
            // and transaction-specific filters.

            const reportRef = "Payment Ledger Entry";

            const canOpenLedger =
                frappe.model.can_read(reportRef) &&
                (
                    typeof frappe.model.can_report !== "function" ||
                    frappe.model.can_report(reportRef)
                );

            const hasPartyAccount =
                ["Customer", "Supplier"].includes(partyType) &&
                !!party;

            if (
                canOpenLedger &&
                doc.posting_date &&
                (
                    invoiceTypes.includes(dt) ||
                    (
                        ["Payment Entry", "Journal Entry"].includes(dt) &&
                        hasPartyAccount
                    )
                )
            ) {
                addPreferred(["Payment Ledger"], () =>
                    leaveDocument(() => {
                        const filters = {
                            company: doc.company,
                            period_start_date: doc.posting_date,
                            period_end_date: [
                                doc.posting_date,
                                frappe.datetime.get_today()
                            ].sort().pop()
                        };

                        if (invoiceTypes.includes(dt)) {
                            filters.against_voucher_no = doc.name;
                        } else {
                            filters.voucher_no = doc.name;
                        }

                        frappe.route_options = filters;

                        frappe.set_route(
                            "query-report",
                            "Payment Ledger"
                        );
                    })
                );
            }

            // Native party reconciliation tool.
            // Opens the tool only; does not reconcile.

            const canReconcile =
                frappe.model.can_read(
                    "Payment Reconciliation"
                ) &&
                (
                    typeof frappe.model.can_write !== "function" ||
                    frappe.model.can_write(
                        "Payment Reconciliation"
                    )
                );

            if (hasPartyAccount && canReconcile) {
                addPreferred(["Payment Reconciliation"], () =>
                    leaveDocument(() => {
                        frappe.route_options = {
                            company: doc.company,
                            party_type: partyType,
                            party: party
                        };

                        frappe.set_route(
                            "Form",
                            "Payment Reconciliation",
                            "Payment Reconciliation"
                        );
                    })
                );
            }
        }

        return result;
    }

    function resolve(action, context) {
        if (!context) return null;

        const candidates = collectActions(context);

        return candidates.find(candidate =>
            candidate.labels.some(label =>
                matches(label, action[3])
            )
        ) || null;
    }

    function createBar() {
        const container = document.createElement("div");

        container.className = "lily-universal-toolbar";
        container.setAttribute("role", "toolbar");
        container.setAttribute("aria-label", "Lily Toolbar");

        const brand = document.createElement("div");
        brand.className = "lily-toolbar-brand";
        brand.title = "Lily — Liliyan Solutions";

        const logo = document.createElement("img");
        logo.src = "/assets/lily/images/lily_flower.png";
        logo.alt = "Lily";

        brand.appendChild(logo);
        container.appendChild(brand);


        buttons = [];

        for (const action of actions) {
            if (!action) {
                const divider = document.createElement("span");
                divider.className = "lily-toolbar-divider";
                container.appendChild(divider);
                continue;
            }

            const button = document.createElement("button");

            button.type = "button";
            button.className = "lily-toolbar-button";
            button.disabled = true;
            button.title = action[0];
            button.setAttribute("aria-label", action[0]);

            try {
                button.innerHTML =
                    frappe.utils.icon(action[1], "sm");

                const use = button.querySelector("use");
                const href = use?.getAttribute("href") ||
                    use?.getAttribute("xlink:href");

                if (!href || !href.startsWith("#") ||
                    !document.getElementById(href.slice(1))) {
                    throw new Error("Icon fallback");
                }
            } catch (_) {
                button.textContent = action[2];
                button.classList.add("lily-toolbar-fallback");
            }


            if (action[0] === "Cancel") {
                button.classList.remove("lily-toolbar-fallback");

                button.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg"
                         width="18" height="18"
                         viewBox="0 0 24 24"
                         fill="none"
                         stroke="currentColor"
                         stroke-width="1.8"
                         stroke-linecap="round"
                         aria-hidden="true">
                        <circle cx="12" cy="12" r="9"/>
                        <path d="M9 9l6 6M15 9l-6 6"/>
                    </svg>
                `;
            }


            const iconPaths = {
                PREV: "M15 6l-6 6 6 6",
                NEXT: "M9 6l6 6-6 6",
                GS: "M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
                UND: "M9 5l-5 5 5 5M4 10h10a6 6 0 0 1 0 12",
                RED: "M15 5l5 5-5 5M20 10H10a6 6 0 0 0 0 12",
                CLR: "M3 4h18l-7 8v8l-4-2v-6zM17 17l5 5M22 17l-5 5",
                SORT: "M8 3v18M4 7l4-4 4 4M16 21V3M12 17l4 4 4-4",
                REC: "M4 7h12l-4-4M20 17H8l4 4M20 5v4M18 7h4"
            };

            if (
                button.classList.contains(
                    "lily-toolbar-fallback"
                ) &&
                iconPaths[action[2]]
            ) {
                button.classList.remove(
                    "lily-toolbar-fallback"
                );

                button.innerHTML = `
                    <svg viewBox="0 0 24 24"
                         fill="none"
                         stroke="currentColor"
                         stroke-width="1.7"
                         stroke-linecap="round"
                         stroke-linejoin="round"
                         aria-hidden="true">
                        <path d="${iconPaths[action[2]]}"/>
                    </svg>
                `;
            }


            if (["FIND", "GS"].includes(action[2])) {
                button.classList.remove("lily-toolbar-fallback");

                const detail = action[2] === "FIND"
                    ? `<path d="M15.5 3.5h6.5M15.5 7h6.5M15.5 10.5h6.5"/>`
                    : `<g stroke-width="1.15">
                        <circle cx="19.1" cy="6.2" r="4.3"/>
                        <ellipse cx="19.1" cy="6.2" rx="2" ry="4.3"/>
                        <path d="M14.8 6.2h8.6"/>
                       </g>`;

                button.innerHTML = `
                    <svg viewBox="0 0 24 24"
                         fill="none"
                         stroke="currentColor"
                         stroke-width="1.65"
                         stroke-linecap="round"
                         stroke-linejoin="round"
                         aria-hidden="true">
                        <circle cx="8.5" cy="10" r="6"/>
                        <path d="M13 14.5L20 21.5"/>
                        ${detail}
                    </svg>
                `;
            }

            button.addEventListener("click", () => {
                try {
                    // Recheck the live native action at click time.
                    const candidate = resolve(
                        action, pageContext()
                    );

                    if (!candidate) {
                        button.disabled = true;
                        return;
                    }

                    candidate.run();
                } catch (error) {
                    console.warn("Lily Toolbar:", error);

                    frappe.show_alert({
                        message: action[0] +
                            " could not be completed.",
                        indicator: "orange"
                    });
                }
            });

            container.appendChild(button);
            buttons.push({button, action});
        }

        return container;
    }

    function update() {
        if (document.hidden || !window.frappe) return;

        const enabled =
            document.documentElement.dataset.lilyToolbar
            === "enabled";

        if (!enabled) {
            if (bar?.isConnected) bar.remove();
            activePage = null;
            return;
        }

        const context = pageContext();

        if (!context) {
            if (bar?.isConnected) bar.remove();
            activePage = null;
            return;
        }

        if (!bar) bar = createBar();

        if (
            activePage !== context.el ||
            !bar.isConnected ||
            bar.parentElement !== context.head
        ) {
            
            context.head.appendChild(bar);

            activePage = context.el;
        }

        const candidates = collectActions(context);

        for (const {button, action} of buttons) {
            const allowed = candidates.some(candidate =>
                candidate.labels.some(label =>
                    matches(label, action[3])
                )
            );

            if (button.disabled !== !allowed) {
                button.disabled = !allowed;
            }

            const descriptions = {
                "PDF": "PDF — Native print / PDF options",
                "History": "History — Document activity / audit trail",
                "Payments": "Payments — Referenced Payment Entries",
                "Reconciliation": "Reconciliation — Open native tool",
                "Clear Filters": "Clear Filters — Reset list or report filters"
            };

            const tooltip = allowed
                ? (descriptions[action[0]] || action[0])
                : action[0] +
                  " — unavailable for this screen, status or permission";

            if (button.title !== tooltip) {
                button.title = tooltip;
            }
        }
    }

    // A lightweight local check; no recurring server requests.
    function safeUpdate() {
        try {
            update();
        } catch (error) {
            if (bar) {
                buttons.forEach(({button}) => {
                    button.disabled = true;
                });
            }
        }
    }

    setInterval(safeUpdate, 1000);

    window.frappe?.router?.on?.("change", () => {
        setTimeout(safeUpdate, 50);
        setTimeout(safeUpdate, 300);
    });

    document.addEventListener(
        "visibilitychange",
        safeUpdate
    );

    safeUpdate();
})();
