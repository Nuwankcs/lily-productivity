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
