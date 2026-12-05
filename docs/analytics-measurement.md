# Portfolio Intelligence — measurement specification

GA4 stream G-Y94KTLZ9HV. Consent is opt-in; no Google tag is loaded until accepted. Browser Global Privacy Control and Do Not Track are respected. No advertising signals or personalization enabled in the tag configuration. No names, email addresses, arbitrary URL parameters, link text or custom persistent identifiers are passed in explicit event parameters. GA4 itself uses analytics cookies and collects standard device/session information. Only allowlisted campaign tags are retained in the reported page URL, and referrers are reduced to origin (plus recognized internal paths). Visitor counts represent consenting, trackable traffic, not everyone.

## Required property configuration
Disable Enhanced Measurement (custom events cover its relevant functions, and automatic history-based page views can duplicate counts). Keep email redaction enabled, Google Signals and user-provided data collection disabled. Do not link advertising products. Verify settings and test before using the dataset in analysis.

## Events
- page_view: one explicit event per accepted page load (or consent activation); page_type and content_id distinguish home, case study, project and 404.
- case_study_view, project_view: actual destination-page views, not link clicks.
- experience_expand: employer_id (instacart, stackadapt, amazon), explicit opening only.
- section_view: section_id, once per homepage section per page load.
- resume_click: PDF link click, not confirmed download/read.
- github_click, linkedin_click, tableau_click: outbound click intent.
- contact_click: contact_method (email_link or copy_email), not confirmed contact.
- demo_interaction: demo_id plus scenario or option_index.
- theme_change, layout_change: explicitly selected preference.
- scroll_depth: percent_scrolled (25, 50, 75, 90), once each per load.

Register event-scoped dimensions page_type, content_id, employer_id, section_id, contact_method, demo_id, scenario, theme_choice, layout_choice; option_index and percent_scrolled can be custom dimensions if needed. Key events: resume_click and contact_click. Do not sum their counts as unique leads.

## Validation
In an isolated browser, inspect network traffic before accepting (no Google analytics requests), after accepting, after declining/withdrawal, and across navigation. Check GA4 Realtime and DebugView with Tag Assistant. Verify no duplicate page views after opening experience sections. Test both demo scenarios and outbound click events. Exclude owner/test traffic from analysis; use a test filter first if configuring internal traffic. Never publish event-level visitor records; aggregate and suppress low-volume breakdowns.
