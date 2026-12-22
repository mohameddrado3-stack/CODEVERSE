# Book reproduction authorization record

AUTHORIZATION_STATUS: PENDING
RIGHTS_HOLDER: TBD
GRANT_REFERENCE: TBD
PERMISSION_DATE: TBD
AUTHORIZED_SCOPE: TBD
PLATFORMS: TBD
TERRITORY: TBD
VALIDITY: TBD
ATTRIBUTION: TBD

The repository currently has no verified written permission to reproduce or redistribute the scanned
95-page ministry textbook, its extracted page text, or its search index. The source book itself
contains a copyright notice reserving rights to the Ministry and requiring prior written permission
for reproduction.

Do not change this record to APPROVED or enable the book release flags until the rights holder has
granted written permission covering the exact assets, app distribution, territories, and validity
period. Record only a sanitized grant reference here; do not commit personal correspondence or
private contact details.

The production build requires all of the following before book assets are copied into dist/:
- VITE_CODEVERSE_BOOK_ENABLED=true
- CODEVERSE_BOOK_RIGHTS_APPROVED=true
- this file records AUTHORIZATION_STATUS: APPROVED and all authorization fields above are completed.

Development mode can still be used to validate the book reader locally. Production builds remain
book-free unless every approval gate is satisfied.
