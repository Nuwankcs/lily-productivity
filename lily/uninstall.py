import os

import frappe


def before_uninstall():
    """Prevent accidental loss of historical payment vouchers."""

    if not frappe.db.exists("DocType", "Lily Direct Payment"):
        return

    count = frappe.db.count("Lily Direct Payment")

    if not count:
        return

    if os.environ.get("LILY_CONFIRM_ARCHIVED_UNINSTALL") == "1":
        return

    frappe.throw(
        f"Lily uninstall blocked: {count} payment voucher(s) exist. "
        "Disable Lily features instead to retain historical records. "
        "For permanent removal, follow the documented backup "
        "and archive procedure before authorizing uninstallation."
    )


def after_uninstall():
    """Remove Lily's obsolete Accounts navigation shortcut."""

    if "lily" in frappe.get_installed_apps():
        return

    from frappe.desk.doctype.custom_sidebar.custom_sidebar import (
        get_customization,
        layer_arrangement,
        save_site_sidebar,
    )

    module = "Accounts"
    target = "Lily Direct Payment"

    custom = get_customization(module, None)

    if not custom:
        return

    if not any(
        row.get("link_to") == target
        for row in custom.sidebar_items
    ):
        return

    items = layer_arrangement(module, None)

    remaining = [
        row for row in items
        if row.get("link_to") != target
    ]

    save_site_sidebar(module, items=remaining)

    print("Lily navigation shortcut removed.")
