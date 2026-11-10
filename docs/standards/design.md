# Design standard

DANIVIX uses a premium cinematic dark identity. Tokens are centralized in Flutter theme/extensions: background `#11101E`, surface `#1C1930`, primary `#8B5CF6`, lavender `#C5A3FF`, text `#F5F3FF`, secondary text `#B9B4CA`, error `#FF5C77`, success `#3DDC97`, warning `#FFBE55`, disabled `#676274`. Never embed visual constants in feature widgets.

Use display/title/body/label sizes 32/24/16/14 with weights 700/700/400/600 and line heights 1.2/1.25/1.5/1.3. Spacing is multiples of 4; preferred steps are 4, 8, 12, 16, 24, 32, 48. Radii are 8, 12, 16, and 24. Elevation is subtle (0, 2, 8); icons are 20, 24, or 32. Buttons are at least 48 high; every touch target is at least 48×48.

Reuse themed buttons, fields, cards, posters, skeletons, status panels, and dialogs. Compact layouts use bottom navigation; at 600 px use navigation rail; at 1200 px constrain readable content and allow side panels. Support text scaling, semantic labels, keyboard focus, reduced motion, and 4.5:1 body-text contrast. Every async screen explicitly renders loading, empty, offline, recoverable error, and success states. Dark mode is the default and initial release theme.
