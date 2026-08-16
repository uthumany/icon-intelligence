# Third-Party Icon Licenses

Icon Intelligence itself is licensed under the MIT License. However, the
bundled icon artwork originates from three open directories, each of which
applies its own licensing terms to individual icons. This file documents
those terms so that downstream users can respect them.

## Sources and Their Terms

| Source | Icons | License terms | Reference |
|--------|-------|---------------|-----------|
| [SVGRepo](https://www.svgrepo.com) | ~4,360 SVG | SVGRepo states each icon carries its own license (CC, public domain, or free-commercial). Use the per-icon `license` / `license_url` fields in the database. | [SVGRepo Licensing](https://www.svgrepo.com/page/licensing/) |
| [IconArchive](https://www.iconarchive.com) | ~2,000 PNG | IconArchive icons are generally free for personal use; commercial use varies per icon set. | [IconArchive FAQ](https://www.iconarchive.com/faq.html) |
| [Icon-Icons](https://icon-icons.com) | ~3,460 PNG | Icon-Icons provides icons under its own license with per-icon personal/commercial terms. | [Icon-Icons License](https://icon-icons.com/license) |

## How to Verify a Specific Icon

Every record in `icons/normalized/database.json` carries the fields:

- `license` — the license label inherited from the source record
- `license_url` — a link to the source's licensing page
- `source` — which directory the icon was bundled from
- `pack` — the collection the icon belongs to

Before using any bundled icon commercially, confirm its individual terms
at the source, since "free" status is granted per icon, not per directory.

## Attribution

Where a source's terms require attribution (several SVGRepo icons are CC
BY), attribute the original author and link to the source as described by
that icon's `license` field.
