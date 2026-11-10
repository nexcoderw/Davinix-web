# Admin setup

Create staff users through an audited owner-controlled process. Assign least-privilege Django groups named `Content Administrator`, `Moderator`, `Creator Support`, `Finance Administrator`, `Analytics Viewer`, or `Super Administrator`. Existing DANIVIX administrator and moderator roles retain their documented access.

Run migrations, authenticate normally, and open `/admin` in Flutter Web. Backend authorization remains decisive even if a route is entered directly. Production requires MFA or equivalent strong authentication, shorter privileged sessions, security alerts, reviewed group assignment, TLS, and separate staff devices or identity-provider controls.
