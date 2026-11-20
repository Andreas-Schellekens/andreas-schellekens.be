# Screen reader check, once per milestone (CLAUDE.md section 9)

About ten minutes on a phone. Android: TalkBack (Settings, Accessibility, TalkBack; swipe right for the next item, double-tap to activate). iPhone: VoiceOver works the same way. Note what you hear when it differs from the expected line, and the page.

1. Open `/nl`. Expected: the page title "Andreas Schellekens", then the skip link "Naar de inhoud".
2. Swipe through the header. Expected: "Andreas Schellekens, link", then "Hoofdnavigatie" with four links, "Home" marked as the current page, then "EN · English, link", then "Beweging, toggle button, on" (or pressed).
3. Nothing from the landscape is read: no images, no road sign, no car.
4. Activate "Over mij". Expected: the new page title is announced, and reading continues at the heading "Over mij", not at the top of the page.
5. Activate "Beweging". Expected: it now reads as off; activate "Projecten" and the page still changes at once.
6. Activate "EN · English". Expected: the page is read in an English voice from here on (the language changed), heading "Projects".
7. On a long page, use the skip link from the top. Expected: reading continues at the content.

Results go into `PERF.md` under the milestone, with the phone and the screen reader version.
