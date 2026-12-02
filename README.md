# Lily Productivity

### ERPNext Enhancement Suite

Developed by Liliyan Solutions.

Lily enhances ERPNext with convenient access to native
functions, professional interface themes and simplified
direct expense payments.

## Features

### Universal Toolbar
- 37 context-sensitive functions
- Document navigation and native actions
- Accounting and inventory report shortcuts
- Linked documents and source documents
- Native printing and export

### Theme Manager
- 10 professional theme presets
- Light and dark mode customization
- Optional full-width section headings
- Independent feature controls

### Direct Payment Voucher
- Cash, bank transfer and cheque payments
- Multiple expense allocations
- Cost centre and project allocation
- Employee, customer and supplier name search
- Manual payee entry
- Automatic native Journal Entry
- Duplicate posting protection
- Native cancellation and ledger reversal

## Compatibility

Development environment:
- Frappe v16.61.0
- ERPNext v16.61.0
- Python 3.14

Other versions have not been certified.

## Installation

From an existing compatible ERPNext bench:

    bench get-app https://github.com/Nuwankcs/lily-productivity.git
    bench --site <site-name> install-app lily
    bench --site <site-name> migrate
    bench build --app lily

Back up your site before installation.

## Configuration

Open Lily from the application menu as System Manager.
Enable or disable the individual features as required.

Direct Payment Voucher is available through the
Accounts navigation or document search.

## Accounting limitations

Direct Payment Voucher supports company-currency
expense payments. It does not settle supplier or
customer invoices, support foreign-currency accounts
or support post-dated cheques.

Payee autocomplete stores the selected name,
not a separate linked party balance.

Native ERPNext accounting permissions apply.

## License

MIT

## Publisher

Liliyan Solutions

Website: https://liliyansolutions.com

Email: info@liliyansolutions.com

## Data safety, backup and uninstallation

Lily Direct Payment Voucher posts native ERPNext Journal
Entries. Accounting records are maintained by ERPNext.

### Disabling Lily

Individual features can be disabled through Lily Theme
Settings without deleting historical payment vouchers.

### Backup and restoration

Before upgrading or uninstalling, create a complete native
Frappe backup including public and private files.

    bench --site YOUR_SITE backup --with-files

Securely retain the site configuration, encryption key,
database backup, file archives and compatible app versions.

For full recovery, make the compatible Lily source code
available on the destination bench before restoring and
migrating a database that includes Lily.

Do not restore a Lily-dependent database into an environment
without Lily and assume migration will succeed.

### Permanent uninstallation

Normal uninstallation is blocked if any draft, submitted
or cancelled Lily payment vouchers exist.

Before permanently removing Lily:

1. Stop new payment voucher activity.
2. Create and verify a complete backup.
3. Archive historical vouchers, expense allocations,
   supporting attachments and linked Journal Entry references.
4. Retain a recoverable copy of the original database.
5. Verify accounting balances and obtain administrator approval.

Only after completing these steps may an authorized
administrator deliberately bypass the uninstall safeguard:

    LILY_CONFIRM_ARCHIVED_UNINSTALL=1 bench --site YOUR_SITE uninstall-app lily

This override does not itself create or verify the archive.

Uninstallation permanently removes Lily's own documents.
Native Journal Entries and General Ledger records are
retained in the tested environment.

Create a fresh backup after successful uninstallation
if migrating to an ERPNext-only environment.

### Verified compatibility

Clean installation, payment posting, cancellation,
database restoration, uninstall protection, accounting
preservation and navigation cleanup have been tested on
Frappe and ERPNext v16.61.0.

Independent deployment and other versions require
additional verification.
