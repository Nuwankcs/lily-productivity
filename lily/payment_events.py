
import frappe


def protect_linked_journal_entry(doc, method=None):
    voucher = frappe.db.exists(
        "Lily Direct Payment",
        {
            "journal_entry": doc.name,
            "docstatus": 1
        }
    )

    if voucher:
        frappe.throw(
            f"Cancel Lily Direct Payment {voucher} "
            "instead of cancelling its Journal Entry directly."
        )
