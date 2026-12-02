import frappe


@frappe.whitelist()
def search_payees(txt="", **kwargs):
    if not (
        frappe.has_permission("Lily Direct Payment", "create")
        or frappe.has_permission("Lily Direct Payment", "write")
    ):
        frappe.throw("Not permitted", frappe.PermissionError)

    txt = str(txt or "").strip()[:140]

    masters = (
        ("Employee", "employee_name"),
        ("Customer", "customer_name"),
        ("Supplier", "supplier_name"),
    )

    results = {}

    for doctype, field in masters:
        if not frappe.db.exists("DocType", doctype):
            continue

        if not frappe.has_permission(doctype, "read"):
            continue

        filters = {}

        if txt:
            filters["or_filters"] = [
                [field, "like", "%" + txt + "%"],
                ["name", "like", "%" + txt + "%"]
            ]

        try:
            rows = frappe.get_list(
                doctype,
                fields=["name", field],
                limit_page_length=8,
                order_by=field + " asc",
                **filters
            )
        except frappe.PermissionError:
            continue

        for row in rows:
            name = row.get(field) or row.name

            if name in results:
                if doctype not in results[name]["description"].split(" / "):
                    results[name]["description"] += " / " + doctype
            else:
                results[name] = {
                    "label": name,
                    "value": name,
                    "description": doctype
                }

    return list(results.values())
