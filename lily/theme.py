import re
import frappe
from frappe.utils import cint

DEFAULTS = {'light_page': '#F5F7FA', 'light_card': '#FFFFFF', 'light_section': '#F0F5FB', 'light_heading': '#163B65', 'light_field': '#F1F4F8', 'light_table_header': '#E1EAF5', 'light_table_row': '#FFFFFF', 'light_table_border': '#D5DEE9', 'light_sidebar': '#EAF0F7', 'light_topbar': '#FFFFFF', 'light_primary': '#2563EB', 'light_company': '#1565C0', 'dark_page': '#111827', 'dark_card': '#1F2937', 'dark_section': '#202C3D', 'dark_heading': '#B9D6FF', 'dark_field': '#283548', 'dark_table_header': '#283D56', 'dark_table_row': '#1F2937', 'dark_table_border': '#39485B', 'dark_sidebar': '#172131', 'dark_topbar': '#172131', 'dark_primary': '#2563EB', 'dark_company': '#60A5FA'}


@frappe.whitelist()
def get_settings():
    doc = frappe.get_single("Lily Theme Settings")
    result = {
        "enabled": bool(cint(doc.enabled)),
        "toolbar_enabled": bool(cint(doc.toolbar_enabled)),
        "full_width_headings": bool(cint(doc.full_width_headings))
    }
    for key, default in DEFAULTS.items():
        value = str(doc.get(key) or "")
        result[key] = (
            value if re.fullmatch(r"#[0-9a-fA-F]{6}", value)
            else default
        )
    return result
