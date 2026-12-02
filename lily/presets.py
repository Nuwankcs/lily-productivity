
import frappe
from frappe.utils import cint
from lily.theme import DEFAULTS

KEYS = (
    "page", "card", "section", "heading",
    "field", "table_header", "table_row",
    "table_border", "sidebar", "topbar",
    "primary", "company"
)

PALETTES = [
    (
        "corporate_blue", "Corporate Blue",
        "F0F4F9 FFFFFF E8EFF8 17365D EBF1F8 DCE7F5 FFFFFF C7D6E8 E4ECF6 FFFFFF 245AA8 245AA8",
        "111B2B 1D2B40 23354B B7D4FF 293C53 304660 1D2B40 41536C 172438 172438 315D9C 80AFFF"
    ),
    (
        "executive_red", "Executive Red",
        "F8F2F3 FFFFFF F5E9EB 651E2D F3E8EA F0DDE0 FFFFFF E1C8CE F4E3E6 FFFFFF A62C40 A62C40",
        "211719 332226 402B30 F1BAC4 493137 54343C 332226 69454E 2B1C20 2B1C20 A62C40 F18D9D"
    ),
    (
        "emerald_green", "Emerald Green",
        "EFF6F2 FFFFFF E5F1EA 164832 E8F2EC DCEDE3 FFFFFF C8DFD1 E0EFE6 FFFFFF 26734E 26734E",
        "10221B 1B3329 244238 A9E4C1 29473B 315342 1B3329 456956 162C23 162C23 26734E 73CDA0"
    ),
    (
        "graphite_grey", "Graphite Grey",
        "F0F1F3 FFFFFF E7E9EC 252D38 E9EBEE DDE1E6 FFFFFF CCD1D8 E4E7EB FFFFFF 505B69 505B69",
        "17191D 24282F 30353D D9DFE8 343A43 393F49 24282F 4B535F 1D2026 1D2026 505B69 B0BAC9"
    ),
    (
        "amber_orange", "Amber Orange",
        "FAF5EE FFFFFF F8EDDF 703B19 F7EDE0 F5E5D0 FFFFFF E7D1B6 F7EADB FFFFFF A64C0E A64C0E",
        "241C15 38291C 473322 F5D0A8 4B3726 55402A 38291C 705437 2E2218 2E2218 A64C0E F4AF68"
    ),
    (
        "royal_purple", "Royal Purple",
        "F5F1FA FFFFFF EFE8F8 40246B F0EBF7 E7DFF3 FFFFFF D9CBEA ECE3F6 FFFFFF 6741A0 6741A0",
        "1D1729 2E2440 392D4D D8C8FA 403351 45365E 2E2440 605078 251D35 251D35 6741A0 BBA0F4"
    ),
    (
        "modern_teal", "Modern Teal",
        "EDF6F6 FFFFFF E0F0F0 104B50 E5F1F2 D5E9E9 FFFFFF C1DDDE DDEEEF FFFFFF 14676C 14676C",
        "102326 1A3438 234247 B2EBED 28494D 2B5055 1A3438 42676D 152D30 152D30 14676C 78D2D7"
    ),
    (
        "midnight_navy", "Midnight Navy",
        "EDF1F6 FFFFFF E3EAF3 14233D E7ECF4 D7E0ED FFFFFF C4D1E3 DDE5F0 FFFFFF 263F68 263F68",
        "0D1525 17243A 20304A C1D4F5 243752 2C3F5D 17243A 435672 111C30 111C30 365784 92AFE0"
    ),
    (
        "champagne_bronze", "Champagne Bronze",
        "F7F4ED FFFEFB F2ECDF 52432E F1ECE3 EBE2D1 FFFEFB DBD0BD EFE8D9 FFFEFB 795B31 795B31",
        "211E18 332D23 40382B E8D8B7 443A2D 4C4233 332D23 625640 29241B 29241B 795B31 D8BE8E"
    ),
    (
        "ocean_slate", "Ocean Slate",
        "EEF3F5 FFFFFF E2EBEF 294451 E6EEF1 D8E4E9 FFFFFF C3D5DE DEE9ED FFFFFF 416779 416779",
        "142027 21323C 2A414C C2DFE9 304651 354C59 21323C 49606D 192932 192932 416779 91BECE"
    )
]


def build_presets():
    presets = {}

    for key, title, light, dark in PALETTES:
        values = {}

        for mode, palette in (
            ("light", light), ("dark", dark)
        ):
            colors = palette.split()
            assert len(colors) == len(KEYS)

            for field, color in zip(KEYS, colors):
                values[f"{mode}_{field}"] = "#" + color

        assert set(values) == set(DEFAULTS)

        presets[key] = {
            "title": title,
            "colors": values
        }

    return presets


@frappe.whitelist()
def get_presets():
    doc = frappe.get_single("Lily Theme Settings")
    doc.check_permission("read")

    presets = build_presets()
    current = "custom"

    for key, preset in presets.items():
        if all(
            str(doc.get(field) or DEFAULTS[field]).upper()
            == value.upper()
            for field, value in preset["colors"].items()
        ):
            current = key
            break

    return {
        "presets": presets,
        "current": current,
        "enabled": cint(doc.enabled)
    }


@frappe.whitelist(methods=["POST"])
def apply_preset(preset):
    doc = frappe.get_single("Lily Theme Settings")
    doc.check_permission("write")

    presets = build_presets()

    if preset not in presets:
        frappe.throw("Unknown theme preset.")

    for field, value in presets[preset]["colors"].items():
        doc.set(field, value)

    doc.enabled = 1
    doc.save()

    return {"theme": presets[preset]["title"]}
