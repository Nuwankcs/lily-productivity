
import frappe
from frappe.model.document import Document
from frappe.utils import flt, getdate


class LilyDirectPayment(Document):

    def validate(self):
        from frappe.utils import cint
        enabled = frappe.db.get_single_value(
            "Lily Theme Settings",
            "payment_voucher_enabled"
        )
        if self.docstatus != 2 and enabled is not None and not cint(enabled):
            frappe.throw("Lily Direct Payment Voucher is disabled in Lily Theme Settings.")

        if self.journal_entry:
            frappe.throw("Payment already has an accounting entry.")

        self.currency = frappe.db.get_value(
            "Company", self.company, "default_currency"
        )

        if self.payment_method not in (
            "Cash", "Bank Transfer", "Cheque"
        ):
            frappe.throw("Invalid payment method.")

        account = self.check_account(self.payment_account)

        expected = (
            "Cash" if self.payment_method == "Cash"
            else "Bank"
        )

        if account.account_type != expected:
            frappe.throw(
                f"Select a {expected} account."
            )

        if self.payment_method != "Cash":
            if not self.reference_no or not self.reference_date:
                frappe.throw(
                    "Reference number and date are required."
                )

            if getdate(self.reference_date) > getdate(
                self.posting_date
            ):
                frappe.throw(
                    "Future-dated references and "
                    "post-dated cheques are not supported."
                )
        else:
            self.reference_no = None
            self.reference_date = None

        if not self.expenses:
            frappe.throw("Enter at least one expense.")

        total = 0

        for row in self.expenses:
            expense = self.check_account(row.expense_account)

            if expense.root_type != "Expense":
                frappe.throw(
                    f"Row {row.idx}: Select an expense account."
                )

            if expense.name == self.payment_account:
                frappe.throw(
                    "Expense and payment accounts cannot match."
                )

            row.amount = flt(
                row.amount, row.precision("amount")
            )

            if row.amount <= 0:
                frappe.throw(
                    f"Row {row.idx}: Amount must be positive."
                )

            if not row.cost_center:
                frappe.throw(
                    f"Row {row.idx}: Cost Center is required."
                )

            total += row.amount

        self.total_amount = flt(
            total, self.precision("total_amount")
        )

    def check_account(self, name):
        account = frappe.get_doc("Account", name)
        account.check_permission("read")

        if account.company != self.company:
            frappe.throw(
                f"{name} belongs to another company."
            )

        if account.is_group or account.disabled:
            frappe.throw(
                f"{name} is not an active posting account."
            )

        if account.account_currency != self.currency:
            frappe.throw(
                "Only company-currency accounts are supported."
            )

        return account

    def on_submit(self):
        if frappe.db.get_value(
            self.doctype, self.name, "journal_entry",
            for_update=True
        ):
            frappe.throw("Duplicate posting prevented.")

        je = frappe.new_doc("Journal Entry")
        je.company = self.company
        je.posting_date = self.posting_date

        je.voucher_type = (
            "Cash Entry" if self.payment_method == "Cash"
            else "Bank Entry"
        )

        je.cheque_no = self.reference_no
        je.cheque_date = self.reference_date

        je.user_remark = (
            f"{self.name} | Paid to: {self.paid_to}"
            f" | {self.remarks or ''}"
        )

        for row in self.expenses:
            je.append("accounts", {
                "account": row.expense_account,
                "debit_in_account_currency": row.amount,
                "exchange_rate": 1,
                "cost_center": row.cost_center,
                "project": row.project,
                "user_remark": row.description
            })

        je.append("accounts", {
            "account": self.payment_account,
            "credit_in_account_currency": self.total_amount,
            "exchange_rate": 1
        })

        # Native user permissions and accounting validations.
        je.insert()
        je.submit()

        self.db_set(
            "journal_entry",
            je.name,
            update_modified=False
        )

    def on_cancel(self):
        journal_entry = frappe.db.get_value(
            self.doctype, self.name, "journal_entry"
        )

        if not journal_entry:
            frappe.throw("Linked Journal Entry is missing.")

        je = frappe.get_doc(
            "Journal Entry", journal_entry
        )

        if je.docstatus != 1:
            frappe.throw(
                "Linked Journal Entry is not submitted."
            )

        # Native cancellation, including ledger reversal.
        je.cancel()
