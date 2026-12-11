# Government knowledge audit

## Scope and method

Reviewed the 28-page government research PDF and all 30 catalog records, plus the legacy passport correction and lost identity entries. The PDF is research input. This audit follows the primary source behind the claim. On 10 December 2026, 21 of 25 official URLs returned HTTP 200. The Jordan mission and transport links returned 503, the police guidance link returned 403, and the old ministry directory returned 404. A successful page fetch establishes reachability only.

The consolidated Civil Affairs Law now supplies individually cited legal claims. Checked the Evidence Law separately for its judicial-copy provisions. Local procedures, conditions, documents, fees, and current availability use separate fields. The six existing scoped Gaza procedure records remain as published in the official guide. Readiness scoring reads only the scoped document requirements. An archive or statute cannot establish whether an office is currently accepting applications.

The new statutory material has 14 distinct claims attached to 17 records. Individual law articles are cited through the consolidated [Civil Affairs Law](https://mjr.ogb.gov.ps/MergedLegislations/ViewText/44/) and [Evidence Law](https://mjr.ogb.gov.ps/Decrees/ViewText/26800/). The 30-record count is unchanged. An em dash below means the record has no verified value in that evidence layer. Uncertain fields remain explicit in `knowledge.json`.

| Record | Verified procedure fields | Statutory articles | Audit finding |
|---|---|---|---|
| ID-001 · First identity card | authority, eligibility, documents, fee, location | 46, 43–44 | Gaza procedure 1 retained with its own documents and fee. Statute adds the age and filing rule and the separate mission provision. |
| ID-002 · Replace a lost identity card | — | 49(1), 49(1), 46 | Procedure 4 has an empty checklist and no amount. Article 49(1) supplies reporting, replacement request, notice and statutory wait. Article 46 applies to Palestinians residing abroad. Portal 2764 is the narrower worn-card application case. |
| ID-003 · Replace a damaged identity card | authority, eligibility, documents, fee, location | 46, 49(2) | Gaza procedure 2 retained. Article 49(2) establishes the damage replacement request and leaves administrative requirements to the applicable procedure. |
| ID-004 · Check ID renewal classification | — | 46 | No standalone renewal procedure confirmed. Portal 2764 confirms a narrow worn-card scenario and does not establish a general renewal or lost-card workflow. |
| ID-005 · Correct identity card details | — | 48, 36–37 | Articles 36–37 and 48 distinguish record correction and notification about ID changes. Local process remains unconfirmed. |
| PASS-001 · First ordinary passport | authority, documents, fee, location | — | Gaza procedure 36 retained. The Jordan mission page returned 503. No overseas requirements or fee transferred. |
| PASS-002 · Renew an ordinary passport | authority, documents, fee, location | — | Gaza procedure 40 retained. Live availability and West Bank and overseas fees require separate evidence. |
| PASS-003 · Replace a lost passport | authority, documents, fee, location | — | Gaza procedure 39 retained with the listed conditional requirements. It does not establish a consular procedure. |
| PASS-004 · Replace a damaged passport | — | — | Passport directory and lost-passport guide do not establish a damaged-passport process. No current checklist confirmed. |
| PASS-005 · Lost passport abroad | — | — | Mission page unavailable. Contacting a mission for its requirements is a next step, with no asserted embassy process or fee. |
| CIV-001 · Obtain a birth certificate | — | 7(2), 16–19 | Articles 7(2), 16 and 19 establish ordinary statutory guidance. The 2015 Gaza announcement is historical and its fees were not promoted. |
| CIV-002 · Request a second birth certificate | authority, documents, fee, location | 7(2) | Gaza procedure 21 retained for second copies. The statute establishes relationship eligibility, with no verified alternative to the copy requirement in the guide. |
| CIV-003 · Register a birth | — | 16–19, 35 مكرر–35 مكرر 1 | Articles 16–19 and 35 bis distinguish regular and late registration. Gazette law is separate from procedure 19, which addresses delayed cases. The 2015 operational announcement is historical. |
| CIV-004 · Register a death | — | 35 مكرر–35 مكرر 1, 29 | Amended Article 29 and Articles 35 bis cover reporting and delayed registration. Portal 3317 concerns a death notice, and the 2015 Gaza hospital/home statement is historical. |
| CIV-005 · Obtain a death certificate | — | 7(2), 33 | Articles 7(2) and 33 govern the statutory recipients. A health notice is separate from the issued certificate. |
| CIV-006 · Review a family record | — | 7(2) | Article 7(2) gives the statute for eligible certificate/extract requesters. Current family-record format and process remain unconfirmed. |
| CIV-007 · Marriage and divorce records | — | 7(2), 26–28 | Articles 26–28 cover registration, separate from entering a marriage contract. Portal 2689 covers one Sharia-court marriage service. |
| CIV-008 · Correct civil records | — | 36–37 | Articles 36–37 distinguish rulings, exceptions and clerical errors. The archived Gaza ministry explanation supports that distinction, without establishing a current appointment or fee. |
| LAND-001 · Obtain a land registration deed | — | — | Land Authority site confirms the responsible authority, while no sufficiently scoped procedure for this record was established from the cited material. |
| LAND-002 · Recover a missing property record | — | — | Land Authority site confirms the directory, while lost land-record replacements, supporting evidence and fees lack a scoped primary checklist. |
| LAND-003 · Find the land records authority | authority | — | Land Authority directory retained as an authority reference, without a transaction promise. |
| VEH-001 · Issue a driving licence | — | — | Transport service page returned 503. The public portal landing page cannot confirm a licence category, eligibility, or fee. |
| VEH-002 · Renew a driving licence | — | — | Transport service page returned 503. No scoped renewal requirements verified. |
| VEH-003 · Replace a lost or damaged licence | — | — | Transport service page returned 503. A verified path for lost or damaged licences is still needed. |
| EXC-001 · Recover multiple missing documents | — | — | Multiple-document loss remains a priority-planning workflow. Confirm each document separately with the agency that issued it. |
| EXC-002 · Recover documents damaged by war or displacement | — | — | No universal displacement or war-related replacement procedure verified. |
| EXC-003 · Prepare without originals | — | 12–13 | Evidence Law Articles 12–13 describe judicial proof with copies. This is not administrative acceptance of a substitute. |
| EXC-004 · Check possible alternative documents | — | 12–13 | Evidence Law Articles 12–13 remain explicitly limited to evidentiary weight. No universally accepted alternative established. |
| EXC-005 · Review conflicting document details | — | 36–37 | Articles 36–37 support distinguishing clerical error from court and other correction routes. |
| EXC-006 · Recover a child or family member’s documents | — | 7(2) | Article 7(2) supports requesting extracts about descendants and other named relationships. Local process and authorizations remain open. |
## Lost ID compatibility record

The legacy `identity-lost` entry points to `ID-002` and carries its statutory references. Its local documents array remains empty because the listed police report and newspaper notice are statutory instructions. The local administrative checklist is unconfirmed. The original Ministry guide has blank administrative fields. Portal service 2764 is excluded from general lost-ID answers. [Ministry procedure 4](https://moidev.moi.gov.ps/Procedures.aspx?SEQ_ID=4) · [Portal service 2764](https://eportal.gov.ps/index.php/serviceDetails/2764)

## Consolidated six-project integration

The adapter keeps all 153 package records and 83 source entries. The source checks promote 36 specific fields. The 15 starter records contribute provenance. The runtime excludes raw test cases, research originals, and integration instructions. The 30 original readiness records and the legacy records match the prior release. Eleven independently scoped regional records extend the assistant catalog.

The Ministry passport directorate identifies the biometric transition and its public inquiries line 138. The page does not supply a general current West Bank biometric checklist, tariff, or filing assignment. The ministry's published Al-Masyoun address is contact information. Cabinet service records 90, 92, 93, 94, and 100 describe ordinary-passport tracks. Their published procedural details are kept with that document class. Gaza service records 36, 39, and 40 retain their own scope. No Salfit amount is used as a territorial tariff. [Passport directorate](https://www.moi.pna.ps/page/64/الإدارة-العامة-للجوازات-و-الجنسية)

The published Cabinet guide for West Bank lost identity cards supports four checklist items, an in-person path, and the governorate's Civil Affairs reception desk. ATHAR serves the checklist under the original `ID-002` preparation ID for that exact jurisdiction, preserving previous saved plans. The undated published amount and processing estimate require a current check. Article 49 provides the general law. Article 46 applies to Palestinian residents abroad. [Cabinet lost-ID guide](https://www.palestinecabinet.gov.ps/portal/GovService/Details/38) · [Civil Affairs Law](https://mjr.ogb.gov.ps/MergedLegislations/ViewText/44/)

The external East Jerusalem biometric identity services responded with HTTP 403 from this environment. The assistant can direct users to the relevant authority and preserve the Israeli document class. Publishing a current local checklist requires verified details. Travel answers require departure scope, destination, and document type before any eligibility lookup. Live destination quotations supporting entry eligibility or documents require a recent date and exact scope. [Israeli population and immigration authority](https://www.gov.il/en/departments/population_and_immigration_authority/govil-landing-page)

The package fixture audit checked 195 stand-alone questions and 66 conversations encompassing 377 user turns. There were no structural or source-reference errors. The 202 research expectations with citations still require individual claim review. An additional 22 expectations have no cited support and 32 fixtures have no expected answer. The five exact `REG` scenarios are behavioral tests. Browser QA also ran 40 additional conversations with synthetic data, including all six categories and four filing jurisdictions, and checked the cited claims against the original authority pages. The development runtime had no Gemini key. These results validate the knowledge path and browser behavior. Live Gemini generation and Google Search grounding on the development version remain release gates.
