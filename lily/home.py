
import frappe
from frappe.utils import cint

FIELDS = (
    "enabled",
    "toolbar_enabled",
    "payment_voucher_enabled",
)

@frappe.whitelist()
def get_controls():
    doc = frappe.get_single("Lily Theme Settings")
    doc.check_permission("read")
    return {field: cint(doc.get(field)) for field in FIELDS}

@frappe.whitelist()
def save_controls(values):
    doc = frappe.get_single("Lily Theme Settings")
    doc.check_permission("write")

    values = frappe.parse_json(values)

    for field in FIELDS:
        if field in values:
            doc.set(field, int(bool(cint(values[field]))))

    doc.save()
    return {field: cint(doc.get(field)) for field in FIELDS}
