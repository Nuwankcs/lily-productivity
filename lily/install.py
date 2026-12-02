
import frappe


def setup_navigation():
    from frappe.desk.doctype.custom_sidebar.custom_sidebar import (
        layer_arrangement,
        save_site_sidebar,
    )

    module = "Accounts"
    target = "Lily Direct Payment"

    items = layer_arrangement(module, None)

    if any(row.get("link_to") == target for row in items):
        print("Lily navigation already configured.")
        return

    for index, row in enumerate(items):
        if row.get("link_to") == "Payment Entry":
            items.insert(index + 1, {
                "type": "Link",
                "label": "Direct Payment Voucher",
                "link_type": "DocType",
                "link_to": target,
                "icon": "banknote",
                "added": 1,
                "hidden": 0,
                "child": row.get("child", 0),
                "indent": row.get("indent", 0),
                "collapsible": 0,
                "open_in_new_tab": 0
            })
            break
    else:
        print("Lily installed. Optional Accounts sidebar link skipped.")
        return

    save_site_sidebar(module, items=items)

    print("Direct Payment Voucher added below Payment Entry.")
