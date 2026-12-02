
import frappe

def can_access_lily():
    return frappe.has_permission(
        "Lily Theme Settings", "read"
    )
